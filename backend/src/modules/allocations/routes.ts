import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate, requireRoles, AuthRequest } from '../../middleware/auth.js';
import { logActivity, createNotification } from '../../lib/utils.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { status, employeeId } = req.query;
  const where: Record<string, unknown> = {};
  if (status) where.status = String(status);
  if (employeeId) where.employeeId = String(employeeId);

  const allocations = await prisma.allocation.findMany({
    where,
    include: {
      asset: { include: { category: true } },
      employee: { select: { id: true, name: true, email: true } },
      department: { select: { id: true, name: true } },
    },
    orderBy: { allocatedAt: 'desc' },
  });
  res.json(allocations);
});

router.post('/', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'), async (req: AuthRequest, res) => {
  const { assetId, employeeId, departmentId, expectedReturnDate } = req.body;

  const asset = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!asset) return res.status(404).json({ error: 'Asset not found' });

  if (asset.status === 'ALLOCATED' || asset.status === 'UNDER_MAINTENANCE') {
    const activeAlloc = await prisma.allocation.findFirst({
      where: { assetId, status: { in: ['ACTIVE', 'OVERDUE'] } },
      include: { employee: { select: { id: true, name: true } } },
    });
    return res.status(409).json({
      error: 'Asset already allocated',
      currentHolder: activeAlloc?.employee,
      message: activeAlloc
        ? `Currently held by ${activeAlloc.employee?.name}. Use Transfer Request instead.`
        : 'Asset is not available for allocation.',
    });
  }

  const allocation = await prisma.$transaction(async (tx) => {
    const alloc = await tx.allocation.create({
      data: {
        assetId, employeeId, departmentId,
        expectedReturnDate: expectedReturnDate ? new Date(expectedReturnDate) : null,
        status: 'ACTIVE',
      },
      include: {
        asset: { include: { category: true } },
        employee: { select: { id: true, name: true, email: true } },
        department: { select: { id: true, name: true } },
      },
    });
    await tx.asset.update({ where: { id: assetId }, data: { status: 'ALLOCATED' } });
    return alloc;
  });

  if (employeeId) {
    await createNotification(
      employeeId, 'ASSET_ASSIGNED', 'Asset Assigned',
      `You have been assigned ${asset.name} (${asset.tag})`, '/allocations'
    );
  }

  await logActivity(req.user!.userId, 'ASSET_ALLOCATED', `Allocated ${asset.tag} to employee ${employeeId}`);
  res.status(201).json(allocation);
});

router.post('/:id/return', authenticate, async (req: AuthRequest, res) => {
  const { conditionNotes } = req.body;
  const allocation = await prisma.allocation.findUnique({
    where: { id: req.params.id },
    include: { asset: true, employee: true },
  });
  if (!allocation || allocation.status === 'RETURNED') {
    return res.status(404).json({ error: 'Active allocation not found' });
  }

  const isOwner = allocation.employeeId === req.user!.userId;
  const isManager = ['ADMIN', 'ASSET_MANAGER'].includes(req.user!.role);
  if (!isOwner && !isManager) {
    return res.status(403).json({ error: 'Not authorized to return this asset' });
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.allocation.update({
      where: { id: req.params.id },
      data: { status: 'RETURNED', returnedAt: new Date(), conditionNotes },
      include: {
        asset: { include: { category: true } },
        employee: { select: { id: true, name: true } },
      },
    });
    await tx.asset.update({ where: { id: allocation.assetId }, data: { status: 'AVAILABLE' } });
    return updated;
  });

  await logActivity(req.user!.userId, 'ASSET_RETURNED', `Returned ${allocation.asset.tag}`);
  res.json(result);
});

// Transfer requests
router.get('/transfers/list', authenticate, async (_req, res) => {
  const transfers = await prisma.transferRequest.findMany({
    include: {
      asset: { include: { category: true } },
      fromUser: { select: { id: true, name: true, email: true } },
      toUser: { select: { id: true, name: true, email: true } },
      approvedBy: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(transfers);
});

router.post('/transfers', authenticate, async (req: AuthRequest, res) => {
  const { assetId, toUserId, notes } = req.body;

  const activeAlloc = await prisma.allocation.findFirst({
    where: { assetId, status: { in: ['ACTIVE', 'OVERDUE'] } },
  });

  if (!activeAlloc || activeAlloc.employeeId !== req.user!.userId) {
    return res.status(403).json({ error: 'You must hold this asset to request a transfer' });
  }

  const transfer = await prisma.transferRequest.create({
    data: { assetId, fromUserId: req.user!.userId, toUserId, notes, status: 'REQUESTED' },
    include: {
      asset: true,
      fromUser: { select: { id: true, name: true } },
      toUser: { select: { id: true, name: true } },
    },
  });

  const managers = await prisma.user.findMany({
    where: { role: { in: ['ASSET_MANAGER', 'DEPARTMENT_HEAD', 'ADMIN'] }, status: 'ACTIVE' },
  });
  for (const mgr of managers) {
    await createNotification(
      mgr.id, 'TRANSFER_REQUESTED', 'Transfer Request',
      `Transfer requested for ${transfer.asset.tag}`, '/allocations'
    );
  }

  await logActivity(req.user!.userId, 'TRANSFER_REQUESTED', `Transfer ${transfer.asset.tag} to ${toUserId}`);
  res.status(201).json(transfer);
});

router.put('/transfers/:id/approve', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'), async (req: AuthRequest, res) => {
  const transfer = await prisma.transferRequest.findUnique({
    where: { id: req.params.id },
    include: { asset: true },
  });
  if (!transfer || transfer.status !== 'REQUESTED') {
    return res.status(404).json({ error: 'Transfer request not found' });
  }

  const result = await prisma.$transaction(async (tx) => {
    await tx.allocation.updateMany({
      where: { assetId: transfer.assetId, status: { in: ['ACTIVE', 'OVERDUE'] } },
      data: { status: 'RETURNED', returnedAt: new Date() },
    });

    const newAlloc = await tx.allocation.create({
      data: {
        assetId: transfer.assetId,
        employeeId: transfer.toUserId,
        status: 'ACTIVE',
      },
      include: {
        asset: { include: { category: true } },
        employee: { select: { id: true, name: true } },
      },
    });

    const updatedTransfer = await tx.transferRequest.update({
      where: { id: req.params.id },
      data: { status: 'COMPLETED', approvedById: req.user!.userId },
      include: {
        asset: true,
        fromUser: { select: { id: true, name: true } },
        toUser: { select: { id: true, name: true } },
      },
    });

    await tx.asset.update({ where: { id: transfer.assetId }, data: { status: 'ALLOCATED' } });
    return { transfer: updatedTransfer, allocation: newAlloc };
  });

  await createNotification(
    transfer.toUserId, 'TRANSFER_APPROVED', 'Transfer Approved',
    `Asset ${transfer.asset.tag} has been transferred to you`, '/allocations'
  );

  await logActivity(req.user!.userId, 'TRANSFER_APPROVED', `Approved transfer of ${transfer.asset.tag}`);
  res.json(result);
});

router.put('/transfers/:id/reject', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER', 'DEPARTMENT_HEAD'), async (req: AuthRequest, res) => {
  const transfer = await prisma.transferRequest.update({
    where: { id: req.params.id },
    data: { status: 'REJECTED', approvedById: req.user!.userId },
    include: { asset: true, fromUser: true, toUser: true },
  });
  await createNotification(
    transfer.fromUserId, 'TRANSFER_REJECTED', 'Transfer Rejected',
    `Transfer request for ${transfer.asset.tag} was rejected`
  );
  res.json(transfer);
});

export default router;


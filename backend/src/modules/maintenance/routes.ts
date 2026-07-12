import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate, requireRoles, AuthRequest } from '../../middleware/auth.js';
import { logActivity, createNotification } from '../../lib/utils.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { status, assetId } = req.query;
  const where: Record<string, unknown> = {};
  if (status) where.status = String(status);
  if (assetId) where.assetId = String(assetId);

  const requests = await prisma.maintenanceRequest.findMany({
    where,
    include: {
      asset: { include: { category: true } },
      raisedBy: { select: { id: true, name: true, email: true } },
      approvedBy: { select: { id: true, name: true } },
      technician: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(requests);
});

router.post('/', authenticate, async (req: AuthRequest, res) => {
  const { assetId, description, priority, photoUrl } = req.body;

  const request = await prisma.maintenanceRequest.create({
    data: {
      assetId, raisedById: req.user!.userId, description,
      priority: priority || 'MEDIUM', photoUrl, status: 'PENDING',
    },
    include: {
      asset: true,
      raisedBy: { select: { id: true, name: true } },
    },
  });

  const managers = await prisma.user.findMany({
    where: { role: { in: ['ASSET_MANAGER', 'ADMIN'] }, status: 'ACTIVE' },
  });
  for (const mgr of managers) {
    await createNotification(
      mgr.id, 'MAINTENANCE_REQUESTED', 'Maintenance Request',
      `New maintenance request for ${request.asset.tag}`, '/maintenance'
    );
  }

  await logActivity(req.user!.userId, 'MAINTENANCE_REQUESTED', `Maintenance for ${request.asset.tag}`);
  res.status(201).json(request);
});

router.put('/:id/approve', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER'), async (req: AuthRequest, res) => {
  const { technicianId } = req.body;
  const existing = await prisma.maintenanceRequest.findUnique({
    where: { id: req.params.id },
    include: { asset: true, raisedBy: true },
  });
  if (!existing || existing.status !== 'PENDING') {
    return res.status(404).json({ error: 'Request not found' });
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.maintenanceRequest.update({
      where: { id: req.params.id },
      data: {
        status: technicianId ? 'TECHNICIAN_ASSIGNED' : 'APPROVED',
        approvedById: req.user!.userId,
        technicianId,
      },
      include: { asset: true, raisedBy: true, technician: true },
    });
    await tx.asset.update({ where: { id: existing.assetId }, data: { status: 'UNDER_MAINTENANCE' } });
    return updated;
  });

  await createNotification(
    existing.raisedById, 'MAINTENANCE_APPROVED', 'Maintenance Approved',
    `Your maintenance request for ${existing.asset.tag} was approved`
  );

  if (technicianId) {
    await createNotification(
      technicianId, 'TECHNICIAN_ASSIGNED', 'Technician Assigned',
      `You have been assigned to maintain ${existing.asset.tag}`
    );
  }

  await logActivity(req.user!.userId, 'MAINTENANCE_APPROVED', `Approved maintenance for ${existing.asset.tag}`);
  res.json(result);
});

router.put('/:id/reject', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER'), async (req: AuthRequest, res) => {
  const existing = await prisma.maintenanceRequest.findUnique({
    where: { id: req.params.id },
    include: { asset: true },
  });
  if (!existing) return res.status(404).json({ error: 'Request not found' });

  const updated = await prisma.maintenanceRequest.update({
    where: { id: req.params.id },
    data: { status: 'REJECTED', approvedById: req.user!.userId },
    include: { asset: true, raisedBy: true },
  });

  await createNotification(
    existing.raisedById, 'MAINTENANCE_REJECTED', 'Maintenance Rejected',
    `Your maintenance request for ${existing.asset.tag} was rejected`
  );

  res.json(updated);
});

router.put('/:id/start', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER'), async (req: AuthRequest, res) => {
  const updated = await prisma.maintenanceRequest.update({
    where: { id: req.params.id },
    data: { status: 'IN_PROGRESS' },
    include: { asset: true, technician: true },
  });
  res.json(updated);
});

router.put('/:id/resolve', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER'), async (req: AuthRequest, res) => {
  const { resolutionNotes } = req.body;
  const existing = await prisma.maintenanceRequest.findUnique({
    where: { id: req.params.id },
    include: { asset: true },
  });
  if (!existing) return res.status(404).json({ error: 'Request not found' });

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.maintenanceRequest.update({
      where: { id: req.params.id },
      data: { status: 'RESOLVED', resolutionNotes },
      include: { asset: true, raisedBy: true, technician: true },
    });
    await tx.asset.update({ where: { id: existing.assetId }, data: { status: 'AVAILABLE' } });
    return updated;
  });

  await createNotification(
    existing.raisedById, 'MAINTENANCE_RESOLVED', 'Maintenance Resolved',
    `Maintenance for ${existing.asset.tag} has been resolved`
  );

  await logActivity(req.user!.userId, 'MAINTENANCE_RESOLVED', `Resolved maintenance for ${existing.asset.tag}`);
  res.json(result);
});

export default router;


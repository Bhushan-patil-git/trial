import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate, requireRoles, AuthRequest } from '../../middleware/auth.js';
import { logActivity, createNotification } from '../../lib/utils.js';

const router = Router();

router.get('/', authenticate, async (_req, res) => {
  const cycles = await prisma.auditCycle.findMany({
    include: {
      createdBy: { select: { id: true, name: true } },
      assignments: { include: { auditor: { select: { id: true, name: true, email: true } } } },
      results: {
        include: { asset: { select: { id: true, name: true, tag: true } }, auditor: { select: { id: true, name: true } } },
      },
      _count: { select: { results: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(cycles);
});

router.get('/:id', authenticate, async (req, res) => {
  const cycle = await prisma.auditCycle.findUnique({
    where: { id: req.params.id },
    include: {
      createdBy: { select: { id: true, name: true } },
      assignments: { include: { auditor: { select: { id: true, name: true, email: true } } } },
      results: {
        include: {
          asset: { include: { category: true } },
          auditor: { select: { id: true, name: true } },
        },
      },
    },
  });
  if (!cycle) return res.status(404).json({ error: 'Audit cycle not found' });
  res.json(cycle);
});

router.post('/', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const { name, scope, startDate, endDate, auditorIds } = req.body;

  const cycle = await prisma.auditCycle.create({
    data: {
      name, scope, startDate: new Date(startDate), endDate: new Date(endDate),
      createdById: req.user!.userId, status: 'DRAFT',
      assignments: {
        create: (auditorIds || []).map((auditorId: string) => ({ auditorId })),
      },
    },
    include: {
      assignments: { include: { auditor: { select: { id: true, name: true } } } },
    },
  });

  for (const auditorId of auditorIds || []) {
    await createNotification(
      auditorId, 'AUDIT_ASSIGNED', 'Audit Assignment',
      `You have been assigned to audit cycle: ${name}`, `/audits/${cycle.id}`
    );
  }

  await logActivity(req.user!.userId, 'AUDIT_CYCLE_CREATED', `Created audit cycle: ${name}`);
  res.status(201).json(cycle);
});

router.put('/:id/start', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const cycle = await prisma.auditCycle.update({
    where: { id: req.params.id },
    data: { status: 'IN_PROGRESS' },
  });

  const assets = await prisma.asset.findMany({
    where: { status: { notIn: ['DISPOSED', 'RETIRED'] } },
  });

  for (const asset of assets) {
    await prisma.auditResult.upsert({
      where: { auditCycleId_assetId: { auditCycleId: cycle.id, assetId: asset.id } },
      create: { auditCycleId: cycle.id, assetId: asset.id, auditorId: req.user!.userId },
      update: {},
    });
  }

  res.json(cycle);
});

router.put('/:id/results/:assetId', authenticate, async (req: AuthRequest, res) => {
  const { status, notes } = req.body;
  const assignment = await prisma.auditAssignment.findFirst({
    where: { auditCycleId: req.params.id, auditorId: req.user!.userId },
  });

  const isAdmin = req.user!.role === 'ADMIN';
  if (!assignment && !isAdmin) {
    return res.status(403).json({ error: 'Not assigned to this audit cycle' });
  }

  const result = await prisma.auditResult.upsert({
    where: {
      auditCycleId_assetId: { auditCycleId: req.params.id, assetId: req.params.assetId },
    },
    create: {
      auditCycleId: req.params.id,
      assetId: req.params.assetId,
      auditorId: req.user!.userId,
      status,
      notes,
    },
    update: { status, notes, auditorId: req.user!.userId },
    include: { asset: true, auditor: { select: { id: true, name: true } } },
  });

  if (status === 'MISSING' || status === 'DAMAGED') {
    const admins = await prisma.user.findMany({ where: { role: 'ADMIN', status: 'ACTIVE' } });
    for (const admin of admins) {
      await createNotification(
        admin.id, 'AUDIT_DISCREPANCY', 'Audit Discrepancy',
        `Asset ${result.asset.tag} flagged as ${status}`, `/audits/${req.params.id}`
      );
    }
  }

  res.json(result);
});

router.put('/:id/close', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const cycle = await prisma.auditCycle.findUnique({
    where: { id: req.params.id },
    include: { results: { where: { status: { in: ['MISSING', 'DAMAGED'] } }, include: { asset: true } } },
  });
  if (!cycle) return res.status(404).json({ error: 'Audit cycle not found' });

  await prisma.$transaction(async (tx) => {
    await tx.auditCycle.update({
      where: { id: req.params.id },
      data: { status: 'CLOSED' },
    });

    for (const result of cycle.results) {
      if (result.status === 'MISSING') {
        await tx.asset.update({ where: { id: result.assetId }, data: { status: 'LOST' } });
      }
    }
  });

  await logActivity(req.user!.userId, 'AUDIT_CYCLE_CLOSED', `Closed audit cycle: ${cycle.name}`);
  res.json({ message: 'Audit cycle closed', discrepancies: cycle.results.length });
});

router.get('/:id/discrepancy-report', authenticate, async (req, res) => {
  const results = await prisma.auditResult.findMany({
    where: {
      auditCycleId: req.params.id,
      status: { in: ['MISSING', 'DAMAGED'] },
    },
    include: {
      asset: { include: { category: true } },
      auditor: { select: { id: true, name: true } },
    },
  });
  res.json(results);
});

export default router;


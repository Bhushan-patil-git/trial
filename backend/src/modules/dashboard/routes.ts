import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

async function flagOverdueAllocations() {
  const now = new Date();
  await prisma.allocation.updateMany({
    where: {
      status: 'ACTIVE',
      expectedReturnDate: { lt: now },
    },
    data: { status: 'OVERDUE' },
  });
}

router.get('/', authenticate, async (_req, res) => {
  await flagOverdueAllocations();

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayEnd = new Date(todayStart);
  todayEnd.setDate(todayEnd.getDate() + 1);

  const [
    assetsAvailable,
    assetsAllocated,
    maintenanceToday,
    activeBookings,
    pendingTransfers,
    upcomingReturns,
    overdueReturns,
    recentAllocations,
    recentMaintenance,
  ] = await Promise.all([
    prisma.asset.count({ where: { status: 'AVAILABLE' } }),
    prisma.asset.count({ where: { status: 'ALLOCATED' } }),
    prisma.maintenanceRequest.count({
      where: {
        createdAt: { gte: todayStart, lt: todayEnd },
        status: { not: 'REJECTED' },
      },
    }),
    prisma.booking.count({ where: { status: { in: ['UPCOMING', 'ONGOING'] } } }),
    prisma.transferRequest.count({ where: { status: 'REQUESTED' } }),
    prisma.allocation.findMany({
      where: {
        status: 'ACTIVE',
        expectedReturnDate: { gte: now },
      },
      include: {
        asset: { select: { id: true, name: true, tag: true } },
        employee: { select: { id: true, name: true } },
      },
      orderBy: { expectedReturnDate: 'asc' },
      take: 10,
    }),
    prisma.allocation.findMany({
      where: { status: 'OVERDUE' },
      include: {
        asset: { select: { id: true, name: true, tag: true } },
        employee: { select: { id: true, name: true } },
      },
      orderBy: { expectedReturnDate: 'asc' },
      take: 10,
    }),
    prisma.allocation.findMany({
      take: 5,
      orderBy: { allocatedAt: 'desc' },
      include: {
        asset: { select: { tag: true, name: true } },
        employee: { select: { name: true } },
      },
    }),
    prisma.maintenanceRequest.findMany({
      where: { status: { in: ['PENDING', 'IN_PROGRESS'] } },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        asset: { select: { tag: true, name: true } },
        raisedBy: { select: { name: true } },
      },
    }),
  ]);

  res.json({
    kpis: {
      assetsAvailable,
      assetsAllocated,
      maintenanceToday,
      activeBookings,
      pendingTransfers,
      upcomingReturnsCount: upcomingReturns.length,
      overdueReturnsCount: overdueReturns.length,
    },
    upcomingReturns,
    overdueReturns,
    recentAllocations,
    recentMaintenance,
  });
});

export default router;


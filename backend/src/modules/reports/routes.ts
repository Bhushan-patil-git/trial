import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.get('/utilization', authenticate, async (_req, res) => {
  const assets = await prisma.asset.findMany({
    include: {
      allocations: { where: { status: { in: ['ACTIVE', 'OVERDUE', 'RETURNED'] } } },
      bookings: { where: { status: { in: ['COMPLETED', 'ONGOING'] } } },
      category: true,
    },
  });

  const utilization = assets.map((a) => ({
    id: a.id,
    tag: a.tag,
    name: a.name,
    category: a.category.name,
    status: a.status,
    allocationCount: a.allocations.length,
    bookingCount: a.bookings.length,
    utilizationScore: a.allocations.length + a.bookings.length,
  }));

  utilization.sort((a, b) => b.utilizationScore - a.utilizationScore);
  res.json(utilization);
});

router.get('/maintenance-frequency', authenticate, async (_req, res) => {
  const requests = await prisma.maintenanceRequest.groupBy({
    by: ['assetId'],
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
  });

  const assetIds = requests.map((r) => r.assetId);
  const assets = await prisma.asset.findMany({
    where: { id: { in: assetIds } },
    include: { category: true },
  });

  const result = requests.map((r) => {
    const asset = assets.find((a) => a.id === r.assetId);
    return {
      assetId: r.assetId,
      tag: asset?.tag,
      name: asset?.name,
      category: asset?.category.name,
      count: r._count.id,
    };
  });

  res.json(result);
});

router.get('/department-allocations', authenticate, async (_req, res) => {
  const departments = await prisma.department.findMany({
    include: {
      allocations: {
        where: { status: { in: ['ACTIVE', 'OVERDUE'] } },
        include: { asset: { select: { id: true, name: true, tag: true, status: true } } },
      },
      _count: { select: { members: true } },
    },
  });

  res.json(
    departments.map((d) => ({
      id: d.id,
      name: d.name,
      memberCount: d._count.members,
      activeAllocations: d.allocations.length,
      assets: d.allocations.map((a) => a.asset),
    }))
  );
});

router.get('/booking-heatmap', authenticate, async (_req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { status: { in: ['COMPLETED', 'ONGOING', 'UPCOMING'] } },
    select: { startTime: true, endTime: true, assetId: true },
  });

  const heatmap: Record<string, number> = {};
  for (const b of bookings) {
    const hour = b.startTime.getHours();
    const key = `${hour}:00`;
    heatmap[key] = (heatmap[key] || 0) + 1;
  }

  res.json(
    Object.entries(heatmap)
      .map(([hour, count]) => ({ hour, count }))
      .sort((a, b) => parseInt(a.hour) - parseInt(b.hour))
  );
});

router.get('/assets-due-maintenance', authenticate, async (_req, res) => {
  const assets = await prisma.asset.findMany({
    where: {
      OR: [
        { status: 'UNDER_MAINTENANCE' },
        { maintenanceRequests: { some: { status: { in: ['PENDING', 'IN_PROGRESS'] } } } },
      ],
    },
    include: {
      category: true,
      maintenanceRequests: {
        where: { status: { not: 'RESOLVED' } },
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  });
  res.json(assets);
});

router.get('/summary', authenticate, async (_req, res) => {
  const [totalAssets, byStatus, byCategory, totalMaintenance, totalBookings] = await Promise.all([
    prisma.asset.count(),
    prisma.asset.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.asset.groupBy({ by: ['categoryId'], _count: { id: true } }),
    prisma.maintenanceRequest.count(),
    prisma.booking.count(),
  ]);

  const categories = await prisma.assetCategory.findMany();
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  res.json({
    totalAssets,
    byStatus: byStatus.map((s) => ({ status: s.status, count: s._count.id })),
    byCategory: byCategory.map((c) => ({
      category: categoryMap[c.categoryId] || 'Unknown',
      count: c._count.id,
    })),
    totalMaintenance,
    totalBookings,
  });
});

export default router;


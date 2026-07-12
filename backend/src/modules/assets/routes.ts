import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate, requireRoles, AuthRequest } from '../../middleware/auth.js';
import { generateAssetTag, logActivity } from '../../lib/utils.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { search, categoryId, status, location, departmentId } = req.query;
  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { tag: { contains: String(search) } },
      { name: { contains: String(search) } },
      { serialNumber: { contains: String(search) } },
    ];
  }
  if (categoryId) where.categoryId = String(categoryId);
  if (status) where.status = String(status);
  if (location) where.location = { contains: String(location) };

  const assets = await prisma.asset.findMany({
    where,
    include: {
      category: true,
      allocations: {
        where: { status: { in: ['ACTIVE', 'OVERDUE'] } },
        include: {
          employee: { select: { id: true, name: true, email: true } },
          department: { select: { id: true, name: true } },
        },
        take: 1,
        orderBy: { allocatedAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  let filtered = assets;
  if (departmentId) {
    filtered = assets.filter((a) =>
      a.allocations.some((al) => al.departmentId === String(departmentId))
    );
  }

  res.json(filtered);
});

router.get('/:id', authenticate, async (req, res) => {
  const asset = await prisma.asset.findUnique({
    where: { id: req.params.id },
    include: {
      category: true,
      allocations: {
        include: {
          employee: { select: { id: true, name: true, email: true } },
          department: { select: { id: true, name: true } },
        },
        orderBy: { allocatedAt: 'desc' },
      },
      maintenanceRequests: {
        include: {
          raisedBy: { select: { id: true, name: true } },
          technician: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  if (!asset) return res.status(404).json({ error: 'Asset not found' });
  res.json(asset);
});

router.post('/', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER'), async (req: AuthRequest, res) => {
  const {
    name, categoryId, serialNumber, acquisitionDate, acquisitionCost,
    condition, location, isBookable, photoUrl, documents,
  } = req.body;

  const tag = await generateAssetTag();
  const asset = await prisma.asset.create({
    data: {
      name, tag, categoryId, serialNumber, acquisitionDate: acquisitionDate ? new Date(acquisitionDate) : null,
      acquisitionCost, condition: condition || 'Good', location, isBookable: !!isBookable,
      photoUrl, documents, createdById: req.user!.userId, status: 'AVAILABLE',
    },
    include: { category: true },
  });

  await logActivity(req.user!.userId, 'ASSET_REGISTERED', `Registered asset ${tag}: ${name}`);
  res.status(201).json(asset);
});

router.put('/:id', authenticate, requireRoles('ADMIN', 'ASSET_MANAGER'), async (req: AuthRequest, res) => {
  const {
    name, serialNumber, acquisitionDate, acquisitionCost, condition,
    location, isBookable, status, photoUrl, documents,
  } = req.body;

  const asset = await prisma.asset.update({
    where: { id: req.params.id },
    data: {
      name, serialNumber, acquisitionDate: acquisitionDate ? new Date(acquisitionDate) : undefined,
      acquisitionCost, condition, location, isBookable, status, photoUrl, documents,
    },
    include: { category: true },
  });

  await logActivity(req.user!.userId, 'ASSET_UPDATED', `Updated asset ${asset.tag}`);
  res.json(asset);
});

export default router;


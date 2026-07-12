import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate, AuthRequest } from '../../middleware/auth.js';

const router = Router();

router.get('/', authenticate, async (req: AuthRequest, res) => {
  const { unreadOnly } = req.query;
  const where: Record<string, unknown> = { userId: req.user!.userId };
  if (unreadOnly === 'true') where.read = false;

  const notifications = await prisma.notification.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json(notifications);
});

router.put('/:id/read', authenticate, async (req: AuthRequest, res) => {
  const notification = await prisma.notification.updateMany({
    where: { id: req.params.id, userId: req.user!.userId },
    data: { read: true },
  });
  if (notification.count === 0) return res.status(404).json({ error: 'Notification not found' });
  res.json({ success: true });
});

router.put('/read-all', authenticate, async (req: AuthRequest, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user!.userId, read: false },
    data: { read: true },
  });
  res.json({ success: true });
});

router.get('/activity-logs', authenticate, async (req, res) => {
  const logs = await prisma.activityLog.findMany({
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json(logs);
});

export default router;


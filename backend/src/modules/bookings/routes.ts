import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate, AuthRequest } from '../../middleware/auth.js';
import { bookingOverlaps, logActivity, createNotification } from '../../lib/utils.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { assetId, status, from, to } = req.query;
  const where: Record<string, unknown> = {};
  if (assetId) where.assetId = String(assetId);
  if (status) where.status = String(status);
  if (from || to) {
    where.AND = [];
    if (from) (where.AND as unknown[]).push({ endTime: { gte: new Date(String(from)) } });
    if (to) (where.AND as unknown[]).push({ startTime: { lte: new Date(String(to)) } });
  }

  const bookings = await prisma.booking.findMany({
    where,
    include: {
      asset: { select: { id: true, name: true, tag: true, location: true } },
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { startTime: 'asc' },
  });
  res.json(bookings);
});

router.get('/bookable-assets', authenticate, async (_req, res) => {
  const assets = await prisma.asset.findMany({
    where: { isBookable: true, status: { in: ['AVAILABLE', 'RESERVED'] } },
    include: { category: true },
    orderBy: { name: 'asc' },
  });
  res.json(assets);
});

router.post('/', authenticate, async (req: AuthRequest, res) => {
  const { assetId, startTime, endTime, notes } = req.body;

  const asset = await prisma.asset.findUnique({ where: { id: assetId } });
  if (!asset || !asset.isBookable) {
    return res.status(400).json({ error: 'Asset is not available for booking' });
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  if (start >= end) {
    return res.status(400).json({ error: 'End time must be after start time' });
  }

  const existing = await prisma.booking.findMany({
    where: { assetId, status: { in: ['UPCOMING', 'ONGOING'] } },
  });

  for (const b of existing) {
    if (bookingOverlaps(start, end, b.startTime, b.endTime)) {
      return res.status(409).json({
        error: 'Booking overlap detected',
        message: `Conflicts with existing booking from ${b.startTime.toISOString()} to ${b.endTime.toISOString()}`,
        conflictingBooking: b,
      });
    }
  }

  const booking = await prisma.booking.create({
    data: { assetId, userId: req.user!.userId, startTime: start, endTime: end, notes, status: 'UPCOMING' },
    include: {
      asset: { select: { id: true, name: true, tag: true, location: true } },
      user: { select: { id: true, name: true } },
    },
  });

  await createNotification(
    req.user!.userId, 'BOOKING_CONFIRMED', 'Booking Confirmed',
    `Your booking for ${asset.name} is confirmed`, '/bookings'
  );

  await logActivity(req.user!.userId, 'BOOKING_CREATED', `Booked ${asset.tag} ${startTime} - ${endTime}`);
  res.status(201).json(booking);
});

router.put('/:id/cancel', authenticate, async (req: AuthRequest, res) => {
  const booking = await prisma.booking.findUnique({
    where: { id: req.params.id },
    include: { asset: true },
  });
  if (!booking) return res.status(404).json({ error: 'Booking not found' });

  const isOwner = booking.userId === req.user!.userId;
  const isAdmin = ['ADMIN', 'ASSET_MANAGER'].includes(req.user!.role);
  if (!isOwner && !isAdmin) return res.status(403).json({ error: 'Not authorized' });

  const updated = await prisma.booking.update({
    where: { id: req.params.id },
    data: { status: 'CANCELLED' },
    include: { asset: true, user: { select: { id: true, name: true } } },
  });

  await createNotification(
    booking.userId, 'BOOKING_CANCELLED', 'Booking Cancelled',
    `Booking for ${booking.asset.name} has been cancelled`
  );

  res.json(updated);
});

router.put('/:id/reschedule', authenticate, async (req: AuthRequest, res) => {
  const { startTime, endTime } = req.body;
  const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
  if (!booking || booking.status === 'CANCELLED' || booking.status === 'COMPLETED') {
    return res.status(404).json({ error: 'Booking not found or cannot be rescheduled' });
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  if (start >= end) return res.status(400).json({ error: 'End time must be after start time' });

  const existing = await prisma.booking.findMany({
    where: {
      assetId: booking.assetId,
      status: { in: ['UPCOMING', 'ONGOING'] },
      id: { not: booking.id },
    },
  });

  for (const b of existing) {
    if (bookingOverlaps(start, end, b.startTime, b.endTime)) {
      return res.status(409).json({ error: 'Booking overlap detected', conflictingBooking: b });
    }
  }

  const updated = await prisma.booking.update({
    where: { id: req.params.id },
    data: { startTime: start, endTime: end },
    include: { asset: true, user: { select: { id: true, name: true } } },
  });

  await createNotification(
    booking.userId, 'BOOKING_RESCHEDULED', 'Booking Rescheduled',
    `Your booking has been rescheduled`
  );

  res.json(updated);
});

export default router;


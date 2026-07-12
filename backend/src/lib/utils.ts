import { prisma } from './prisma.js';

let assetTagCounter = 0;

export async function generateAssetTag(): Promise<string> {
  const lastAsset = await prisma.asset.findFirst({
    orderBy: { createdAt: 'desc' },
    select: { tag: true },
  });

  if (lastAsset?.tag) {
    const num = parseInt(lastAsset.tag.replace('AF-', ''), 10);
    assetTagCounter = isNaN(num) ? 0 : num;
  }

  assetTagCounter += 1;
  return `AF-${String(assetTagCounter).padStart(4, '0')}`;
}

export async function logActivity(userId: string | null, action: string, details?: string) {
  await prisma.activityLog.create({
    data: { userId, action, details },
  });
}

export async function createNotification(
  userId: string,
  type: string,
  title: string,
  message: string,
  link?: string
) {
  await prisma.notification.create({
    data: { userId, type, title, message, link },
  });
}

export function bookingOverlaps(
  start1: Date,
  end1: Date,
  start2: Date,
  end2: Date
): boolean {
  return start1 < end2 && start2 < end1;
}

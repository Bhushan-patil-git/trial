import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const password = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@assetflow.com' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@assetflow.com',
      password,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const itDept = await prisma.department.upsert({
    where: { id: 'dept-it' },
    update: {},
    create: { id: 'dept-it', name: 'Information Technology', status: 'ACTIVE' },
  });

  const hrDept = await prisma.department.upsert({
    where: { id: 'dept-hr' },
    update: {},
    create: { id: 'dept-hr', name: 'Human Resources', status: 'ACTIVE', parentId: itDept.id },
  });

  const opsDept = await prisma.department.upsert({
    where: { id: 'dept-ops' },
    update: {},
    create: { id: 'dept-ops', name: 'Operations', status: 'ACTIVE' },
  });

  const assetManager = await prisma.user.upsert({
    where: { email: 'manager@assetflow.com' },
    update: {},
    create: {
      name: 'Rajesh Kumar',
      email: 'manager@assetflow.com',
      password,
      role: 'ASSET_MANAGER',
      status: 'ACTIVE',
      departmentId: itDept.id,
    },
  });

  const deptHead = await prisma.user.upsert({
    where: { email: 'head@assetflow.com' },
    update: {},
    create: {
      name: 'Priya Sharma',
      email: 'head@assetflow.com',
      password,
      role: 'DEPARTMENT_HEAD',
      status: 'ACTIVE',
      departmentId: itDept.id,
    },
  });

  await prisma.department.update({
    where: { id: itDept.id },
    data: { headId: deptHead.id },
  });

  const employee1 = await prisma.user.upsert({
    where: { email: 'priya@assetflow.com' },
    update: {},
    create: {
      name: 'Priya Patel',
      email: 'priya@assetflow.com',
      password,
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      departmentId: itDept.id,
    },
  });

  const employee2 = await prisma.user.upsert({
    where: { email: 'raj@assetflow.com' },
    update: {},
    create: {
      name: 'Raj Malhotra',
      email: 'raj@assetflow.com',
      password,
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      departmentId: hrDept.id,
    },
  });

  const employee3 = await prisma.user.upsert({
    where: { email: 'amit@assetflow.com' },
    update: {},
    create: {
      name: 'Amit Singh',
      email: 'amit@assetflow.com',
      password,
      role: 'EMPLOYEE',
      status: 'ACTIVE',
      departmentId: opsDept.id,
    },
  });

  const electronics = await prisma.assetCategory.upsert({
    where: { name: 'Electronics' },
    update: {},
    create: { name: 'Electronics', customFields: JSON.stringify({ warrantyPeriod: '24 months' }) },
  });

  const furniture = await prisma.assetCategory.upsert({
    where: { name: 'Furniture' },
    update: {},
    create: { name: 'Furniture' },
  });

  const vehicles = await prisma.assetCategory.upsert({
    where: { name: 'Vehicles' },
    update: {},
    create: { name: 'Vehicles' },
  });

  const rooms = await prisma.assetCategory.upsert({
    where: { name: 'Meeting Rooms' },
    update: {},
    create: { name: 'Meeting Rooms' },
  });

  const laptop = await prisma.asset.upsert({
    where: { tag: 'AF-0001' },
    update: {},
    create: {
      name: 'Dell Latitude 5540',
      tag: 'AF-0001',
      serialNumber: 'DL-5540-001',
      categoryId: electronics.id,
      acquisitionDate: new Date('2024-01-15'),
      acquisitionCost: 85000,
      condition: 'Good',
      location: 'IT Floor - Desk 12',
      status: 'ALLOCATED',
      createdById: assetManager.id,
    },
  });

  const laptop2 = await prisma.asset.upsert({
    where: { tag: 'AF-0002' },
    update: {},
    create: {
      name: 'MacBook Pro 14"',
      tag: 'AF-0002',
      serialNumber: 'MBP-14-002',
      categoryId: electronics.id,
      acquisitionDate: new Date('2024-03-20'),
      acquisitionCost: 165000,
      condition: 'Excellent',
      location: 'IT Storage',
      status: 'AVAILABLE',
      createdById: assetManager.id,
    },
  });

  const room = await prisma.asset.upsert({
    where: { tag: 'AF-0003' },
    update: {},
    create: {
      name: 'Conference Room B2',
      tag: 'AF-0003',
      categoryId: rooms.id,
      location: 'Building B - Floor 2',
      isBookable: true,
      status: 'AVAILABLE',
      createdById: assetManager.id,
    },
  });

  const projector = await prisma.asset.upsert({
    where: { tag: 'AF-0004' },
    update: {},
    create: {
      name: 'Epson Projector EX9200',
      tag: 'AF-0004',
      serialNumber: 'EP-9200-001',
      categoryId: electronics.id,
      acquisitionDate: new Date('2023-06-10'),
      acquisitionCost: 45000,
      condition: 'Good',
      location: 'Conference Room B2',
      isBookable: true,
      status: 'AVAILABLE',
      createdById: assetManager.id,
    },
  });

  const desk = await prisma.asset.upsert({
    where: { tag: 'AF-0005' },
    update: {},
    create: {
      name: 'Standing Desk - Ergonomic',
      tag: 'AF-0005',
      categoryId: furniture.id,
      acquisitionDate: new Date('2023-11-05'),
      acquisitionCost: 25000,
      condition: 'Good',
      location: 'HR Floor',
      status: 'AVAILABLE',
      createdById: assetManager.id,
    },
  });

  await prisma.allocation.upsert({
    where: { id: 'alloc-1' },
    update: {},
    create: {
      id: 'alloc-1',
      assetId: laptop.id,
      employeeId: employee1.id,
      departmentId: itDept.id,
      expectedReturnDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      status: 'OVERDUE',
    },
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  const tomorrowEnd = new Date(tomorrow);
  tomorrowEnd.setHours(10, 0, 0, 0);

  await prisma.booking.upsert({
    where: { id: 'book-1' },
    update: {},
    create: {
      id: 'book-1',
      assetId: room.id,
      userId: deptHead.id,
      startTime: tomorrow,
      endTime: tomorrowEnd,
      status: 'UPCOMING',
      notes: 'Team standup meeting',
    },
  });

  await prisma.maintenanceRequest.upsert({
    where: { id: 'maint-1' },
    update: {},
    create: {
      id: 'maint-1',
      assetId: projector.id,
      raisedById: employee1.id,
      description: 'Projector lamp flickering during presentations',
      priority: 'HIGH',
      status: 'PENDING',
    },
  });

  await prisma.activityLog.create({
    data: { userId: admin.id, action: 'SYSTEM_SEED', details: 'Database seeded with demo data' },
  });

  console.log('Seed complete!');
  console.log('\nDemo accounts (password: password123):');
  console.log('  Admin:          admin@assetflow.com');
  console.log('  Asset Manager:  manager@assetflow.com');
  console.log('  Dept Head:      head@assetflow.com');
  console.log('  Employee:       priya@assetflow.com');
  console.log('  Employee:       raj@assetflow.com');
  console.log('  Employee:       amit@assetflow.com');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

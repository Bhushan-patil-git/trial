import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { authenticate, requireRoles, AuthRequest } from '../../middleware/auth.js';
import { logActivity, createNotification } from '../../lib/utils.js';

const router = Router();

// Departments
router.get('/departments', authenticate, async (_req, res) => {
  const departments = await prisma.department.findMany({
    include: {
      head: { select: { id: true, name: true, email: true } },
      parent: { select: { id: true, name: true } },
      _count: { select: { members: true } },
    },
    orderBy: { name: 'asc' },
  });
  res.json(departments);
});

router.post('/departments', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const { name, headId, parentId, status } = req.body;
  const dept = await prisma.department.create({
    data: { name, headId, parentId, status: status || 'ACTIVE' },
    include: { head: { select: { id: true, name: true } }, parent: { select: { id: true, name: true } } },
  });
  await logActivity(req.user!.userId, 'DEPARTMENT_CREATED', `Created department: ${name}`);
  res.status(201).json(dept);
});

router.put('/departments/:id', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const { name, headId, parentId, status } = req.body;
  const dept = await prisma.department.update({
    where: { id: req.params.id },
    data: { name, headId, parentId, status },
    include: { head: { select: { id: true, name: true } }, parent: { select: { id: true, name: true } } },
  });
  await logActivity(req.user!.userId, 'DEPARTMENT_UPDATED', `Updated department: ${name}`);
  res.json(dept);
});

// Categories
router.get('/categories', authenticate, async (_req, res) => {
  const categories = await prisma.assetCategory.findMany({ orderBy: { name: 'asc' } });
  res.json(categories);
});

router.post('/categories', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const { name, customFields, status } = req.body;
  const cat = await prisma.assetCategory.create({
    data: { name, customFields: customFields ? JSON.stringify(customFields) : null, status: status || 'ACTIVE' },
  });
  await logActivity(req.user!.userId, 'CATEGORY_CREATED', `Created category: ${name}`);
  res.status(201).json(cat);
});

router.put('/categories/:id', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const { name, customFields, status } = req.body;
  const cat = await prisma.assetCategory.update({
    where: { id: req.params.id },
    data: { name, customFields: customFields ? JSON.stringify(customFields) : undefined, status },
  });
  res.json(cat);
});

// Employees
router.get('/employees', authenticate, async (_req, res) => {
  const employees = await prisma.user.findMany({
    select: {
      id: true, name: true, email: true, role: true, status: true, departmentId: true,
      department: { select: { id: true, name: true } },
      createdAt: true,
    },
    orderBy: { name: 'asc' },
  });
  res.json(employees);
});

router.put('/employees/:id', authenticate, requireRoles('ADMIN'), async (req: AuthRequest, res) => {
  const { name, departmentId, role, status } = req.body;
  const employee = await prisma.user.update({
    where: { id: req.params.id },
    data: { name, departmentId, role, status },
    select: {
      id: true, name: true, email: true, role: true, status: true, departmentId: true,
      department: { select: { id: true, name: true } },
    },
  });

  if (role && role !== 'EMPLOYEE') {
    await createNotification(
      employee.id,
      'ROLE_ASSIGNED',
      'Role Updated',
      `Your role has been updated to ${role.replace('_', ' ')}`
    );
  }

  await logActivity(req.user!.userId, 'EMPLOYEE_UPDATED', `Updated employee: ${employee.email}, role: ${role}`);
  res.json(employee);
});

export default router;


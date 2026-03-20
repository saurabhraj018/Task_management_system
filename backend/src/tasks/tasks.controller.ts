import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma/client';
import { AppError, asyncHandler } from '../utils/errors';
import { AuthRequest } from '../middleware/auth';

type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE';
const VALID_STATUSES: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'DONE'];

const createTaskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'DONE']).optional(),
});

const updateTaskSchema = createTaskSchema.partial();

export const getTasks = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.user!.userId;

  const page = Math.max(1, parseInt(req.query.page as string) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string) || 10));
  const skip = (page - 1) * limit;
  const status = req.query.status as string | undefined;
  const search = req.query.search as string | undefined;

  const where = {
    userId,
    ...(status && VALID_STATUSES.includes(status as TaskStatus) ? { status } : {}),
    ...(search ? { title: { contains: search } } : {}),
  };

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  res.json({
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.findFirst({
    where: { id: req.params.id, userId: req.user!.userId },
  });
  if (!task) throw new AppError(404, 'Task not found');
  res.json(task);
});

export const createTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const parsed = createTaskSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.errors[0].message);

  const task = await prisma.task.create({
    data: {
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
      userId: req.user!.userId,
    },
  });
  res.status(201).json(task);
});

export const updateTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const existing = await prisma.task.findFirst({
    where: { id: req.params.id, userId: req.user!.userId },
  });
  if (!existing) throw new AppError(404, 'Task not found');

  const parsed = updateTaskSchema.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, parsed.error.errors[0].message);

  const task = await prisma.task.update({
    where: { id: req.params.id },
    data: {
      ...parsed.data,
      dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : undefined,
    },
  });
  res.json(task);
});

export const deleteTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const existing = await prisma.task.findFirst({
    where: { id: req.params.id, userId: req.user!.userId },
  });
  if (!existing) throw new AppError(404, 'Task not found');

  await prisma.task.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export const toggleTask = asyncHandler(async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.findFirst({
    where: { id: req.params.id, userId: req.user!.userId },
  });
  if (!task) throw new AppError(404, 'Task not found');

  const nextStatus: TaskStatus = task.status === 'DONE' ? 'PENDING' : 'DONE';

  const updated = await prisma.task.update({
    where: { id: req.params.id },
    data: { status: nextStatus },
  });
  res.json(updated);
});
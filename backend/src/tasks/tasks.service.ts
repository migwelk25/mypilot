import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Priority, TaskStatus } from '@prisma/client';

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  status?: TaskStatus;
  dueDate?: string;
  userId?: string;
  projectId?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: Priority;
  status?: TaskStatus;
  dueDate?: string | null;
  projectId?: string | null;
}

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveUserId(userId?: string): Promise<string> {
    if (userId && userId.trim().length > 0) {
      const exists = await this.prisma.user.findUnique({
        where: { id: userId.trim() },
        select: { id: true },
      });
      if (exists) return exists.id;
    }

    const firstUser = await this.prisma.user.findFirst({
      select: { id: true },
    });
    if (firstUser) return firstUser.id;

    const defaultUser = await this.prisma.user.create({
      data: {
        email: 'admin@mypilot.local',
        passwordHash: 'local-personal-mode',
        fullName: 'Mon Espace MyPilot',
      },
      select: { id: true },
    });

    return defaultUser.id;
  }

  async findAll(filters?: {
    userId?: string;
    projectId?: string;
    status?: TaskStatus;
  }) {
    let validUserId: string | undefined;
    if (filters?.userId && filters.userId.trim().length > 0) {
      const exists = await this.prisma.user.findUnique({
        where: { id: filters.userId.trim() },
        select: { id: true },
      });
      if (exists) validUserId = exists.id;
    }

    return this.prisma.task.findMany({
      where: {
        ...(validUserId ? { userId: validUserId } : {}),
        ...(filters?.projectId ? { projectId: filters.projectId } : {}),
        ...(filters?.status ? { status: filters.status } : {}),
      },
      orderBy: [{ createdAt: 'desc' }],
      include: {
        project: {
          select: { id: true, title: true, status: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        project: {
          select: { id: true, title: true, status: true },
        },
      },
    });

    if (!task) {
      throw new NotFoundException(`Task #${id} not found`);
    }

    return task;
  }

  async create(data: CreateTaskInput) {
    const status = data.status ?? TaskStatus.TODO;
    const validUserId = await this.resolveUserId(data.userId);

    return this.prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority ?? Priority.MEDIUM,
        status,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
        completedAt: status === TaskStatus.DONE ? new Date() : undefined,
        userId: validUserId,
        projectId: data.projectId ?? null,
      },
      include: {
        project: {
          select: { id: true, title: true, status: true },
        },
      },
    });
  }

  async update(id: string, data: UpdateTaskInput) {
    const existing = await this.findOne(id);

    let completedAt: Date | null | undefined = undefined;
    if (data.status !== undefined) {
      if (data.status === TaskStatus.DONE && existing.status !== TaskStatus.DONE) {
        completedAt = new Date();
      } else if (data.status !== TaskStatus.DONE) {
        completedAt = null;
      }
    }

    return this.prisma.task.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: data.status,
        completedAt,
        dueDate:
          data.dueDate === undefined
            ? undefined
            : data.dueDate
              ? new Date(data.dueDate)
              : null,
        projectId: data.projectId === undefined ? undefined : data.projectId,
      },
      include: {
        project: {
          select: { id: true, title: true, status: true },
        },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.task.delete({
      where: { id },
    });
  }
}
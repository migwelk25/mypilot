import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  ProjectCategory,
  ProjectStatus,
  Priority,
} from '@prisma/client';

export interface CreateProjectInput {
  title: string;
  description?: string;
  category?: ProjectCategory;
  status?: ProjectStatus;
  priority?: Priority;
  progress?: number;
  startDate?: string;
  deadline?: string;
  userId: string;
}

export interface UpdateProjectInput {
  title?: string;
  description?: string;
  category?: ProjectCategory;
  status?: ProjectStatus;
  priority?: Priority;
  progress?: number;
  startDate?: string | null;
  deadline?: string | null;
}

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveUserId(userId?: string): Promise<string> {
    if (userId && userId.trim().length > 0) {
      const exists = await this.prisma.user.findUnique({
        where: { id: userId.trim() },
        select: { id: true },
      });
      if (exists) return exists.id;
    }

    // Sinon, on prend le premier utilisateur en base ou on crée un profil perso par défaut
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

  async findAll(userId?: string) {
    let validUserId: string | undefined;

    if (userId && userId.trim().length > 0) {
      const exists = await this.prisma.user.findUnique({
        where: { id: userId.trim() },
        select: { id: true },
      });
      if (exists) validUserId = exists.id;
    }

    return this.prisma.project.findMany({
      where: validUserId ? { userId: validUserId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { tasks: true, devLogs: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        doc: true,
        tasks: { orderBy: { createdAt: 'desc' } },
        devLogs: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!project) {
      throw new NotFoundException(`Project #${id} not found`);
    }

    return project;
  }

  async create(data: CreateProjectInput) {
    const validUserId = await this.resolveUserId(data.userId);

    return this.prisma.project.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category ?? ProjectCategory.PERSONAL,
        status: data.status ?? ProjectStatus.TO_PLAN,
        priority: data.priority ?? Priority.MEDIUM,
        progress: data.progress ?? 0,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
        userId: validUserId,
        doc: {
          create: {},
        },
      },
      include: {
        doc: true,
      },
    });
  }

  async update(id: string, data: UpdateProjectInput) {
    await this.findOne(id);

    return this.prisma.project.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        status: data.status,
        priority: data.priority,
        progress: data.progress,
        startDate:
          data.startDate === undefined
            ? undefined
            : data.startDate
              ? new Date(data.startDate)
              : null,
        deadline:
          data.deadline === undefined
            ? undefined
            : data.deadline
              ? new Date(data.deadline)
              : null,
      },
      include: {
        doc: true,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.project.delete({
      where: { id },
    });
  }
}
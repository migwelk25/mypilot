import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateDevLogInput {
  title: string;
  content: string;
  entryType?: string; // PROGRESS, ISSUE, DECISION, RELEASE
}

@Injectable()
export class DevLogsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByProject(projectId: string) {
    return this.prisma.devLogEntry.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(projectId: string, data: CreateDevLogInput) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException(`Project #${projectId} not found`);
    }

    return this.prisma.devLogEntry.create({
      data: {
        title: data.title,
        content: data.content,
        entryType: data.entryType ?? 'PROGRESS',
        projectId,
      },
    });
  }

  async remove(id: string) {
    const log = await this.prisma.devLogEntry.findUnique({ where: { id } });
    if (!log) {
      throw new NotFoundException(`DevLog #${id} not found`);
    }

    return this.prisma.devLogEntry.delete({ where: { id } });
  }
}
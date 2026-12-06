import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface UpdateProjectDocInput {
  overview?: string;
  architecture?: string;
  readme?: string;
  releases?: string;
  githubUrl?: string;
  figmaUrl?: string;
  liveDemoUrl?: string;
  externalDocUrl?: string;
}

@Injectable()
export class ProjectDocsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByProject(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { doc: true },
    });

    if (!project) {
      throw new NotFoundException(`Project #${projectId} not found`);
    }

    if (!project.doc) {
      return this.prisma.projectDoc.create({
        data: { projectId },
      });
    }

    return project.doc;
  }

  async updateByProject(projectId: string, data: UpdateProjectDocInput) {
    await this.findByProject(projectId);

    return this.prisma.projectDoc.update({
      where: { projectId },
      data,
    });
  }
}
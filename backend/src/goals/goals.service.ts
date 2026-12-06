import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GoalCategory, GoalStatus, Priority } from '@prisma/client';

export interface CreateGoalInput {
  title: string;
  description?: string;
  category?: GoalCategory;
  priority?: Priority;
  status?: GoalStatus;
  startDate?: string;
  targetDate?: string;
  userId: string;
  milestones?: string[];
}

export interface UpdateGoalInput {
  title?: string;
  description?: string;
  category?: GoalCategory;
  priority?: Priority;
  status?: GoalStatus;
  progress?: number;
  startDate?: string | null;
  targetDate?: string | null;
}

@Injectable()
export class GoalsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId?: string) {
    return this.prisma.goal.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        milestones: { orderBy: { order: 'asc' } },
      },
    });
  }

  async findOne(id: string) {
    const goal = await this.prisma.goal.findUnique({
      where: { id },
      include: {
        milestones: { orderBy: { order: 'asc' } },
      },
    });

    if (!goal) {
      throw new NotFoundException(`Goal #${id} not found`);
    }

    return goal;
  }

  async create(data: CreateGoalInput) {
    return this.prisma.goal.create({
      data: {
        title: data.title,
        description: data.description,
        category: data.category ?? GoalCategory.PERSONAL,
        priority: data.priority ?? Priority.MEDIUM,
        status: data.status ?? GoalStatus.IN_PROGRESS,
        progress: 0,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
        userId: data.userId,
        milestones: data.milestones?.length
          ? {
              create: data.milestones.map((title, index) => ({
                title,
                order: index,
              })),
            }
          : undefined,
      },
      include: {
        milestones: { orderBy: { order: 'asc' } },
      },
    });
  }

  async update(id: string, data: UpdateGoalInput) {
    await this.findOne(id);

    return this.prisma.goal.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        category: data.category,
        priority: data.priority,
        status: data.status,
        progress: data.progress,
        startDate:
          data.startDate === undefined
            ? undefined
            : data.startDate
              ? new Date(data.startDate)
              : null,
        targetDate:
          data.targetDate === undefined
            ? undefined
            : data.targetDate
              ? new Date(data.targetDate)
              : null,
      },
      include: {
        milestones: { orderBy: { order: 'asc' } },
      },
    });
  }

  async addMilestone(goalId: string, title: string, dueDate?: string) {
    const goal = await this.findOne(goalId);
    const nextOrder = goal.milestones.length;

    await this.prisma.milestone.create({
      data: {
        title,
        order: nextOrder,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        goalId,
      },
    });

    return this.recalculateProgress(goalId);
  }

  async toggleMilestone(goalId: string, milestoneId: string) {
    await this.findOne(goalId);

    const milestone = await this.prisma.milestone.findFirst({
      where: { id: milestoneId, goalId },
    });

    if (!milestone) {
      throw new NotFoundException(`Milestone #${milestoneId} not found`);
    }

    await this.prisma.milestone.update({
      where: { id: milestoneId },
      data: { isCompleted: !milestone.isCompleted },
    });

    return this.recalculateProgress(goalId);
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.goal.delete({
      where: { id },
    });
  }

  private async recalculateProgress(goalId: string) {
    const milestones = await this.prisma.milestone.findMany({
      where: { goalId },
    });

    const total = milestones.length;
    const completed = milestones.filter((m) => m.isCompleted).length;
    const progress = total === 0 ? 0 : Math.round((completed / total) * 100);
    const status =
      total > 0 && completed === total
        ? GoalStatus.COMPLETED
        : GoalStatus.IN_PROGRESS;

    return this.prisma.goal.update({
      where: { id: goalId },
      data: { progress, status },
      include: {
        milestones: { orderBy: { order: 'asc' } },
      },
    });
  }
}
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface UpsertWeeklyReviewInput {
  userId: string;
  weekStartDate: string;
  difficulties?: string;
  lessonsLearned?: string;
  nextPriorities?: string;
}

@Injectable()
export class WeeklyReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId?: string) {
    return this.prisma.weeklyReview.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { weekStartDate: 'desc' },
    });
  }

  async findOne(id: string) {
    const review = await this.prisma.weeklyReview.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException(`WeeklyReview #${id} not found`);
    }

    return review;
  }

  async upsert(data: UpsertWeeklyReviewInput) {
    const weekStart = new Date(data.weekStartDate);

    return this.prisma.weeklyReview.upsert({
      where: {
        userId_weekStartDate: {
          userId: data.userId,
          weekStartDate: weekStart,
        },
      },
      update: {
        difficulties: data.difficulties,
        lessonsLearned: data.lessonsLearned,
        nextPriorities: data.nextPriorities,
      },
      create: {
        userId: data.userId,
        weekStartDate: weekStart,
        difficulties: data.difficulties,
        lessonsLearned: data.lessonsLearned,
        nextPriorities: data.nextPriorities,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.weeklyReview.delete({ where: { id } });
  }
}
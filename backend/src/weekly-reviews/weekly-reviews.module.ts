import { Module } from '@nestjs/common';
import { WeeklyReviewsController } from './weekly-reviews.controller';
import { WeeklyReviewsService } from './weekly-reviews.service';

@Module({
  controllers: [WeeklyReviewsController],
  providers: [WeeklyReviewsService],
  exports: [WeeklyReviewsService],
})
export class WeeklyReviewsModule {}
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  WeeklyReviewsService,
  type UpsertWeeklyReviewInput,
} from './weekly-reviews.service';

@Controller('weekly-reviews')
export class WeeklyReviewsController {
  constructor(private readonly weeklyReviewsService: WeeklyReviewsService) {}

  @Get()
  findAll(@Query('userId') userId?: string) {
    return this.weeklyReviewsService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.weeklyReviewsService.findOne(id);
  }

  @Post()
  upsert(@Body() body: UpsertWeeklyReviewInput) {
    return this.weeklyReviewsService.upsert(body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.weeklyReviewsService.remove(id);
  }
}
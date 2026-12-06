import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  GoalsService,
  type CreateGoalInput,
  type UpdateGoalInput,
} from './goals.service';

@Controller('goals')
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Get()
  findAll(@Query('userId') userId?: string) {
    return this.goalsService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.goalsService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateGoalInput) {
    return this.goalsService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateGoalInput) {
    return this.goalsService.update(id, body);
  }

  @Post(':id/milestones')
  addMilestone(
    @Param('id') id: string,
    @Body() body: { title: string; dueDate?: string },
  ) {
    return this.goalsService.addMilestone(id, body.title, body.dueDate);
  }

  @Patch(':id/milestones/:milestoneId/toggle')
  toggleMilestone(
    @Param('id') id: string,
    @Param('milestoneId') milestoneId: string,
  ) {
    return this.goalsService.toggleMilestone(id, milestoneId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.goalsService.remove(id);
  }
}
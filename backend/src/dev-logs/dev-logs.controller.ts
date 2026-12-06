import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { DevLogsService, type CreateDevLogInput } from './dev-logs.service';

@Controller()
export class DevLogsController {
  constructor(private readonly devLogsService: DevLogsService) {}

  @Get('projects/:projectId/logs')
  findByProject(@Param('projectId') projectId: string) {
    return this.devLogsService.findByProject(projectId);
  }

  @Post('projects/:projectId/logs')
  create(
    @Param('projectId') projectId: string,
    @Body() body: CreateDevLogInput,
  ) {
    return this.devLogsService.create(projectId, body);
  }

  @Delete('dev-logs/:id')
  remove(@Param('id') id: string) {
    return this.devLogsService.remove(id);
  }
}
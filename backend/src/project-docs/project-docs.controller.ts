import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import {
  ProjectDocsService,
  type UpdateProjectDocInput,
} from './project-docs.service';

@Controller('projects/:projectId/doc')
export class ProjectDocsController {
  constructor(private readonly projectDocsService: ProjectDocsService) {}

  @Get()
  findOne(@Param('projectId') projectId: string) {
    return this.projectDocsService.findByProject(projectId);
  }

  @Patch()
  update(
    @Param('projectId') projectId: string,
    @Body() body: UpdateProjectDocInput,
  ) {
    return this.projectDocsService.updateByProject(projectId, body);
  }
}
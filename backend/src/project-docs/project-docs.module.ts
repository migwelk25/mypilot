import { Module } from '@nestjs/common';
import { ProjectDocsController } from './project-docs.controller';
import { ProjectDocsService } from './project-docs.service';

@Module({
  controllers: [ProjectDocsController],
  providers: [ProjectDocsService],
  exports: [ProjectDocsService],
})
export class ProjectDocsModule {}
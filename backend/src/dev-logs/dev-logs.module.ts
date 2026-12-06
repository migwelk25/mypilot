import { Module } from '@nestjs/common';
import { DevLogsController } from './dev-logs.controller';
import { DevLogsService } from './dev-logs.service';

@Module({
  controllers: [DevLogsController],
  providers: [DevLogsService],
  exports: [DevLogsService],
})
export class DevLogsModule {}
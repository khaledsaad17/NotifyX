import { Module } from '@nestjs/common';
import { ApiKeyService } from './api-key.service.js';
import { ApiKeyGuard } from './api-key.guard.js';
import { DatabaseModule } from '@app/database';
import { ProjectsController } from '../projects/projects.controller.js';

@Module({
  imports: [DatabaseModule],
  controllers: [ProjectsController],
  providers: [ApiKeyService, ApiKeyGuard],
  exports: [ApiKeyService, ApiKeyGuard],
})
export class ApiKeyModule {}

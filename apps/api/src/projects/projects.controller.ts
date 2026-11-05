import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiKeyGuard } from '../api-key/api-key.guard.js';
import type {
  projectContext,
  ProjectRequest,
} from '../api-key/project-context.interface.js';
import { CurrentProject } from './custom-projects.decorator.js';

@Controller('v1/projects')
@UseGuards(ApiKeyGuard)
export class ProjectsController {
  @Get('me')
  getCurrentProject(@CurrentProject() project: projectContext) {
    return project;
  }
}

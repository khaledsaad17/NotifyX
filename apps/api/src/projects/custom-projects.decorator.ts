import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ProjectRequest } from '../api-key/project-context.interface.js';

export const CurrentProject = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest<ProjectRequest>();
    return req.project;
  },
);

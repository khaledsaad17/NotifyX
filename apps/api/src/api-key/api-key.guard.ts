import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { ApiKeyService } from './api-key.service.js';
import { ProjectRequest } from './project-context.interface.js';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    /**identify api-key-service */ private readonly apiKeySerivce: ApiKeyService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<ProjectRequest>();
    const apiKey = request.headers['x-api-key'];
    console.log('this is api key from can active');
    console.log(apiKey);

    if (typeof apiKey !== 'string' || !/^[a-f0-9]{64}$/.test(apiKey)) {
      console.log('khaled');
      
      throw new UnauthorizedException('Invalid API key');
    }

    const project = await this.apiKeySerivce.validateApiKey(apiKey);
    console.log(project);

    if (!project) {
      throw new UnauthorizedException('Invalid API key');
    }

    request.project = project;
    return true;
  }
}

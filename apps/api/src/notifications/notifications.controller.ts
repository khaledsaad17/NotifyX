import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service.js';
import { ApiKeyGuard } from '../api-key/api-key.guard.js';
import { SendEmailDto } from './dto/send-email.dto.js';
import type * as projectContextInterface from '../api-key/project-context.interface.js';
import { CurrentProject } from '../projects/custom-projects.decorator.js';

@Controller('v1')
@UseGuards(ApiKeyGuard)
export class NotificationsController {
  constructor(
    /**identify notification service */ private readonly notificationsService: NotificationsService,
  ) {}

  
  @Post('emails')
  @HttpCode(HttpStatus.ACCEPTED)
  sendEmail(
    @CurrentProject() project: projectContextInterface.projectContext,
    @Body() dto: SendEmailDto,
    @Headers('idempotency-key') key: string,
  ) {
    return this.notificationsService.sendEmail(project.id, dto, key);
  }

  @Get('notifications/:id')
  getStatus(
    @CurrentProject() project: projectContextInterface.projectContext,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    return this.notificationsService.getStatus(project.id, id);
  }
}

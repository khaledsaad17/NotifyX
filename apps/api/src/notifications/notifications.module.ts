import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller.js';
import { NotificationsService } from './notifications.service.js';
import { DatabaseModule } from '@app/database';
import { ApiKeyModule } from '../api-key/api-key.module.js';
import { BullModule } from '@nestjs/bullmq';
import { EMAIL_QUEUE } from '@app/contracts';

@Module({
  imports: [
    DatabaseModule,
    ApiKeyModule,
    BullModule.registerQueue({ name: EMAIL_QUEUE }),
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}

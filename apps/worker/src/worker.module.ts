import { Module } from '@nestjs/common';
import { WorkerService } from './worker.service.js';
import { BullModule } from '@nestjs/bullmq';
import { DatabaseModule } from '@app/database';
import { EmailProcessor } from './processors/email.processor.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EMAIL_QUEUE } from '@app/contracts';
import { SmtpEmailProvider } from './providers/smtp.provider.js';
import { EMAIL_PROVIDER } from './providers/email-provider.interface.js';
import { ResendEmailProvider } from './providers/resend.provider.js';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule.forRoot({ isGlobal: true }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('REDIS_HOST', '127.0.0.1'),
          port: Number(config.get<string>('REDIS_PORT', '6379')),
          maxRetriesPerRequest: null,
        },
      }),
    }),
    BullModule.registerQueue({ name: EMAIL_QUEUE }),
  ],
  providers: [
    WorkerService,
    EmailProcessor,
    SmtpEmailProvider,
    // { provide: EMAIL_PROVIDER, useExisting: SmtpEmailProvider },
    { provide: EMAIL_PROVIDER, useClass: ResendEmailProvider },
  ],
})
export class WorkerModule {}

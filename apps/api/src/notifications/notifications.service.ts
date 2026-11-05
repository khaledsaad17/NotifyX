import { PrismaService } from '@app/database/prisma.service.js';
import { InjectQueue } from '@nestjs/bullmq';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { EMAIL_QUEUE, EmailJobPayload, SEND_EMAIL_JOB } from '@app/contracts';
import { Queue } from 'bullmq';
import { SendEmailDto } from './dto/send-email.dto.js';
import { createHash } from 'crypto';
import { Prisma } from '@app/database';

@Injectable()
export class NotificationsService {
  constructor(
    /**identify prisma service */ private readonly prisma: PrismaService,
    /**identify Email Queue */ @InjectQueue(EMAIL_QUEUE)
    private readonly emailQueue: Queue<EmailJobPayload>,
  ) {}

  async sendEmail(
    projectId: string,
    dto: SendEmailDto,
    idempotencyKey: string,
  ) {
    // 1. Validate Idempotency Key
    if (!idempotencyKey || !/^[a-zA-Z0-9_-]{8,160}$/.test(idempotencyKey)) {
      throw new BadRequestException('Invalid Idempotency-Key');
    }
    // 2. Validate Welcome Template Variables
    const vars = dto.variables;
    if (
      Object.keys(vars).length !== 1 ||
      typeof vars.name !== 'string' ||
      vars.name.trim().length === 0 ||
      vars.name.length > 120
    ) {
      throw new BadRequestException('Welcome template requires a valid name');
    }

    const emailData = {
      to: dto.to.trim().toLowerCase(),
      templateKey: dto.templateKey,
      variables: {
        name: vars.name.trim(),
      },
    };

    // 3. Calculate Request Fingerprint
    const requestHash = createHash('sha256')
      .update(JSON.stringify(emailData))
      .digest('hex');

    // 4. Create or Load Existing Notification
    let notification;
    try {
      notification = await this.prisma.notification.create({
        data: {
          projectId,
          toEmail: emailData.to,
          templateKey: emailData.templateKey,
          idempotencyKey,
          requestHash,
          status: 'PENDING',
        },
      });
    } catch (error) {
      if (
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== 'P2002'
      ) {
        throw error;
      }
      notification = await this.prisma.notification.findUnique({
        where: { projectId_idempotencyKey: { projectId, idempotencyKey } },
      });
      if (!notification) {
        throw error;
      }
    }

    // 5. Check for conflicting reuse
    if (notification.requestHash !== requestHash) {
      throw new ConflictException('Idempotency key used with different data');
    }

    // 6. Enqueue only pending notifications
    if (notification.status === 'PENDING') {
      try {
        await this.emailQueue.add(
          SEND_EMAIL_JOB,
          {
            notificationId: notification.id,
            projectId,
            ...emailData,
          },
          {
            jobId: `email-${notification.id}`,
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 1000,
            },
            removeOnComplete: true,
            removeOnFail: true,
          },
        );

        await this.prisma.notification.updateMany({
          where: {
            id: notification.id,
            status: 'PENDING',
          },
          data: {
            status: 'QUEUED',
          },
        });
      } catch {
        throw new ServiceUnavailableException(
          'Unable to queue email. Retry with the same key.',
        );
      }
    }

    // 7. Return Current Status
    const current = await this.prisma.notification.findUniqueOrThrow({
      where: { id: notification.id },
    });

    return {
      notificationId: current.id,
      status: current.status.toLowerCase(),
    };
  }

  async getStatus(projectId: string, id: string) {
    const notification = await this.prisma.notification.findFirst({
      where: {
        id,
        projectId,
      },
      select: {
        id: true,
        status: true,
        attemptCount: true,
        createdAt: true,
        sentAt: true,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }
}

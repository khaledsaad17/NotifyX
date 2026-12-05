import { Inject, Logger } from '@nestjs/common';

import { Processor, WorkerHost } from '@nestjs/bullmq';

import { Job, UnrecoverableError } from 'bullmq';

import { EMAIL_QUEUE, SEND_EMAIL_JOB } from '@app/contracts';

import type { EmailJobPayload } from '@app/contracts';

import { EMAIL_PROVIDER } from '../providers/email-provider.interface.js';

import type { EmailProvider } from '../providers/email-provider.interface.js';

import { renderWelcomeEmail } from '../templates/welcome.template.js';
import { PrismaService } from '@app/database/prisma.service.js';
import { renderForgotPasswordEmail } from '../templates/forgot-password.template.js';

@Processor(EMAIL_QUEUE)
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  constructor(
    private readonly prisma: PrismaService,

    @Inject(EMAIL_PROVIDER)
    private readonly emailProvider: EmailProvider,
  ) {
    super();
  }

  async process(job: Job<EmailJobPayload>): Promise<void> {
    if (job.name !== SEND_EMAIL_JOB) {
      throw new UnrecoverableError('Unsupported job type');
    }

    const { notificationId, projectId, to, templateKey, variables } = job.data;

    // Find notification
    const notification = await this.prisma.notification.findFirst({
      where: {
        id: notificationId,
        projectId,
      },
    });

    if (!notification) {
      throw new UnrecoverableError('Notification not found');
    }

    // Prevent confirmed messages from being resent
    if (notification.status === 'SENT') {
      return;
    }

    // if (
    //   notification.templateKey !== templateKey ||
    //   notification.toEmail !== to ||
    //   templateKey !== 'welcome' ||
    //   typeof variables?.name !== 'string'
    // ) {
    //   throw new UnrecoverableError('Invalid email job');
    // }

    const attempt = job.attemptsMade + 1;

    // Start processing
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        status: 'PROCESSING',
        attemptCount: attempt,
      },
    });

    // get project name
    const projectInfo = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { name: true },
    });

    // Prepare email
    let email;
    if (templateKey === 'welcome') {
      email = renderWelcomeEmail(to, variables.name, projectInfo?.name);
    } else if (templateKey === 'forget-password') {
      email = renderForgotPasswordEmail(
        to,
        variables.name,
        projectInfo?.name,
        variables.resetUrl,
        variables.expiresInMinutes,
      );
    } else {
      throw new UnrecoverableError('Invalid email job');
    }

    let result;

    try {
      // Send email
      result = await this.emailProvider.send(email);
    } catch (error) {
      const maxAttempts = job.opts.attempts ?? 1;

      const finalAttempt = attempt >= maxAttempts;

      await this.prisma.notification.update({
        where: { id: notificationId },
        data: {
          status: finalAttempt ? 'FAILED' : 'QUEUED',

          lastErrorCode: 'SMTP_SEND_FAILED',
        },
      });

      this.logger.warn(`Notification ${notificationId} failed`);

      // Allow BullMQ to retry
      throw error;
    }

    // Update successful notification
    await this.prisma.notification.update({
      where: { id: notificationId },
      data: {
        status: 'SENT',
        sentAt: new Date(),
        providerMessageId: result.providerMessageId,
        lastErrorCode: null,
      },
    });

    this.logger.log(`Notification ${notificationId} sent`);
  }
}


import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import nodemailer, {
  type Transporter,
} from 'nodemailer';

import type {
  EmailProvider,
  EmailSendResult,
  RenderedEmail,
} from './email-provider.interface.js';

@Injectable()
export class SmtpEmailProvider
  implements EmailProvider
{
  private readonly transporter: Transporter;

  constructor(
    private readonly config: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: config.getOrThrow<string>('SMTP_HOST'),

      port: Number(
        config.getOrThrow<string>('SMTP_PORT'),
      ),

      secure: false,
      ignoreTLS: true,

      connectionTimeout: 5000,
      socketTimeout: 10000,
    });
  }

  async send(
    email: RenderedEmail,
  ): Promise<EmailSendResult> {
    const result = await this.transporter.sendMail({
      from: this.config.getOrThrow<string>(
        'SMTP_FROM',
      ),

      to: email.to,
      subject: email.subject,
      html: email.html,
      text: email.text,
    });

    if (result.accepted!.length === 0) {
      throw new Error(
        'Email was not accepted by SMTP',
      );
    }

    return {
      providerMessageId: result.messageId,
    };
  }
}

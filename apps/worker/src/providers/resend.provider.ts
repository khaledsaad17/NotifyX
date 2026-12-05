
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

import type {
  EmailProvider,
  EmailSendResult,
  RenderedEmail,
} from './email-provider.interface.js';

@Injectable()
export class ResendEmailProvider
  implements EmailProvider
{
  private readonly client: Resend;

  constructor(
    private readonly config: ConfigService,
  ) {
    this.client = new Resend(
      config.getOrThrow<string>('RESEND_API_KEY'),
    );
  }

  async send(
    email: RenderedEmail,
  ): Promise<EmailSendResult> {
    const { data, error } =
      await this.client.emails.send({
        from: this.config.getOrThrow<string>(
          'RESEND_FROM',
        ),
        to: email.to,
        subject: email.subject,
        html: email.html,
        text: email.text,
      });

      console.log(data);
      

    if (error) {
      throw new Error(
        `Resend error: ${error.name}`,
      );
    }

    if (!data?.id) {
      throw new Error(
        'Resend returned no message ID',
      );
    }

    return {
      providerMessageId: data.id,
    };
  }
}

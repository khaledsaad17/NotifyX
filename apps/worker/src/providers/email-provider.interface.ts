
export interface RenderedEmail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface EmailSendResult {
  providerMessageId?: string;
}

export interface EmailProvider {
  send(
    email: RenderedEmail,
  ): Promise<EmailSendResult>;
}

export const EMAIL_PROVIDER = Symbol('EMAIL_PROVIDER');

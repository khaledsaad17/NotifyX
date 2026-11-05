export interface emailProvider {
  send(email: string): Promise<{
    providerMessageId?: string;
  }>;
}

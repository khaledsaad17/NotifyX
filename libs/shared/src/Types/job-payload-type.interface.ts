export interface emailJobPayload {
  notificationId: string;
  to: string;
  templateKey: string;
  variable: Record<string, string>;
}

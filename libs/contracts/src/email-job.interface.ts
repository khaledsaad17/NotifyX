export interface EmailJobPayload {
  notificationId: string;
  projectId: string;
  to: string;
  templateKey: string;
  variables: Record<string, string>;

}

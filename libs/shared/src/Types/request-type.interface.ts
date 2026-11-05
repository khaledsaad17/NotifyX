export interface sendEmailRequest {
  to: string;
  templateKey: string;
  variables: Record<string, string>;
}

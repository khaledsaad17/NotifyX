
import type {
  RenderedEmail,
} from '../providers/email-provider.interface.js';

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return value.replace(
    /[&<>"']/g,
    (char) => entities[char]!,
  );
}

export function renderWelcomeEmail(
  to: string,
  name: string,
): RenderedEmail {
  const safeName = escapeHtml(name);

  return {
    to,

    subject: 'Welcome to NotifyX',

    text: `Hello ${name}, welcome to NotifyX!`,

    html: `
      <h1>Welcome, ${safeName}!</h1>
      <p>Thanks for joining NotifyX.</p>
    `,
  };
}

import type { RenderedEmail } from '../providers/email-provider.interface.js';

function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  return value.replace(/[&<>"']/g, (char) => entities[char]!);
}

export function renderWelcomeEmail(
  to: string,
  name: string,
  projectName: string | undefined,
): RenderedEmail {
  const brandName = projectName?.trim() || 'NotifyX';
  const safeName = escapeHtml(name);
  const safeBrandName = escapeHtml(brandName);

  return {
    to,

    subject: `Welcome to ${brandName}`,

    text: `Welcome, ${name}!\n\nThanks for joining ${brandName}. We're glad you're here.\n\nSee you around,\nThe ${brandName} team`,

    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Welcome to ${safeBrandName}</title>
    <style>
      @media only screen and (max-width: 480px) {
        .email-background { padding: 24px 12px !important; }
        .email-section { padding-left: 24px !important; padding-right: 24px !important; }
        .email-heading { font-size: 34px !important; line-height: 40px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background-color:#f3f0ff;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f0ff">
      <tr>
        <td class="email-background" align="center" style="padding:56px 16px;">
          <!--[if mso]>
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td>
          <![endif]-->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
            bgcolor="#ffffff" style="max-width:600px;border-radius:24px;box-shadow:0 12px 36px #dcd4f2;font-family:Arial,Helvetica,sans-serif;">
            <tr>
              <td class="email-section" bgcolor="#44288e"
                style="padding:36px 44px 44px;border-radius:24px 24px 0 0;background-image:linear-gradient(135deg,#2d185e 0%,#5534aa 70%,#315493 100%);">
                <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="10" height="10" bgcolor="#a994ff" style="border-radius:3px;font-size:0;line-height:0;">&nbsp;</td>
                    <td width="4"></td>
                    <td width="10" height="10" bgcolor="#8ce8d5" style="border-radius:3px;font-size:0;line-height:0;">&nbsp;</td>
                    <td rowspan="3" style="padding-left:12px;color:#ffffff;font-size:15px;line-height:21px;font-weight:bold;overflow-wrap:anywhere;">${safeBrandName}</td>
                  </tr>
                  <tr><td colspan="3" height="4" style="font-size:0;line-height:0;">&nbsp;</td></tr>
                  <tr>
                    <td width="10" height="10" bgcolor="#ffd199" style="border-radius:3px;font-size:0;line-height:0;">&nbsp;</td>
                    <td width="4"></td>
                    <td width="10" height="10" bgcolor="#c1b1ff" style="border-radius:3px;font-size:0;line-height:0;">&nbsp;</td>
                  </tr>
                </table>
                <h1 class="email-heading"
                  style="margin:36px 0 0;color:#ffffff;font-size:44px;line-height:50px;letter-spacing:-1.5px;overflow-wrap:anywhere;">
                  Welcome, ${safeName}!
                </h1>
              </td>
            </tr>
            <tr>
              <td class="email-section" style="padding:36px 44px 40px;color:#231a3f;overflow-wrap:anywhere;">
                <p style="margin:0;color:#231a3f;font-size:20px;line-height:30px;font-weight:bold;">
                  Thanks for joining ${safeBrandName}.
                </p>
                <p style="margin:10px 0 0;color:#514665;font-size:16px;line-height:26px;">
                  We're glad you're here.
                </p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
                  <tr>
                    <td style="border-top:1px solid #e9e2f7;padding-top:22px;color:#514665;font-size:15px;line-height:23px;">
                      See you around,<br>
                      <strong style="color:#492b99;">The ${safeBrandName} team</strong>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
          <!--[if mso]>
          </td></tr></table>
          <![endif]-->
        </td>
      </tr>
    </table>
  </body>
</html>`,
  };
}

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

export function renderForgotPasswordEmail(
  to: string,
  name: string,
  projectName: string | undefined,
  resetUrl: string,
  expiresInMinutes?: string,
): RenderedEmail {
  const brandName = projectName?.trim().replace(/[\r\n]+/g, ' ') || 'NotifyX';

  const parsedUrl = new URL(resetUrl);

  if (!['https:', 'http:'].includes(parsedUrl.protocol)) {
    throw new Error('Invalid password reset URL');
  }

  const safeName = escapeHtml(name);
  const safeBrandName = escapeHtml(brandName);
  const safeResetUrl = escapeHtml(resetUrl);

  const expirationMessage = expiresInMinutes
    ? `For your security, this link will expire in ${expiresInMinutes} minutes.`
    : '';

  return {
    to,

    subject: `Reset your ${brandName} password`,

    text: [
      `Hi ${name},`,
      `We received a request to reset the password associated with your ${brandName} account.`,
      'To choose a new password, please visit the link below:',
      resetUrl,
      expirationMessage,
      "If you didn't request a password reset, you can safely ignore this email.",
      `Stay secure,\nThe ${brandName} team`,
    ]
      .filter(Boolean)
      .join('\n\n'),

    html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Reset your password</title>

    <style>
      @media only screen and (max-width: 480px) {
        .email-background {
          padding: 24px 12px !important;
        }

        .email-section {
          padding-left: 24px !important;
          padding-right: 24px !important;
        }

        .email-heading {
          font-size: 32px !important;
          line-height: 38px !important;
        }

        .reset-button {
          width: 100% !important;
        }
      }
    </style>
  </head>

  <body style="margin:0;padding:0;background-color:#f3f0ff;">

    <!-- Preview text -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
      Reset your ${safeBrandName} password securely.
    </div>

    <table role="presentation" width="100%" cellpadding="0"
      cellspacing="0" border="0" bgcolor="#f3f0ff">

      <tr>
        <td class="email-background" align="center"
          style="padding:56px 16px;">

          <!--[if mso]>
          <table role="presentation" width="600"
            cellpadding="0" cellspacing="0" border="0">
            <tr><td>
          <![endif]-->

          <table role="presentation" width="100%"
            cellpadding="0" cellspacing="0" border="0"
            bgcolor="#ffffff"
            style="max-width:600px;border-radius:24px;
            box-shadow:0 12px 36px #dcd4f2;
            font-family:Arial,Helvetica,sans-serif;">

            <!-- Header -->
            <tr>
              <td class="email-section" bgcolor="#44288e"
                style="padding:36px 44px 44px;
                border-radius:24px 24px 0 0;
                background-image:linear-gradient(
                  135deg,#2d185e 0%,#5534aa 70%,#315493 100%
                );">

                <table role="presentation" cellpadding="0"
                  cellspacing="0" border="0">
                  <tr>
                    <td width="10" height="10" bgcolor="#a994ff"
                      style="border-radius:3px;font-size:0;line-height:0;">
                      &nbsp;
                    </td>

                    <td width="4"></td>

                    <td width="10" height="10" bgcolor="#8ce8d5"
                      style="border-radius:3px;font-size:0;line-height:0;">
                      &nbsp;
                    </td>

                    <td rowspan="3"
                      style="padding-left:12px;color:#ffffff;
                      font-size:15px;font-weight:bold;
                      overflow-wrap:anywhere;">
                      ${safeBrandName}
                    </td>
                  </tr>

                  <tr>
                    <td colspan="3" height="4"
                      style="font-size:0;line-height:0;">
                      &nbsp;
                    </td>
                  </tr>

                  <tr>
                    <td width="10" height="10" bgcolor="#ffd199"
                      style="border-radius:3px;font-size:0;line-height:0;">
                      &nbsp;
                    </td>

                    <td width="4"></td>

                    <td width="10" height="10" bgcolor="#c1b1ff"
                      style="border-radius:3px;font-size:0;line-height:0;">
                      &nbsp;
                    </td>
                  </tr>
                </table>

                <p style="margin:32px 0 10px;color:#d8ccff;
                  font-size:11px;font-weight:bold;letter-spacing:2px;">
                  ACCOUNT SECURITY
                </p>

                <h1 class="email-heading"
                  style="margin:0;color:#ffffff;font-size:42px;
                  line-height:48px;letter-spacing:-1.5px;">
                  Reset your password.
                </h1>

                <p style="margin:14px 0 0;color:#e4dcff;
                  font-size:15px;line-height:24px;">
                  Let's get you back into your account.
                </p>

              </td>
            </tr>

            <!-- Main content -->
            <tr>
              <td class="email-section"
                style="padding:36px 44px;color:#231a3f;
                overflow-wrap:anywhere;">

                <p style="margin:0;font-size:20px;
                  line-height:28px;font-weight:bold;">
                  Hi ${safeName},
                </p>

                <p style="margin:16px 0 0;color:#514665;
                  font-size:16px;line-height:26px;">
                  We received a request to reset the password
                  associated with your ${safeBrandName} account.
                </p>

                <p style="margin:12px 0 0;color:#514665;
                  font-size:16px;line-height:26px;">
                  Click the button below to create a new password
                  and regain access to your account.
                </p>

                <!-- Reset password button -->
                <table class="reset-button" role="presentation"
                  cellpadding="0" cellspacing="0" border="0"
                  style="margin:30px 0 24px;">

                  <tr>
                    <td align="center" bgcolor="#5534aa"
                      style="border-radius:12px;
                      mso-padding-alt:16px 32px;">

                      <a href="${safeResetUrl}"
                        style="display:block;padding:16px 32px;
                        color:#ffffff;font-size:16px;
                        line-height:22px;font-weight:bold;
                        text-decoration:none;border-radius:12px;
                        mso-padding-alt:0;">
                        Reset password &rarr;
                      </a>

                    </td>
                  </tr>

                </table>

                <!-- Expiration notice -->
                ${
                  expirationMessage
                    ? `<table role="presentation" width="100%"
                      cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td bgcolor="#f5f1ff"
                          style="padding:16px 18px;border-radius:10px;
                          color:#5534aa;font-size:13px;line-height:21px;">
                          <strong>Security reminder</strong><br>
                          ${expirationMessage}
                        </td>
                      </tr>
                    </table>`
                    : ''
                }

                <!-- Alternative link -->
                <p style="margin:26px 0 8px;color:#756b87;
                  font-size:13px;line-height:21px;">
                  If the button doesn't work, copy and paste
                  the following link into your browser:
                </p>

                <p style="margin:0;font-size:12px;line-height:20px;
                  word-break:break-all;overflow-wrap:anywhere;">
                  <a href="${safeResetUrl}"
                    style="color:#5534aa;text-decoration:underline;">
                    ${safeResetUrl}
                  </a>
                </p>

                <!-- Security notice -->
                <table role="presentation" width="100%"
                  cellpadding="0" cellspacing="0" border="0"
                  style="margin-top:28px;">

                  <tr>
                    <td style="border-top:1px solid #e9e2f7;
                      padding-top:24px;color:#756b87;
                      font-size:14px;line-height:23px;">

                      If you didn't request a password reset,
                      you can safely ignore this email.
                      No further action is required.

                    </td>
                  </tr>

                </table>

                <p style="margin:24px 0 0;color:#514665;
                  font-size:15px;line-height:24px;">
                  Stay secure,<br>

                  <strong style="color:#492b99;">
                    The ${safeBrandName} team
                  </strong>
                </p>

              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td class="email-section" bgcolor="#faf8ff"
                align="center"
                style="padding:24px 44px;
                border-top:1px solid #eee8fa;
                border-radius:0 0 24px 24px;">

                <p style="margin:0;color:#756b87;
                  font-size:12px;line-height:20px;">
                  This is an automated security email
                  from ${safeBrandName}.
                  <br>
                  Please do not reply to this message.
                </p>

              </td>
            </tr>

          </table>

          <!--[if mso]>
            </td></tr>
          </table>
          <![endif]-->

        </td>
      </tr>

    </table>

  </body>
</html>`,
  };
}

interface ContactEmailParams {
  name: string;
  email: string;
  message: string;
  receivedAt: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildContactEmailText({
  name,
  email,
  message,
  receivedAt,
}: ContactEmailParams): string {
  return [
    'NEW PORTFOLIO INQUIRY — HARSHAL.AI',
    '====================================',
    `From: ${name}`,
    `Email: ${email}`,
    `Received: ${receivedAt}`,
    '',
    'Message:',
    message,
    '',
    '------------------------------------',
    'Sent via Harshal Mahajan Portfolio Contact Form',
  ].join('\n');
}

export function buildContactEmailHtml({
  name,
  email,
  message,
  receivedAt,
}: ContactEmailParams): string {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, '<br />');
  const safeTime = escapeHtml(receivedAt);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Inquiry from ${safeName}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#090909;color:#F5F5F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#090909;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#111111;border:1px solid #222222;border-radius:16px;overflow:hidden;">
            <!-- Header -->
            <tr>
              <td style="padding:24px 28px;border-bottom:1px solid #1E1E1E;background-color:#0D0D0D;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td>
                      <span style="display:inline-block;padding:4px 10px;border-radius:999px;background-color:rgba(200,255,0,0.12);border:1px solid rgba(200,255,0,0.35);color:#C8FF00;font-family:monospace;font-size:11px;font-weight:700;letter-spacing:1.5px;">
                        HARSHAL.AI // NEW INQUIRY
                      </span>
                    </td>
                    <td align="right" style="color:#777777;font-family:monospace;font-size:11px;">
                      ${safeTime}
                    </td>
                  </tr>
                </table>
                <h1 style="margin:16px 0 4px 0;font-size:22px;line-height:1.25;font-weight:700;color:#F5F5F5;">
                  Message from ${safeName}
                </h1>
                <p style="margin:0;font-size:13px;color:#999999;">
                  Submitted via your portfolio contact form
                </p>
              </td>
            </tr>

            <!-- Sender Details -->
            <tr>
              <td style="padding:22px 28px 12px 28px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0B0B0B;border:1px solid #1E1E1E;border-radius:12px;">
                  <tr>
                    <td style="padding:14px 18px;border-bottom:1px solid #191919;">
                      <span style="display:block;font-family:monospace;font-size:10px;letter-spacing:1.4px;color:#888888;margin-bottom:4px;">SENDER NAME</span>
                      <span style="font-size:14px;font-weight:600;color:#F5F5F5;">${safeName}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 18px;">
                      <span style="display:block;font-family:monospace;font-size:10px;letter-spacing:1.4px;color:#888888;margin-bottom:4px;">REPLY-TO EMAIL</span>
                      <a href="mailto:${safeEmail}" style="font-family:monospace;font-size:13px;color:#C8FF00;text-decoration:none;">${safeEmail}</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Message Body -->
            <tr>
              <td style="padding:10px 28px 24px 28px;">
                <p style="margin:0 0 8px 0;font-family:monospace;font-size:10px;letter-spacing:1.4px;color:#888888;">
                  MESSAGE CONTENT
                </p>
                <div style="background-color:#0B0B0B;border:1px solid #1E1E1E;border-radius:12px;padding:18px;font-size:14px;line-height:1.65;color:#E5E5E5;">
                  ${safeMessage}
                </div>
              </td>
            </tr>

            <!-- CTA Button -->
            <tr>
              <td style="padding:0 28px 28px 28px;">
                <a href="mailto:${safeEmail}?subject=Re%3A%20Portfolio%20Inquiry" style="display:inline-block;padding:12px 22px;border-radius:999px;background-color:#C8FF00;color:#090909;font-family:monospace;font-size:12px;font-weight:700;letter-spacing:0.8px;text-decoration:none;">
                  REPLY TO ${safeName.toUpperCase()} →
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding:16px 28px;border-top:1px solid #1E1E1E;background-color:#0D0D0D;font-family:monospace;font-size:11px;color:#666666;">
                DESIGNED &amp; DEVELOPED BY HARSHAL MAHAJAN · BUILT WITH CURIOSITY, CODE &amp; INTELLIGENCE
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

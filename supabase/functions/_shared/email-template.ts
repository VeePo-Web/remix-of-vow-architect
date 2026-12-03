// Gawryletz Music Services — bold minimalist monochrome email template
// Fantasy-inspired high-contrast typography, pure black on white, 1px rules.

export const BRAND = {
  name: 'Gawryletz Music Services',
  shortName: 'Gawryletz Music',
  website: 'https://gawryletzmusic.com',
  email: 'parker@veepo.ca',
  colors: {
    white: '#ffffff',
    ink: '#000000',
    muted: '#666666',
    rule: '#e5e5e5',
  },
  font: "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif",
} as const;

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] || c)
  );
}

export interface InquiryEmailProps {
  name: string;
  email: string;
  message: string;
  serviceLabel?: string;
  timestamp: string;
}

export function buildInquiryEmail({
  name,
  email,
  message,
  serviceLabel,
  timestamp,
}: InquiryEmailProps): string {
  const { white, ink, muted, rule } = BRAND.colors;
  const font = BRAND.font;
  const firstName = name.split(/\s+/)[0] || name;
  const preheader = serviceLabel
    ? `${serviceLabel} inquiry from ${name}`
    : `New inquiry from ${name}`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>New inquiry — ${escapeHtml(name)}</title>
</head>
<body style="margin:0;padding:0;background:${white};font-family:${font};-webkit-font-smoothing:antialiased;color:${ink};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${white};">
    <tr>
      <td align="center" style="padding:48px 24px 64px;">
        <table role="presentation" width="580" cellpadding="0" cellspacing="0" style="max-width:580px;width:100%;background:${white};">
          <tr>
            <td style="padding:0 0 32px;border-bottom:1px solid ${ink};">
              ${serviceLabel ? `<p style="margin:0 0 14px;font-family:${font};font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:${muted};">${escapeHtml(serviceLabel)}</p>` : ''}
              <h1 style="margin:0;font-family:${font};font-size:48px;font-weight:700;line-height:1.02;letter-spacing:-0.035em;color:${ink};">New inquiry</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 0 28px;border-bottom:1px solid ${rule};">
              <p style="margin:0 0 8px;font-family:${font};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${muted};">From</p>
              <p style="margin:0;font-family:${font};font-size:30px;font-weight:700;line-height:1.15;letter-spacing:-0.025em;color:${ink};">${escapeHtml(name)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 0;border-bottom:1px solid ${rule};">
              <p style="margin:0 0 8px;font-family:${font};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${muted};">Email</p>
              <p style="margin:0;font-family:${font};font-size:18px;font-weight:500;line-height:1.4;color:${ink};">
                <a href="mailto:${escapeHtml(email)}" style="color:${ink};text-decoration:none;border-bottom:1px solid ${ink};">${escapeHtml(email)}</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 0 36px;border-bottom:1px solid ${rule};">
              <p style="margin:0 0 12px;font-family:${font};font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:${muted};">Message</p>
              <p style="margin:0;font-family:${font};font-size:18px;font-weight:400;line-height:1.65;color:${ink};white-space:pre-wrap;">${escapeHtml(message)}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 0 40px;">
              <a href="mailto:${escapeHtml(email)}" style="display:inline-block;padding:16px 32px;background:${ink};color:${white};font-family:${font};font-size:14px;font-weight:700;letter-spacing:0.02em;text-decoration:none;">
                Reply to ${escapeHtml(firstName)}
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 0 0;border-top:1px solid ${rule};">
              <p style="margin:0;font-family:${font};font-size:12px;color:${muted};line-height:1.6;">
                ${BRAND.name} &nbsp;·&nbsp; ${escapeHtml(timestamp)} MT
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
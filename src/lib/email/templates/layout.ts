import { SITE_URL } from "../client";

const PRIMARY = "#01243B";
const PRIMARY_LIGHT = "#0E4F7A";
const SECONDARY = "#19B2E6";
const SURFACE = "#F3F6F9";
const TEXT = "#0B1F2F";
const MUTED = "#5A6B7A";

export function escapeHtml(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatPrice(amount: number | string, currency = "MDL"): string {
  const n = typeof amount === "string" ? Number(amount) : amount;
  return `${n.toFixed(2)} ${currency === "MDL" ? "lei" : currency}`;
}

export type EmailLayoutProps = {
  title: string;
  preheader?: string;
  body: string;
  cta?: { label: string; href: string };
};

export function renderLayout({
  title,
  preheader,
  body,
  cta,
}: EmailLayoutProps): string {
  const safeTitle = escapeHtml(title);
  const safePreheader = escapeHtml(preheader ?? "");
  const ctaBlock = cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0;">
        <tr><td align="center" bgcolor="${PRIMARY}" style="border-radius:12px;">
          <a href="${escapeHtml(cta.href)}" style="display:inline-block;padding:14px 28px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;border-radius:12px;">${escapeHtml(cta.label)}</a>
        </td></tr>
      </table>`
    : "";

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
</head>
<body style="margin:0;padding:0;background-color:${SURFACE};font-family:Arial,Helvetica,sans-serif;color:${TEXT};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${safePreheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${SURFACE};padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border-radius:20px;overflow:hidden;box-shadow:0 12px 32px rgba(1,36,59,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_LIGHT} 100%);padding:28px 32px;text-align:left;">
              <div style="font-family:'Oswald',Arial,sans-serif;font-size:24px;font-weight:700;letter-spacing:0.15em;color:#FFFFFF;text-transform:uppercase;">POSEIDON BAITS</div>
              <div style="margin-top:4px;font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:${SECONDARY};">Nadă profesională · Moldova</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px;font-family:'Oswald',Arial,sans-serif;font-size:26px;line-height:1.2;letter-spacing:0.05em;text-transform:uppercase;color:${PRIMARY};">${safeTitle}</h1>
              <div style="font-size:15px;line-height:1.65;color:${TEXT};">
                ${body}
              </div>
              ${ctaBlock}
            </td>
          </tr>
          <tr>
            <td style="background-color:${PRIMARY};padding:24px 32px;color:#FFFFFF;font-size:12px;line-height:1.6;">
              <div style="font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${SECONDARY};margin-bottom:8px;">Contact</div>
              <div>SRL POSEIDON BAITS · Cantemir, Moldova</div>
              <div>Tel: <a href="tel:+37379041210" style="color:#FFFFFF;text-decoration:none;">0790 41 210</a></div>
              <div style="margin-top:12px;">
                <a href="${SITE_URL}" style="color:${SECONDARY};text-decoration:none;">${SITE_URL.replace(/^https?:\/\//, "")}</a>
              </div>
              <div style="margin-top:16px;color:rgba(255,255,255,0.55);font-size:11px;">
                Acest email a fost trimis automat. Pentru întrebări răspunde la acest mesaj sau sună-ne.
              </div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export const COLORS = { PRIMARY, PRIMARY_LIGHT, SECONDARY, SURFACE, TEXT, MUTED };

import "server-only";

import { ADMIN_EMAIL, EMAIL_FROM, getResend } from "./client";
import {
  renderAdminOrderEmail,
  renderOrderConfirmationEmail,
  type OrderEmailProps,
} from "./templates/order-confirmation";
import { renderWelcomeEmail, type WelcomeEmailProps } from "./templates/welcome";

type SendResult = { ok: boolean; error?: string };

async function send(
  to: string | string[],
  subject: string,
  html: string,
): Promise<SendResult> {
  const resend = getResend();
  if (!resend) {
    console.warn("[email] RESEND_API_KEY not set — skipping email:", subject);
    return { ok: false, error: "resend_not_configured" };
  }

  try {
    const { error } = await resend.emails.send({
      from: EMAIL_FROM,
      to,
      subject,
      html,
    });
    if (error) {
      console.error("[email] send failed", error);
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err) {
    console.error("[email] send threw", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "unknown",
    };
  }
}

export async function sendWelcomeEmail(
  to: string,
  props: WelcomeEmailProps,
): Promise<SendResult> {
  const { subject, html } = renderWelcomeEmail(props);
  return send(to, subject, html);
}

export async function sendOrderConfirmationEmail(
  to: string,
  props: OrderEmailProps,
): Promise<SendResult> {
  const { subject, html } = renderOrderConfirmationEmail(props);
  return send(to, subject, html);
}

export async function sendAdminOrderNotification(
  props: OrderEmailProps,
): Promise<SendResult> {
  if (!ADMIN_EMAIL) {
    console.warn("[email] ADMIN_EMAIL not set — skipping admin notification");
    return { ok: false, error: "admin_email_not_configured" };
  }
  const { subject, html } = renderAdminOrderEmail(props);
  return send(ADMIN_EMAIL, subject, html);
}

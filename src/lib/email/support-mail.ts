/**
 * Envio de e-mail de suporte.
 *
 * Resend (preferido): RESEND_API_KEY, SUPPORT_EMAIL_TO, SMTP_FROM (remetente verificado)
 * SMTP alternativo: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
 */

import nodemailer from "nodemailer";

const DEFAULT_TO = "designerwebjl@gmail.com";

export interface SupportMailPayload {
  subject: string;
  text: string;
}

function supportEmailTo(): string {
  return process.env.SUPPORT_EMAIL_TO?.trim() || DEFAULT_TO;
}

function mailFrom(): string {
  return (
    process.env.SMTP_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    "suporte@infoway.pro"
  );
}

export function isEmailConfigured(): boolean {
  if (process.env.RESEND_API_KEY?.trim()) return true;
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  return Boolean(host && user && pass);
}

async function sendViaResend(payload: SupportMailPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY!.trim();
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: mailFrom(),
      to: [supportEmailTo()],
      subject: payload.subject,
      text: payload.text,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend falhou (${res.status}): ${body || res.statusText}`);
  }
}

async function sendViaSmtp(payload: SupportMailPayload): Promise<void> {
  const host = process.env.SMTP_HOST!.trim();
  const port = Number(process.env.SMTP_PORT ?? "587");
  const user = process.env.SMTP_USER!.trim();
  const pass = process.env.SMTP_PASS!.trim();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: mailFrom(),
    to: supportEmailTo(),
    subject: payload.subject,
    text: payload.text,
  });
}

export async function sendSupportEmail(payload: SupportMailPayload): Promise<void> {
  if (!isEmailConfigured()) {
    throw new Error(
      "E-mail não configurado. Defina RESEND_API_KEY ou SMTP_HOST/SMTP_USER/SMTP_PASS."
    );
  }

  if (process.env.RESEND_API_KEY?.trim()) {
    await sendViaResend(payload);
    return;
  }

  await sendViaSmtp(payload);
}

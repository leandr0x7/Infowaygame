/**
 * Envio de e-mail de suporte.
 *
 * Resend (preferido): RESEND_API_KEY, SUPPORT_EMAIL_TO, SMTP_FROM (remetente verificado)
 * SMTP alternativo: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
 */

import { isEmailConfigured, sendAppEmail } from "@/lib/email/send";

const DEFAULT_TO = "designerwebjl@gmail.com";

export interface SupportMailPayload {
  subject: string;
  text: string;
}

export { isEmailConfigured };

function supportEmailTo(): string {
  return process.env.SUPPORT_EMAIL_TO?.trim() || DEFAULT_TO;
}

export async function sendSupportEmail(payload: SupportMailPayload): Promise<void> {
  if (!isEmailConfigured()) {
    throw new Error(
      "E-mail não configurado. Defina RESEND_API_KEY ou SMTP_HOST/SMTP_USER/SMTP_PASS."
    );
  }

  await sendAppEmail({
    to: supportEmailTo(),
    subject: payload.subject,
    text: payload.text,
  });
}

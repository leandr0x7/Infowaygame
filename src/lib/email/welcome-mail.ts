/**
 * E-mail de boas-vindas após cadastro.
 * Reutiliza RESEND_API_KEY / SMTP_* (mesma config do suporte).
 */

import nodemailer from "nodemailer";
import { isEmailConfigured } from "@/lib/email/support-mail";

export interface WelcomeMailPayload {
  to: string;
  displayName: string;
}

function mailFrom(): string {
  return (
    process.env.SMTP_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    "suporte@infoway.pro"
  );
}

async function sendToUser(payload: WelcomeMailPayload, subject: string, text: string): Promise<void> {
  if (process.env.RESEND_API_KEY?.trim()) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: mailFrom(),
        to: [payload.to],
        subject,
        text,
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Resend falhou (${res.status}): ${body || res.statusText}`);
    }
    return;
  }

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
    to: payload.to,
    subject,
    text,
  });
}

export async function sendWelcomeEmail(payload: WelcomeMailPayload): Promise<boolean> {
  if (!isEmailConfigured()) return false;

  const nome = payload.displayName.trim() || "Aluno";

  await sendToUser(
    payload,
    "Bem-vindo ao InfoPlay! 🎮",
    [
      `Olá, ${nome}!`,
      "",
      "Seu cadastro no InfoPlay foi concluído com sucesso.",
      "",
      "Agora você pode:",
      "• Aprender com trilhas e simulador de computador",
      "• Competir na Arena e subir no ranking",
      "• Desafiar amigos em duelos",
      "",
      "Bons estudos!",
      "— Equipe InfoPlay / Infoway",
    ].join("\n")
  );

  return true;
}

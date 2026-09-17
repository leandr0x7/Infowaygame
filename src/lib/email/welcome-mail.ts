/**
 * E-mail de boas-vindas após cadastro.
 * Reutiliza RESEND_API_KEY / SMTP_* (mesma config do suporte).
 */

import { isEmailConfigured, sendAppEmail } from "@/lib/email/send";

export interface WelcomeMailPayload {
  to: string;
  displayName: string;
}

export async function sendWelcomeEmail(payload: WelcomeMailPayload): Promise<boolean> {
  if (!isEmailConfigured()) return false;

  const nome = payload.displayName.trim() || "Aluno";

  await sendAppEmail({
    to: payload.to,
    subject: "Bem-vindo ao InfoPlay! 🎮",
    text: [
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
    ].join("\n"),
  });

  return true;
}

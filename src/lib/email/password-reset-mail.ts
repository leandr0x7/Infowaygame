import { isEmailConfigured, sendAppEmail } from "@/lib/email/send";

export interface PasswordResetMailPayload {
  to: string;
  actionLink: string;
  logoUrl: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendPasswordResetEmail(
  payload: PasswordResetMailPayload
): Promise<boolean> {
  if (!isEmailConfigured()) return false;

  const link = escapeHtml(payload.actionLink);
  const logo = escapeHtml(payload.logoUrl);

  await sendAppEmail({
    to: payload.to,
    subject: "Redefinir sua senha — InfoPlay",
    text: [
      "Olá!",
      "",
      "Recebemos um pedido para redefinir a senha da sua conta no InfoPlay.",
      "",
      `Abra este link para escolher uma senha nova: ${payload.actionLink}`,
      "",
      "Se você não pediu isso, ignore este e-mail.",
      "— Equipe InfoPlay",
    ].join("\n"),
    html: `<!DOCTYPE html>
<html lang="pt-BR">
  <body style="margin:0;padding:0;background:#12122b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#12122b;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%;background:#1a1a3e;border-radius:16px;padding:32px 28px;">
            <tr>
              <td align="center" style="padding-bottom:16px;">
                <img src="${logo}" width="72" height="72" alt="InfoPlay" style="display:block;border:0;border-radius:18px;">
              </td>
            </tr>
            <tr>
              <td align="center" style="font-family:Arial,Helvetica,sans-serif;color:#f0f0f5;font-size:22px;font-weight:bold;padding-bottom:12px;">
                InfoPlay
              </td>
            </tr>
            <tr>
              <td align="center" style="font-family:Arial,Helvetica,sans-serif;color:#8888aa;font-size:15px;line-height:1.5;padding-bottom:24px;">
                Recebemos um pedido para redefinir a senha da sua conta. Toque no botão abaixo para escolher uma senha nova. O link vale por pouco tempo.
              </td>
            </tr>
            <tr>
              <td align="center" style="padding-bottom:24px;">
                <a href="${link}" style="display:inline-block;background:#9d8df1;color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;text-decoration:none;padding:14px 28px;border-radius:12px;">
                  Redefinir senha
                </a>
              </td>
            </tr>
            <tr>
              <td align="center" style="font-family:Arial,Helvetica,sans-serif;color:#8888aa;font-size:12px;line-height:1.5;">
                Se você não pediu isso, ignore este e-mail.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
  });

  return true;
}

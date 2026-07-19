/** Gestor de Educação — painel de monitoramento de atividades por turma. */
export const GESTOR_EDUCACAO_EMAIL = "infowaypro@gmail.com";

export function isGestorEducacaoEmail(
  email: string | null | undefined
): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === GESTOR_EDUCACAO_EMAIL.toLowerCase();
}

/** Acesso ao Super Painel do Gestor (email allowlist; role admin também). */
export function canAccessGestorPanel(
  role: string | null | undefined,
  email: string | null | undefined
): boolean {
  if (isGestorEducacaoEmail(email)) return true;
  return role === "admin";
}

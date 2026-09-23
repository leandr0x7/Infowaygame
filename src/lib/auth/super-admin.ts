/** Super moderador — bypass de role, turmas e painel admin. */
export const SUPER_ADMIN_EMAIL = "leandrostfj@gmail.com";

/** Contas com Super Painel + Professor + Gestor. */
export const PAINEL_ADMIN_EMAILS = [
  SUPER_ADMIN_EMAIL,
  "britoleandro820@gmail.com",
] as const;

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return PAINEL_ADMIN_EMAILS.some(
    (allowed) => allowed.toLowerCase() === normalized
  );
}

/** Role efetivo para gates de UI (professor/admin ou super admin). */
export function canAccessProfessorPanel(
  role: string | null | undefined,
  email: string | null | undefined
): boolean {
  if (isSuperAdminEmail(email)) return true;
  return role === "teacher" || role === "admin";
}

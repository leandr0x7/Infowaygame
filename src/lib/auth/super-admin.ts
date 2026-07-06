/** Super moderador — bypass de role, turmas e painel admin. */
export const SUPER_ADMIN_EMAIL = "leandrostfj@gmail.com";

export function isSuperAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
}

/** Role efetivo para gates de UI (professor/admin ou super admin). */
export function canAccessProfessorPanel(
  role: string | null | undefined,
  email: string | null | undefined
): boolean {
  if (isSuperAdminEmail(email)) return true;
  return role === "teacher" || role === "admin";
}

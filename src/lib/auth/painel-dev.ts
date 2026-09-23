import {
  isSuperAdminEmail,
  SUPER_ADMIN_EMAIL,
} from "@/lib/auth/super-admin";

/** Conta exclusiva do Super Painel Dev (mesmo e-mail do super-admin). */
export const PAINEL_DEV_EMAIL = SUPER_ADMIN_EMAIL;

export function isPainelDevEmail(email: string | null | undefined): boolean {
  return isSuperAdminEmail(email);
}

export function canAccessPainelDev(email: string | null | undefined): boolean {
  return isPainelDevEmail(email);
}

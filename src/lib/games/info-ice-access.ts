/** Contas com acesso antecipado ao INFO ICE (username em profiles). */
export const INFO_ICE_ALLOWED_USERNAMES = ["leandroz7"] as const;

export function canAccessInfoIce(username: string | null | undefined): boolean {
  if (!username) return false;
  const u = username.trim().toLowerCase();
  return INFO_ICE_ALLOWED_USERNAMES.some((allowed) => allowed.toLowerCase() === u);
}

/** Remove acentos para username ASCII. */
export function stripAccents(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "");
}

/**
 * Base do username a partir do nome completo: junta os dois primeiros nomes
 * (ex.: "João Silva Santos" → "joaosilva").
 */
export function baseUsernameFromDisplayName(displayName: string): string {
  const parts = stripAccents(displayName.trim())
    .toLowerCase()
    .split(/\s+/)
    .map((p) => p.replace(/[^a-z0-9]/g, ""))
    .filter(Boolean);

  const firstTwo = parts.slice(0, 2);
  let base = firstTwo.join("");
  if (base.length < 3) {
    base = (base + "aluno").slice(0, 3);
  }
  return base.slice(0, 16);
}

/**
 * Encontra username livre: base, base2, base3… (máx. 20 caracteres).
 */
export async function allocateUniqueUsername(
  displayName: string,
  isAvailable: (username: string) => Promise<boolean>
): Promise<string> {
  const base = baseUsernameFromDisplayName(displayName);
  if (await isAvailable(base)) return base;

  for (let i = 2; i <= 9999; i++) {
    const suffix = String(i);
    const candidate = `${base.slice(0, Math.max(3, 20 - suffix.length))}${suffix}`;
    if (await isAvailable(candidate)) return candidate;
  }

  return `${base.slice(0, 12)}${Date.now().toString(36).slice(-4)}`;
}

export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;
/** Painel Dev: @ pode ter 1 caractere. Cadastro de aluno continua 3–20. */
export const ADMIN_USERNAME_PATTERN = /^[a-z0-9_]{1,20}$/;

/** Remove @ inicial, espaços e deixa minúsculo. */
export function normalizeUsernameInput(raw: string): string {
  return raw.trim().replace(/^@+/g, "").toLowerCase();
}

export function isValidUsername(username: string): boolean {
  return USERNAME_PATTERN.test(username);
}

export function isValidAdminUsername(username: string): boolean {
  return ADMIN_USERNAME_PATTERN.test(username);
}

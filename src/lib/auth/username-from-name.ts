/** Remove acentos para username ASCII. */
export function stripAccents(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "");
}

const NAME_PARTICLES = new Set([
  "da",
  "de",
  "do",
  "das",
  "dos",
  "e",
  "di",
  "du",
  "del",
  "della",
]);

/** Partes do nome limpas (minúsculas, sem acento, só a-z0-9). */
export function namePartsFromDisplayName(displayName: string): string[] {
  return stripAccents(displayName.trim())
    .toLowerCase()
    .split(/\s+/)
    .map((p) => p.replace(/[^a-z0-9]/g, ""))
    .filter(Boolean);
}

function isParticle(part: string): boolean {
  return NAME_PARTICLES.has(part);
}

/** Nomes significativos (pula da/de/do/das/dos…). */
export function significantNameParts(displayName: string): string[] {
  return namePartsFromDisplayName(displayName).filter((p) => !isParticle(p));
}

/**
 * Base do username: primeiro nome + próximo sobrenome significativo.
 * Ex.: "Kaique de Sales" → "kaiquesales" (pula "de").
 * Ex.: "José da Silva" → "josesilva".
 * Ex.: "João Pedro da Silva" → "joaopedro".
 */
export function baseUsernameFromDisplayName(displayName: string): string {
  const significant = significantNameParts(displayName);
  const firstTwo = significant.slice(0, 2);
  let base = firstTwo.join("");
  if (base.length < 3) {
    base = (base + "aluno").slice(0, 3);
  }
  return base.slice(0, 18);
}

/**
 * Candidatos após colisão: base + "." + letra(s) do próximo nome significativo.
 * Ex.: "João Pedro da Silva" → joaopedro.s (pula "da").
 * Se só houver 2 nomes significativos: expande a inicial do sobrenome.
 */
export function usernameDotCandidates(
  displayName: string,
  base: string
): string[] {
  const significant = significantNameParts(displayName);
  const out: string[] = [];
  const seen = new Set<string>();

  function push(candidate: string) {
    const c = candidate.slice(0, 20);
    if (c.length < 3 || seen.has(c) || c === base) return;
    if (!USERNAME_PATTERN.test(c)) return;
    seen.add(c);
    out.push(c);
  }

  // Nomes significativos depois dos 2 usados na base
  const restSignificant = significant.slice(2);
  for (const part of restSignificant) {
    for (let len = 1; len <= part.length; len++) {
      push(`${base.slice(0, 20 - (len + 1))}.${part.slice(0, len)}`);
    }
  }

  // Sem 3º nome (ex.: José Silva / Kaique de Sales): letras do sobrenome
  if (restSignificant.length === 0 && significant.length >= 2) {
    const last = significant[significant.length - 1] ?? "";
    for (let len = 1; len <= last.length; len++) {
      push(`${base.slice(0, 20 - (len + 1))}.${last.slice(0, len)}`);
    }
  }

  // Ainda falta: letras do primeiro nome (último recurso sem número)
  const first = significant[0] ?? "a";
  for (let len = 1; len <= first.length; len++) {
    push(`${base.slice(0, 20 - (len + 1))}.${first.slice(0, len)}`);
  }

  return out;
}

/**
 * Encontra username livre: base, depois base.X com a letra do próximo nome
 * (ex.: joaopedro → joaopedro.s). Sem sufixo numérico 2/3/4…
 */
export async function allocateUniqueUsername(
  displayName: string,
  isAvailable: (username: string) => Promise<boolean>
): Promise<string> {
  const base = baseUsernameFromDisplayName(displayName);
  if (await isAvailable(base)) return base;

  for (const candidate of usernameDotCandidates(displayName, base)) {
    if (await isAvailable(candidate)) return candidate;
  }

  // Último recurso raro: sufixo alfanumérico curto (não sequencial 2,3,4)
  const stamp = Date.now().toString(36).replace(/[^a-z0-9]/g, "").slice(-4);
  const fallback = `${base.slice(0, Math.max(3, 19 - stamp.length))}.${stamp}`;
  if (USERNAME_PATTERN.test(fallback) && (await isAvailable(fallback))) {
    return fallback;
  }
  return `${base.slice(0, 12)}${stamp}`.slice(0, 20);
}

/** Letras, números, _ e no máximo um ponto no meio (ex.: joaopedro.s). */
export const USERNAME_PATTERN =
  /^(?:[a-z0-9_]{3,20}|[a-z0-9_]{2,18}\.[a-z0-9_]{1,17})$/;

/** Painel Dev: @ pode ter 1 caractere; também aceita ponto no meio. */
export const ADMIN_USERNAME_PATTERN =
  /^(?:[a-z0-9_]{1,20}|[a-z0-9_]{1,18}\.[a-z0-9_]{1,17})$/;

/** Remove @ inicial, espaços e deixa minúsculo. */
export function normalizeUsernameInput(raw: string): string {
  return raw.trim().replace(/^@+/g, "").toLowerCase();
}

export function isValidUsername(username: string): boolean {
  if (username.length < 3 || username.length > 20) return false;
  if (username.startsWith(".") || username.endsWith(".")) return false;
  if (username.includes("..")) return false;
  return USERNAME_PATTERN.test(username);
}

export function isValidAdminUsername(username: string): boolean {
  if (username.length < 1 || username.length > 20) return false;
  if (username.startsWith(".") || username.endsWith(".")) return false;
  if (username.includes("..")) return false;
  return ADMIN_USERNAME_PATTERN.test(username);
}

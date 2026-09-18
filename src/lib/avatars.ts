/** Origens de avatar que o app pode espelhar (anti-SSRF). */
const AVATAR_HOSTS = new Set([
  "static.wikia.nocookie.net",
  "vignette.wikia.nocookie.net",
  "images.wikia.com",
  "upload.wikimedia.org",
  "commons.wikimedia.org",
  "api.dicebear.com",
]);

export function isRemoteAvatarUrl(url: string): boolean {
  const value = url.trim();
  if (/^https?:\/\//i.test(value)) return true;
  return (
    value.includes("dicebear.com") ||
    value.includes("wikia.nocookie.net") ||
    value.includes("fandom.com") ||
    value.includes("wikimedia.org") ||
    value.includes("wikipedia.org")
  );
}

/** No browser usa o espelho local — o Next/Cloudflare não pedem a Fandom direto. */
export function avatarDisplaySrc(url: string): string {
  const value = url.trim();
  if (!isRemoteAvatarUrl(value)) return value;
  return `/api/avatar?u=${encodeURIComponent(value)}`;
}

export function parseAllowedAvatarUrl(raw: string): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password) return null;
  const host = parsed.hostname.toLowerCase();
  if (AVATAR_HOSTS.has(host)) return parsed;
  if (host.endsWith(".supabase.co") && parsed.pathname.includes("/storage/v1/object/")) {
    return parsed;
  }
  return null;
}

export function avatarFetchReferer(url: URL): string {
  if (url.hostname.endsWith("wikia.nocookie.net") || url.hostname.endsWith("wikia.com")) {
    const wiki = url.pathname.split("/").filter(Boolean)[0];
    if (wiki) return `https://${wiki}.fandom.com/`;
    return "https://www.fandom.com/";
  }
  if (url.hostname.includes("wikimedia") || url.hostname.includes("wikipedia")) {
    return "https://commons.wikimedia.org/";
  }
  return `${url.protocol}//${url.host}/`;
}

/**
 * Crop para círculo de perfil: prioriza a parte de cima (rosto)
 * em retratos de corpo inteiro.
 */
export const AVATAR_FACE_CLASS = "object-cover object-top";

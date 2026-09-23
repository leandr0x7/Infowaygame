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

const PIPER_HART =
  "https://static.wikia.nocookie.net/henrydanger/images/9/95/Piper_%2829%29.jpg/revision/latest/scale-to-width-down/300";
const SCHWOZ_PROMO =
  "https://static.wikia.nocookie.net/henrydanger/images/1/1e/SchwozPromo.png/revision/latest/scale-to-width-down/300";
const ICE_KING_FANDOM =
  "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/8/83/1AT_ice_king_character.png/revision/latest/scale-to-width-down/300";

/** URLs antigas salvas no perfil (YouTube-embed / Wikimedia) → retrato que o <img> consegue mostrar. */
export function resolvedAvatarUrl(url: string): string {
  const value = url.trim();
  if (value.includes("/henrydanger/") && value.includes("Meet_Piper")) return PIPER_HART;
  if (value.includes("/henrydanger/") && /Schwoz/i.test(value) && !value.includes("SchwozPromo")) {
    return SCHWOZ_PROMO;
  }
  if (value.includes("upload.wikimedia.org") && /Ice[_ ]King/i.test(value)) return ICE_KING_FANDOM;
  return value;
}

/** Espelho local — usado só se a URL original falhar no <img>. */
export function avatarDisplaySrc(url: string): string {
  const value = resolvedAvatarUrl(url);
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
    const hostByDb: Record<string, string> = {
      olympians: "riordan.fandom.com",
      marveldatabase: "marvel.fandom.com",
      jjba: "jojo.fandom.com",
    };
    const host = (wiki && hostByDb[wiki]) || (wiki ? `${wiki}.fandom.com` : "www.fandom.com");
    return `https://${host}/`;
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

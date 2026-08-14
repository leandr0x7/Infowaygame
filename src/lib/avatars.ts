/** URLs de avatar que devem usar unoptimized no Next/Image */
export function isRemoteAvatarUrl(url: string): boolean {
  return (
    url.includes("dicebear.com") ||
    url.includes("wikia.nocookie.net") ||
    url.includes("fandom.com") ||
    url.includes("upload.wikimedia.org")
  );
}

/**
 * Crop para círculo de perfil: prioriza a parte de cima (rosto)
 * em retratos de corpo inteiro.
 */
export const AVATAR_FACE_CLASS = "object-cover object-top";

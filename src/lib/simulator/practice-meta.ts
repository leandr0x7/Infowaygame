/** Campos opcionais compartilhados entre prática desktop e teclado */
export interface PracticeMeta {
  noVisualHints?: boolean;
  contextImage?: string;
  contextImageUrl?: string;
  imageCaption?: string;
}

export function parsePracticeMeta(
  obj: Record<string, unknown>
): PracticeMeta {
  const image =
    typeof obj.contextImage === "string"
      ? obj.contextImage
      : typeof obj.contextImageUrl === "string"
        ? obj.contextImageUrl
        : undefined;

  return {
    noVisualHints: obj.noVisualHints === true,
    contextImage: image,
    contextImageUrl:
      typeof obj.contextImageUrl === "string" ? obj.contextImageUrl : undefined,
    imageCaption:
      typeof obj.imageCaption === "string" ? obj.imageCaption : undefined,
  };
}

export function resolveContextImage(meta: PracticeMeta): string | undefined {
  return meta.contextImage ?? meta.contextImageUrl;
}

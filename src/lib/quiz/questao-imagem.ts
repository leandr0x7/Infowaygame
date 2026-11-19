import type { SupabaseClient } from "@supabase/supabase-js";

export const QUESTAO_IMAGEM_BUCKET = "questao-imagens";
/** Limite do arquivo escolhido (antes de comprimir). O bucket aceita até 2 MB já comprimido. */
export const QUESTAO_IMAGEM_MAX_BYTES = 15 * 1024 * 1024;
/** Lado maior da imagem depois de comprimir. */
const LADO_MAX = 1280;

const MIME_EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

export function questaoImagemExt(file: File): string | null {
  if (MIME_EXT[file.type]) return MIME_EXT[file.type];
  const name = file.name.toLowerCase();
  if (name.endsWith(".png")) return "png";
  if (name.endsWith(".jpg") || name.endsWith(".jpeg")) return "jpg";
  if (name.endsWith(".webp")) return "webp";
  if (name.endsWith(".svg")) return "svg";
  return null;
}

export function validateQuestaoImagemFile(file: File): string | null {
  if (!questaoImagemExt(file)) {
    return "Use PNG, JPEG, WebP ou SVG.";
  }
  if (file.size > QUESTAO_IMAGEM_MAX_BYTES) {
    return "A imagem deve ter no máximo 15 MB.";
  }
  return null;
}

/**
 * Reduz a imagem no navegador (lado maior 1280px, WebP 80%) para economizar o Storage.
 * SVG e arquivos que não ficam menores seguem como estão.
 */
export async function comprimirImagem(file: Blob, tipo = (file as File).type): Promise<Blob> {
  if (tipo === "image/svg+xml" || typeof document === "undefined") return file;
  try {
    const bmp = await createImageBitmap(file);
    const escala = Math.min(1, LADO_MAX / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * escala);
    canvas.height = Math.round(bmp.height * escala);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.8));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}

export async function uploadQuestaoImagem(
  supabase: SupabaseClient,
  questaoId: string,
  file: File
): Promise<string> {
  const invalid = validateQuestaoImagemFile(file);
  if (invalid) throw new Error(invalid);

  const blob = await comprimirImagem(file);
  if (blob.size > 2 * 1024 * 1024) {
    throw new Error("A imagem passou de 2 MB mesmo comprimida. Use uma imagem menor.");
  }
  const ext = blob === file ? questaoImagemExt(file)! : "webp";
  const path = `${questaoId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(QUESTAO_IMAGEM_BUCKET)
    .upload(path, blob, {
      contentType: blob.type || `image/${ext}`,
      upsert: false,
    });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage
    .from(QUESTAO_IMAGEM_BUCKET)
    .getPublicUrl(path);
  return data.publicUrl;
}

export function storagePathFromQuestaoImagemUrl(
  url: string | null | undefined
): string | null {
  if (!url) return null;
  const marker = `/object/public/${QUESTAO_IMAGEM_BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return null;
  return decodeURIComponent(url.slice(i + marker.length));
}

export async function removeQuestaoImagemFile(
  supabase: SupabaseClient,
  url: string | null | undefined
): Promise<void> {
  const path = storagePathFromQuestaoImagemUrl(url);
  if (!path) return;
  await supabase.storage.from(QUESTAO_IMAGEM_BUCKET).remove([path]);
}

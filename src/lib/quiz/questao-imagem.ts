import type { SupabaseClient } from "@supabase/supabase-js";

export const QUESTAO_IMAGEM_BUCKET = "questao-imagens";
export const QUESTAO_IMAGEM_MAX_BYTES = 2 * 1024 * 1024;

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
    return "A imagem deve ter no máximo 2 MB.";
  }
  return null;
}

export async function uploadQuestaoImagem(
  supabase: SupabaseClient,
  questaoId: string,
  file: File
): Promise<string> {
  const invalid = validateQuestaoImagemFile(file);
  if (invalid) throw new Error(invalid);

  const ext = questaoImagemExt(file)!;
  const path = `${questaoId}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from(QUESTAO_IMAGEM_BUCKET)
    .upload(path, file, {
      contentType: file.type || `image/${ext}`,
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

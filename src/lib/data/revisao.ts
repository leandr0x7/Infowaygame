import type { SupabaseClient } from "@supabase/supabase-js";
import type { Alternativa, Dificuldade, QuestaoTipo } from "@/types/database";

export interface RevisaoPendente {
  revisao_id: string;
  questao_origem_id: string;
  variante_id: string | null;
  formato: QuestaoTipo;
  enunciado: string;
  explicacao: string | null;
  dificuldade: Dificuldade;
  alternativas: Alternativa[];
  trilha_slug?: string | null;
  imagem_url?: string | null;
  imagem_legenda?: string | null;
}

export async function fetchRevisoesPendentes(
  supabase: SupabaseClient,
  limit = 2,
  trilhaSlug?: string | null
): Promise<RevisaoPendente[]> {
  const { data, error } = await supabase.rpc("revisoes_pendentes", {
    p_limit: limit,
    p_trilha_slug: trilhaSlug ?? undefined,
  });

  if (error) {
    console.error("[revisoes_pendentes]", error.message);
    return [];
  }

  return ((data as RevisaoPendente[]) ?? []).map((r) => ({
    ...r,
    alternativas: (r.alternativas ?? []).sort(
      (a, b) => (a.ordem ?? 0) - (b.ordem ?? 0)
    ),
  }));
}

export async function concluirRevisao(
  supabase: SupabaseClient,
  revisaoId: string,
  correta: boolean
): Promise<void> {
  const { error } = await supabase.rpc("concluir_revisao", {
    p_revisao_id: revisaoId,
    p_correta: correta,
  });
  if (error) throw error;
}

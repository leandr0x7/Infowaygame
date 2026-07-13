import type { SupabaseClient } from "@supabase/supabase-js";
import type { LicaoStatus, Questao } from "@/types/database";

export interface ModoComputadorAssunto {
  id: string;
  slug: string;
  trilha_slug: string;
  nome: string;
  descricao: string | null;
  icone: string;
  ordem: number;
  total_sessoes: number;
  sessoes_concluidas: number;
  percentual: number;
}

export interface ModoComputadorSessao {
  id: string;
  titulo: string;
  subtitulo: string | null;
  ordem: number;
  xp_base: number;
  ilustracao: string | null;
  total_questoes: number;
  status: LicaoStatus;
  melhor_nota: number | null;
}

export interface SessaoComputadorResult {
  xp_ganho: number;
  acertos: number;
  total: number;
  nota: number;
  already_finished?: boolean;
  ofensiva_contou?: boolean;
  dias_consecutivos?: number;
}

export async function fetchModoComputadorHome(
  supabase: SupabaseClient,
  userId: string
): Promise<ModoComputadorAssunto[]> {
  const { data, error } = await supabase.rpc("modo_computador_home", {
    p_profile_id: userId,
  });

  if (error) {
    console.error("[modo_computador_home]", error.message);
    throw new Error("Erro ao carregar modo computador");
  }

  return (data ?? []).map((row: Record<string, unknown>) => ({
    id: row.id as string,
    slug: row.slug as string,
    trilha_slug: row.trilha_slug as string,
    nome: row.nome as string,
    descricao: (row.descricao as string | null) ?? null,
    icone: row.icone as string,
    ordem: Number(row.ordem),
    total_sessoes: Number(row.total_sessoes ?? 0),
    sessoes_concluidas: Number(row.sessoes_concluidas ?? 0),
    percentual: Number(row.percentual ?? 0),
  }));
}

export async function fetchAssuntoSessoes(
  supabase: SupabaseClient,
  userId: string,
  trilhaSlug: string
): Promise<ModoComputadorSessao[]> {
  const { data, error } = await supabase.rpc("modo_computador_assunto", {
    p_trilha_slug: trilhaSlug,
    p_profile_id: userId,
  });

  if (error) {
    console.error("[modo_computador_assunto]", error.message);
    throw new Error("Erro ao carregar sessões");
  }

  return (data ?? []).map((row: Record<string, unknown>) => ({
    id: row.id as string,
    titulo: row.titulo as string,
    subtitulo: (row.subtitulo as string | null) ?? null,
    ordem: Number(row.ordem),
    xp_base: Number(row.xp_base),
    ilustracao: (row.ilustracao as string | null) ?? null,
    total_questoes: Number(row.total_questoes ?? 0),
    status: row.status as LicaoStatus,
    melhor_nota: row.melhor_nota != null ? Number(row.melhor_nota) : null,
  }));
}

export async function fetchSessaoQuestoes(
  supabase: SupabaseClient,
  sessaoId: string
): Promise<{ sessao: { id: string; titulo: string; xp_base: number }; questoes: Questao[] }> {
  const [{ data: sessao, error: sessaoError }, { data: links, error: linksError }] =
    await Promise.all([
      supabase
        .from("modo_computador_sessoes")
        .select("id, titulo, xp_base")
        .eq("id", sessaoId)
        .eq("ativo", true)
        .single(),
      supabase
        .from("modo_computador_questoes")
        .select("ordem, questao_id, questoes(*, alternativas(*))")
        .eq("sessao_id", sessaoId)
        .order("ordem"),
    ]);

  if (sessaoError || !sessao) {
    throw new Error("Sessão não encontrada");
  }
  if (linksError) {
    console.error("[fetchSessaoQuestoes]", linksError.message);
    throw new Error("Erro ao carregar questões");
  }

  const questoes: Questao[] = (links ?? [])
    .map((row) => {
      const q = row.questoes as Questao | Questao[] | null;
      const questao = Array.isArray(q) ? q[0] : q;
      if (!questao) return null;
      return {
        ...questao,
        alternativas: (questao.alternativas ?? []).sort(
          (a, b) => a!.ordem - b!.ordem
        ),
      } as Questao;
    })
    .filter((q): q is Questao => q != null && q.tipo === "pratica_windows");

  return {
    sessao: {
      id: sessao.id,
      titulo: sessao.titulo,
      xp_base: sessao.xp_base,
    },
    questoes,
  };
}

export async function finalizarSessaoComputador(
  supabase: SupabaseClient,
  sessaoId: string,
  acertos: number,
  total: number
): Promise<SessaoComputadorResult> {
  const { data, error } = await supabase.rpc("finalizar_sessao_computador", {
    p_sessao_id: sessaoId,
    p_acertos: acertos,
    p_total: total,
  });

  if (error) {
    console.error("[finalizar_sessao_computador]", error.message);
    throw new Error("Erro ao finalizar sessão");
  }

  const result = data as SessaoComputadorResult;
  return {
    xp_ganho: result.xp_ganho ?? 0,
    acertos: result.acertos ?? acertos,
    total: result.total ?? total,
    nota: result.nota ?? 0,
    already_finished: result.already_finished,
    ofensiva_contou: result.ofensiva_contou,
    dias_consecutivos: result.dias_consecutivos,
  };
}

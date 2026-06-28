import type { SupabaseClient } from "@supabase/supabase-js";
import type { Atividade, AtividadeComStatus } from "@/types/database";
import { calcularDisponibilidadeAtividades } from "@/lib/gamification/atividade-progresso";

const ATIVIDADE_SELECT = `
  *,
  questoes:atividade_questoes(id, atividade_id, ordem, enunciado),
  modulo:modulos(
    id,
    titulo,
    trilha:trilhas(id, nome, ordem)
  )
`;

export async function fetchAtividades(
  supabase: SupabaseClient
): Promise<Atividade[]> {
  const { data, error } = await supabase
    .from("atividades")
    .select(ATIVIDADE_SELECT)
    .eq("ativo", true)
    .order("ordem_global", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as Atividade[]).map((a) => ({
    ...a,
    questoes: [...(a.questoes ?? [])].sort((x, y) => x.ordem - y.ordem),
  }));
}

export async function fetchAtividadeComStatus(
  supabase: SupabaseClient,
  userId: string
): Promise<AtividadeComStatus[]> {
  const [atividades, respostasRes] = await Promise.all([
    fetchAtividades(supabase),
    supabase
      .from("atividade_respostas")
      .select("id, atividade_id")
      .eq("profile_id", userId),
  ]);

  if (respostasRes.error) throw respostasRes.error;

  const concluidas = new Map(
    (respostasRes.data ?? []).map((r) => [r.atividade_id, r.id as string])
  );

  const comStatus: AtividadeComStatus[] = atividades.map((a) => ({
    ...a,
    concluida: concluidas.has(a.id),
    resposta_id: concluidas.get(a.id),
    total_questoes: a.questoes?.length ?? 0,
  }));

  return calcularDisponibilidadeAtividades(comStatus);
}

export async function fetchAtividadeById(
  supabase: SupabaseClient,
  id: string
): Promise<Atividade | null> {
  const { data, error } = await supabase
    .from("atividades")
    .select(ATIVIDADE_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const atividade = data as Atividade;
  return {
    ...atividade,
    questoes: [...(atividade.questoes ?? [])].sort((x, y) => x.ordem - y.ordem),
  };
}

export async function fetchRespostaAtividade(
  supabase: SupabaseClient,
  userId: string,
  atividadeId: string
) {
  const { data, error } = await supabase
    .from("atividade_respostas")
    .select("*")
    .eq("profile_id", userId)
    .eq("atividade_id", atividadeId)
    .maybeSingle();

  if (error) throw error;
  return data as {
    id: string;
    respostas_json: Record<string, string>;
  } | null;
}

export async function fetchHistoricoRespostasAluno(
  supabase: SupabaseClient,
  userId: string
) {
  const { data, error } = await supabase
    .from("atividade_respostas")
    .select(
      `
      id,
      concluida_em,
      respostas_json,
      atividade:atividades(
        id,
        titulo,
        ordem_global,
        questoes:atividade_questoes(id, ordem, enunciado)
      )
    `
    )
    .eq("profile_id", userId)
    .order("concluida_em", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row) => {
    const atividadeRaw = row.atividade;
    const atividade = (Array.isArray(atividadeRaw)
      ? atividadeRaw[0]
      : atividadeRaw) as {
      id: string;
      titulo: string;
      ordem_global: number;
      questoes?: { id: string; ordem: number; enunciado: string }[];
    } | null;

    const questoes = [...(atividade?.questoes ?? [])].sort(
      (a, b) => a.ordem - b.ordem
    );

    return {
      id: row.id as string,
      concluida_em: row.concluida_em as string,
      respostas_json: row.respostas_json as Record<string, string>,
      atividade: atividade
        ? { ...atividade, questoes }
        : null,
    };
  });
}

export function formatRespostasParaExibicao(
  respostasJson: Record<string, string>,
  questoes?: { id: string; ordem: number; enunciado: string }[]
): { enunciado: string; resposta: string }[] {
  if (!questoes?.length) {
    const legacy = respostasJson.legacy;
    if (legacy) return [{ enunciado: "Resposta", resposta: legacy }];
    return Object.entries(respostasJson)
      .filter(([k]) => k !== "legacy")
      .map(([, v]) => ({ enunciado: "Resposta", resposta: v }));
  }

  return questoes.map((q, i) => ({
    enunciado: q.enunciado || `Questão ${i + 1}`,
    resposta: respostasJson[q.id] ?? respostasJson.legacy ?? "",
  }));
}

export async function submitAtividadeResposta(
  supabase: SupabaseClient,
  userId: string,
  atividadeId: string,
  respostas: Record<string, string>
) {
  const { data, error } = await supabase
    .from("atividade_respostas")
    .upsert(
      {
        profile_id: userId,
        atividade_id: atividadeId,
        respostas_json: respostas,
        concluida_em: new Date().toISOString(),
      },
      { onConflict: "profile_id,atividade_id" }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

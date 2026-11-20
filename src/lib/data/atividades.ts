import type { SupabaseClient } from "@supabase/supabase-js";
import type { Atividade, AtividadeComStatus } from "@/types/database";
import { calcularDisponibilidadeAtividades } from "@/lib/gamification/atividade-progresso";
import { meuCurso } from "@/lib/data/learn-core";

const ATIVIDADE_SELECT = `
  *,
  questoes:atividade_questoes(id, atividade_id, ordem, enunciado),
  modulo:modulos(
    id,
    titulo,
    trilha:trilhas(id, nome, ordem, curso_slug)
  )
`;

export async function fetchAtividades(
  supabase: SupabaseClient
): Promise<Atividade[]> {
  const [{ data, error }, curso] = await Promise.all([
    supabase.from("atividades").select(ATIVIDADE_SELECT).eq("ativo", true).order("ordem_global", { ascending: true }),
    meuCurso(supabase),
  ]);

  if (error) throw error;

  // Aluno já vem filtrado pela RLS; professor/adm enxerga todas, então filtra pelo curso da conta.
  const doCurso = ((data ?? []) as (Atividade & { modulo?: { trilha?: { curso_slug?: string } | null } | null })[]).filter(
    (a) => (a.modulo?.trilha?.curso_slug ?? "informatica") === curso
  );

  return doCurso.map((a) => ({
    ...a,
    questoes: [...(a.questoes ?? [])].sort((x, y) => x.ordem - y.ordem),
  }));
}

export async function fetchAtividadeComStatus(
  supabase: SupabaseClient,
  userId: string
): Promise<AtividadeComStatus[]> {
  const [atividades, respostasRes, perfilRes] = await Promise.all([
    fetchAtividades(supabase),
    supabase
      .from("atividade_respostas")
      .select("id, atividade_id, concluida_em")
      .eq("profile_id", userId),
    supabase.from("profiles").select("created_at").eq("id", userId).maybeSingle(),
  ]);

  if (respostasRes.error) throw respostasRes.error;

  const concluidas = new Map(
    (respostasRes.data ?? []).map((r) => [
      r.atividade_id as string,
      {
        id: r.id as string,
        concluida_em: r.concluida_em as string,
      },
    ])
  );

  const comStatus: AtividadeComStatus[] = atividades.map((a) => {
    const resp = concluidas.get(a.id);
    return {
      ...a,
      concluida: Boolean(resp),
      resposta_id: resp?.id,
      concluida_em: resp?.concluida_em ?? null,
      total_questoes: a.questoes?.length ?? 0,
    };
  });

  return calcularDisponibilidadeAtividades(comStatus, new Date(), {
    alunoDesde: (perfilRes.data?.created_at as string | undefined) ?? null,
  });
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
  userId: string,
  options: { offset?: number; limit?: number } = {}
) {
  const offset = Math.max(0, options.offset ?? 0);
  const limit = Math.min(50, Math.max(1, options.limit ?? 10));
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
    .order("concluida_em", { ascending: false })
    .range(offset, offset + limit - 1);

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
  // RPC com enforcement do intervalo no servidor (não altera concluida_em em reenvio).
  const { data: rpcData, error: rpcError } = await supabase.rpc(
    "enviar_atividade_resposta",
    {
      p_atividade_id: atividadeId,
      p_respostas: respostas,
    }
  );

  if (!rpcError) {
    return rpcData;
  }

  // Fallback local se a migration ainda não foi aplicada
  if (!/enviar_atividade_resposta|Could not find|PGRST202/i.test(rpcError.message)) {
    throw rpcError;
  }

  const existing = await fetchRespostaAtividade(supabase, userId, atividadeId);

  if (existing) {
    const { data, error } = await supabase
      .from("atividade_respostas")
      .update({ respostas_json: respostas })
      .eq("id", existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from("atividade_respostas")
    .insert({
      profile_id: userId,
      atividade_id: atividadeId,
      respostas_json: respostas,
      concluida_em: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

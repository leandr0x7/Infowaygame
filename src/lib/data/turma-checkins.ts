import type { SupabaseClient } from "@supabase/supabase-js";

export interface AtividadeCheckinResumo {
  id: string;
  titulo: string;
  ordem_global: number;
  total_questoes: number;
}

export interface AlunoCheckins {
  id: string;
  username: string;
  entregues: number;
  total: number;
  porAtividade: Record<string, boolean>;
}

/** Checklist plano de atividades ativas + entregas por aluno (sem árvore de módulos). */
export async function fetchTurmaCheckinsData(
  supabase: SupabaseClient,
  alunoIds: string[]
): Promise<{
  atividades: AtividadeCheckinResumo[];
  checkinsPorAluno: Record<string, AlunoCheckins>;
}> {
  const { data: atividadesRaw } = await supabase
    .from("atividades")
    .select(
      `
      id, titulo, ordem_global,
      questoes:atividade_questoes(id)
    `
    )
    .eq("ativo", true)
    .order("ordem_global", { ascending: true });

  const { data: respostasData } =
    alunoIds.length > 0
      ? await supabase
          .from("atividade_respostas")
          .select("profile_id, atividade_id")
          .in("profile_id", alunoIds)
      : { data: [] as { profile_id: string; atividade_id: string }[] };

  const atividades: AtividadeCheckinResumo[] = (atividadesRaw ?? []).map((a) => {
    const questoes = a.questoes as { id: string }[] | null;
    return {
      id: a.id as string,
      titulo: a.titulo as string,
      ordem_global: a.ordem_global as number,
      total_questoes: questoes?.length ?? 0,
    };
  });

  const entregasPorAluno = new Map<string, Set<string>>();
  for (const r of respostasData ?? []) {
    const set = entregasPorAluno.get(r.profile_id) ?? new Set<string>();
    set.add(r.atividade_id);
    entregasPorAluno.set(r.profile_id, set);
  }

  const checkinsPorAluno: Record<string, AlunoCheckins> = {};
  const total = atividades.length;

  for (const alunoId of alunoIds) {
    const entreguesSet = entregasPorAluno.get(alunoId) ?? new Set<string>();
    const porAtividade: Record<string, boolean> = {};
    for (const a of atividades) {
      porAtividade[a.id] = entreguesSet.has(a.id);
    }
    checkinsPorAluno[alunoId] = {
      id: alunoId,
      username: "",
      entregues: entreguesSet.size,
      total,
      porAtividade,
    };
  }

  return { atividades, checkinsPorAluno };
}

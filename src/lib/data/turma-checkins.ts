import type { SupabaseClient } from "@supabase/supabase-js";

export interface AtividadeCheckinResumo {
  id: string;
  titulo: string;
  ordem_global: number;
  total_questoes: number;
  /** Número da aula dentro da matéria (trilha), quando disponível. */
  aula_numero: number | null;
  modulo_id: string | null;
  modulo_titulo: string | null;
  modulo_ordem: number;
  trilha_id: string | null;
  trilha_slug: string | null;
  trilha_nome: string | null;
  trilha_ordem: number;
}

export interface AlunoCheckins {
  id: string;
  username: string;
  entregues: number;
  total: number;
  porAtividade: Record<string, boolean>;
}

type ModuloJoin = {
  id: string;
  titulo: string;
  ordem: number;
  trilha:
    | { id: string; slug: string; nome: string; ordem: number }
    | { id: string; slug: string; nome: string; ordem: number }[]
    | null;
};

function unwrapOne<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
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
      id, titulo, ordem_global, aula_numero, modulo_id,
      questoes:atividade_questoes(id),
      modulo:modulos(
        id,
        titulo,
        ordem,
        trilha:trilhas(id, slug, nome, ordem)
      )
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
    const modulo = unwrapOne(a.modulo as ModuloJoin | ModuloJoin[] | null);
    const trilha = unwrapOne(modulo?.trilha);
    return {
      id: a.id as string,
      titulo: a.titulo as string,
      ordem_global: a.ordem_global as number,
      total_questoes: questoes?.length ?? 0,
      aula_numero: (a.aula_numero as number | null) ?? null,
      modulo_id: (a.modulo_id as string | null) ?? modulo?.id ?? null,
      modulo_titulo: modulo?.titulo ?? null,
      modulo_ordem: modulo?.ordem ?? 999,
      trilha_id: trilha?.id ?? null,
      trilha_slug: trilha?.slug ?? null,
      trilha_nome: trilha?.nome ?? null,
      trilha_ordem: trilha?.ordem ?? 999,
    };
  });

  atividades.sort(
    (a, b) =>
      a.trilha_ordem - b.trilha_ordem ||
      a.modulo_ordem - b.modulo_ordem ||
      a.ordem_global - b.ordem_global
  );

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

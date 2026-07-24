import type { SupabaseClient } from "@supabase/supabase-js";

export type AlunoDetalhadoListItem = {
  id: string;
  display_name: string;
  username: string;
  turma_id: string | null;
  turma_nome: string | null;
};

export type QuestaoDetalheChip = {
  n: number;
  id: string;
  feita: boolean;
};

export type AtividadeDetalheNode = {
  id: string;
  label: string;
  titulo: string | null;
  questoes: QuestaoDetalheChip[];
};

export type ModuloDetalheNode = {
  moduloId: string;
  moduloTitulo: string;
  trilhaNome: string | null;
  trilhaOrdem: number;
  moduloOrdem: number;
  atividades: AtividadeDetalheNode[];
};

export type DetalheAlunoPayload = {
  aluno: {
    id: string;
    display_name: string;
    username: string;
    turma_nome: string | null;
  };
  tree: ModuloDetalheNode[];
};

type ModuloJoin =
  | {
      id: string;
      titulo: string;
      ordem: number | null;
      trilha?:
        | { id: string; nome: string; ordem: number | null }
        | { id: string; nome: string; ordem: number | null }[]
        | null;
    }
  | {
      id: string;
      titulo: string;
      ordem: number | null;
      trilha?:
        | { id: string; nome: string; ordem: number | null }
        | { id: string; nome: string; ordem: number | null }[]
        | null;
    }[]
  | null;

function unwrapOne<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

function isAnswered(value: unknown): boolean {
  if (value == null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number" || typeof value === "boolean") return true;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return Boolean(value);
}

/** Lista alunos (role student) com nome da turma para o índice do detalhado. */
export async function listAlunosParaDetalhado(
  supabase: SupabaseClient
): Promise<AlunoDetalhadoListItem[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      id,
      display_name,
      username,
      turma_id,
      turma:turmas(id, nome)
    `
    )
    .eq("role", "student")
    .order("username");

  if (error) throw error;

  return (data ?? []).map((row) => {
    const turma = unwrapOne(
      row.turma as { id: string; nome: string } | { id: string; nome: string }[] | null
    );
    return {
      id: row.id as string,
      display_name: (row.display_name as string) ?? "",
      username: (row.username as string) ?? "",
      turma_id: (row.turma_id as string | null) ?? null,
      turma_nome: turma?.nome ?? null,
    };
  });
}

/**
 * Árvore real: módulos → atividades → questões, com `feita` a partir de
 * `atividade_respostas.respostas_json[questaoId]` (apenas atividades).
 */
export async function fetchDetalheAluno(
  supabase: SupabaseClient,
  alunoId: string
): Promise<DetalheAlunoPayload | null> {
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      `
      id,
      display_name,
      username,
      turma:turmas(id, nome)
    `
    )
    .eq("id", alunoId)
    .eq("role", "student")
    .maybeSingle();

  if (profileError) throw profileError;
  if (!profile) return null;

  const turma = unwrapOne(
    profile.turma as { id: string; nome: string } | { id: string; nome: string }[] | null
  );

  const [{ data: atividadesRaw, error: atvError }, { data: respostasRaw, error: respError }] =
    await Promise.all([
      supabase
        .from("atividades")
        .select(
          `
          id,
          titulo,
          ordem_global,
          modulo_id,
          questoes:atividade_questoes(id, ordem),
          modulo:modulos(
            id,
            titulo,
            ordem,
            trilha:trilhas(id, nome, ordem)
          )
        `
        )
        .eq("ativo", true)
        .order("ordem_global", { ascending: true }),
      supabase
        .from("atividade_respostas")
        .select("atividade_id, respostas_json")
        .eq("profile_id", alunoId),
    ]);

  if (atvError) throw atvError;
  if (respError) throw respError;

  const respostasByAtividade = new Map<string, Record<string, unknown>>();
  for (const row of respostasRaw ?? []) {
    respostasByAtividade.set(
      row.atividade_id as string,
      (row.respostas_json ?? {}) as Record<string, unknown>
    );
  }

  type AtivRow = {
    id: string;
    titulo: string;
    ordem_global: number;
    modulo_id: string | null;
    questoes: { id: string; ordem: number }[];
    moduloId: string;
    moduloTitulo: string;
    moduloOrdem: number;
    trilhaNome: string | null;
    trilhaOrdem: number;
  };

  const rows: AtivRow[] = (atividadesRaw ?? []).map((a) => {
    const modulo = unwrapOne(a.modulo as ModuloJoin);
    const trilha = unwrapOne(modulo?.trilha);
    const questoes = [...((a.questoes as { id: string; ordem: number }[] | null) ?? [])].sort(
      (x, y) => x.ordem - y.ordem
    );
    return {
      id: a.id as string,
      titulo: a.titulo as string,
      ordem_global: a.ordem_global as number,
      modulo_id: (a.modulo_id as string | null) ?? null,
      questoes,
      moduloId: modulo?.id ?? (a.modulo_id as string) ?? "__sem_modulo__",
      moduloTitulo: modulo?.titulo ?? "Sem módulo",
      moduloOrdem: modulo?.ordem ?? 999,
      trilhaNome: trilha?.nome ?? null,
      trilhaOrdem: trilha?.ordem ?? 999,
    };
  });

  rows.sort(
    (a, b) =>
      a.trilhaOrdem - b.trilhaOrdem ||
      a.moduloOrdem - b.moduloOrdem ||
      a.ordem_global - b.ordem_global
  );

  // Conta módulos distintos com o mesmo título (prefixa trilha se colidir)
  const moduloTitleKeys = new Map<string, Set<string>>();
  for (const r of rows) {
    const set = moduloTitleKeys.get(r.moduloTitulo) ?? new Set();
    set.add(r.moduloId);
    moduloTitleKeys.set(r.moduloTitulo, set);
  }

  const modulesMap = new Map<string, ModuloDetalheNode>();

  for (const r of rows) {
    let mod = modulesMap.get(r.moduloId);
    if (!mod) {
      const collide = (moduloTitleKeys.get(r.moduloTitulo)?.size ?? 0) > 1;
      const moduloTitulo =
        collide && r.trilhaNome
          ? `${r.trilhaNome} — ${r.moduloTitulo}`
          : r.moduloTitulo;
      mod = {
        moduloId: r.moduloId,
        moduloTitulo,
        trilhaNome: r.trilhaNome,
        trilhaOrdem: r.trilhaOrdem,
        moduloOrdem: r.moduloOrdem,
        atividades: [],
      };
      modulesMap.set(r.moduloId, mod);
    }

    const respostas = respostasByAtividade.get(r.id) ?? {};
    const nAtiv = mod.atividades.length + 1;
    mod.atividades.push({
      id: r.id,
      label: `Atividade ${nAtiv}`,
      titulo: r.titulo?.trim() || null,
      questoes: r.questoes.map((q, i) => ({
        n: i + 1,
        id: q.id,
        feita: isAnswered(respostas[q.id]),
      })),
    });
  }

  const tree = [...modulesMap.values()].sort(
    (a, b) =>
      a.trilhaOrdem - b.trilhaOrdem ||
      a.moduloOrdem - b.moduloOrdem ||
      a.moduloTitulo.localeCompare(b.moduloTitulo, "pt-BR")
  );

  return {
    aluno: {
      id: profile.id as string,
      display_name: (profile.display_name as string) ?? "",
      username: (profile.username as string) ?? "",
      turma_nome: turma?.nome ?? null,
    },
    tree,
  };
}

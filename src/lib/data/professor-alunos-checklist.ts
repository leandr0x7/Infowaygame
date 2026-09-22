import type { SupabaseClient } from "@supabase/supabase-js";
import { formatRespostasParaExibicao } from "@/lib/data/atividades";
import { loadTurmasChecklistData } from "@/lib/data/turmas-admin-load";
import type { AtividadeCheckinResumo } from "@/lib/data/turma-checkins";
import type { Turma } from "@/types/database";

export type ProfessorTurmaResumo = {
  id: string;
  nome: string;
  dia_semana: string | null;
  turno: string | null;
  professor_nome: string | null;
};

export type ProfessorAlunoChecklistItem = {
  id: string;
  display_name: string;
  username: string;
  turma_id: string;
  turma_nome: string;
  dia_semana: string | null;
  turno: string | null;
  entregues: number;
  total: number;
  percentual: number;
  porAtividade: Record<string, boolean>;
};

/** Atividade com número sequencial dentro da matéria (trilha). */
export type ProfessorAtividadeChecklist = AtividadeCheckinResumo & {
  aula_na_materia: number;
  materia_label: string;
  materia_key: string;
};

export type ProfessorMateriaGrupo = {
  key: string;
  label: string;
  atividades: ProfessorAtividadeChecklist[];
};

export type AtividadeEnviadaRecente = {
  id: string;
  concluida_em: string;
  aluno_id: string;
  aluno_nome: string;
  aluno_username: string;
  atividade_id: string;
  atividade_titulo: string;
  aula_label: string;
  materia_label: string | null;
  turma_id: string | null;
  turma_nome: string | null;
};

export type ProfessorAlunosChecklistPayload = {
  turmas: ProfessorTurmaResumo[];
  atividades: ProfessorAtividadeChecklist[];
  gruposPorMateria: ProfessorMateriaGrupo[];
  alunos: ProfessorAlunoChecklistItem[];
  recentes: AtividadeEnviadaRecente[];
};

export type AtividadeRespostaExibicao = {
  enunciado: string;
  resposta: string;
};

export type ProfessorAlunoChecklistDetail = {
  aluno: ProfessorAlunoChecklistItem;
  atividades: ProfessorAtividadeChecklist[];
  gruposPorMateria: ProfessorMateriaGrupo[];
  respostasPorAtividade: Record<string, AtividadeRespostaExibicao[]>;
};

const MATERIA_LABEL_CURTO: Record<string, string> = {
  ipd: "IPD",
  windows: "Windows",
  seguranca_informacao: "Segurança",
  word: "Word",
  excel: "Excel",
  powerpoint: "PowerPoint",
  workspace: "Workspace",
  informatica_avancada: "Avançada",
};

const RECENTES_LIMIT = 12;

function turmaToResumo(t: Turma): ProfessorTurmaResumo {
  return {
    id: t.id,
    nome: t.nome,
    dia_semana: t.dia_semana ?? null,
    turno: t.turno ?? null,
    professor_nome: t.professor_nome ?? null,
  };
}

function pct(entregues: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((entregues / total) * 100);
}

function unwrapOne<T>(v: T | T[] | null | undefined): T | null {
  if (v == null) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

export function materiaLabelCurto(
  slug: string | null | undefined,
  nome: string | null | undefined
): string {
  if (slug && MATERIA_LABEL_CURTO[slug]) return MATERIA_LABEL_CURTO[slug];
  if (nome?.trim()) return nome.trim();
  return "Outros";
}

/**
 * Agrupa atividades por trilha (matéria), com numeração sequencial por matéria
 * e barra visual entre grupos na UI.
 */
export function groupAtividadesPorMateria(
  atividades: AtividadeCheckinResumo[]
): {
  atividades: ProfessorAtividadeChecklist[];
  gruposPorMateria: ProfessorMateriaGrupo[];
} {
  const sorted = [...atividades].sort(
    (a, b) =>
      a.trilha_ordem - b.trilha_ordem ||
      a.modulo_ordem - b.modulo_ordem ||
      a.ordem_global - b.ordem_global
  );

  const gruposMap = new Map<string, ProfessorMateriaGrupo>();
  const flat: ProfessorAtividadeChecklist[] = [];

  for (const a of sorted) {
    const key = a.trilha_id ?? a.trilha_slug ?? "__sem_trilha__";
    const label = materiaLabelCurto(a.trilha_slug, a.trilha_nome);
    let grupo = gruposMap.get(key);
    if (!grupo) {
      grupo = { key, label, atividades: [] };
      gruposMap.set(key, grupo);
    }
    const aula_na_materia =
      a.aula_numero != null && a.aula_numero > 0
        ? a.aula_numero
        : grupo.atividades.length + 1;
    const enriched: ProfessorAtividadeChecklist = {
      ...a,
      aula_na_materia,
      materia_label: label,
      materia_key: key,
    };
    grupo.atividades.push(enriched);
    flat.push(enriched);
  }

  return {
    atividades: flat,
    gruposPorMateria: [...gruposMap.values()],
  };
}

type AlunoMetaMap = Map<
  string,
  { nome: string; username: string; turma_id: string; turma_nome: string }
>;

function buildAlunoMetaFromChecklist(
  data: Awaited<ReturnType<typeof loadTurmasChecklistData>>
): AlunoMetaMap {
  const alunoMeta: AlunoMetaMap = new Map();
  for (const turma of data.turmas) {
    for (const a of data.alunosPorTurma[turma.id] ?? []) {
      alunoMeta.set(a.id, {
        nome: a.display_name?.trim() || a.username,
        username: a.username,
        turma_id: turma.id,
        turma_nome: turma.nome,
      });
    }
  }
  return alunoMeta;
}

async function fetchRecentesForAlunos(
  supabase: SupabaseClient,
  alunoMeta: AlunoMetaMap,
  limit = RECENTES_LIMIT
): Promise<AtividadeEnviadaRecente[]> {
  const alunoIds = [...alunoMeta.keys()];
  if (alunoIds.length === 0) return [];

  const { data: rows, error } = await supabase
    .from("atividade_respostas")
    .select(
      `
      id,
      concluida_em,
      profile_id,
      atividade_id,
      atividade:atividades(
        id,
        titulo,
        aula_numero,
        ordem_global,
        modulo:modulos(
          id,
          trilha:trilhas(id, slug, nome)
        )
      )
    `
    )
    .in("profile_id", alunoIds)
    .order("concluida_em", { ascending: false })
    .limit(limit);

  if (error) throw error;

  const recentes: AtividadeEnviadaRecente[] = [];
  for (const row of rows ?? []) {
    const meta = alunoMeta.get(row.profile_id as string);
    if (!meta) continue;

    type AtivJoin = {
      id: string;
      titulo: string;
      aula_numero: number | null;
      ordem_global: number;
      modulo:
        | {
            id: string;
            trilha:
              | { id: string; slug: string; nome: string }
              | { id: string; slug: string; nome: string }[]
              | null;
          }
        | {
            id: string;
            trilha:
              | { id: string; slug: string; nome: string }
              | { id: string; slug: string; nome: string }[]
              | null;
          }[]
        | null;
    };

    const atividade = unwrapOne(row.atividade as unknown as AtivJoin | AtivJoin[] | null);
    if (!atividade) continue;

    const modulo = unwrapOne(atividade.modulo);
    const trilha = unwrapOne(modulo?.trilha);
    const materia = materiaLabelCurto(trilha?.slug, trilha?.nome);
    const aulaNum =
      atividade.aula_numero != null && atividade.aula_numero > 0
        ? atividade.aula_numero
        : atividade.ordem_global;

    recentes.push({
      id: row.id as string,
      concluida_em: row.concluida_em as string,
      aluno_id: row.profile_id as string,
      aluno_nome: meta.nome,
      aluno_username: meta.username,
      atividade_id: atividade.id,
      atividade_titulo: atividade.titulo,
      aula_label: `ATV ${aulaNum}`,
      materia_label: materia !== "Outros" ? materia : null,
      turma_id: meta.turma_id,
      turma_nome: meta.turma_nome,
    });
  }

  return recentes;
}

/**
 * Entregas recentes de alunos das turmas do professor (`atividade_respostas`).
 */
export async function fetchAtividadesEnviadasRecentemente(
  supabase: SupabaseClient,
  opts: {
    professorUserId: string;
    professorNome?: string | null;
    limit?: number;
  }
): Promise<AtividadeEnviadaRecente[]> {
  const data = await loadTurmasChecklistData(supabase, {
    professorUserId: opts.professorUserId,
    professorNome: opts.professorNome ?? null,
  });
  return fetchRecentesForAlunos(
    supabase,
    buildAlunoMetaFromChecklist(data),
    opts.limit ?? RECENTES_LIMIT
  );
}

/**
 * Turmas do professor + alunos com % de atividades entregues
 * (`atividade_respostas` vs atividades ativas — sem Arena).
 */
export async function fetchProfessorAlunosChecklist(
  supabase: SupabaseClient,
  opts: {
    professorUserId: string;
    professorNome?: string | null;
  }
): Promise<ProfessorAlunosChecklistPayload> {
  const data = await loadTurmasChecklistData(supabase, {
    professorUserId: opts.professorUserId,
    professorNome: opts.professorNome ?? null,
  });

  const alunoMeta = buildAlunoMetaFromChecklist(data);
  const { atividades, gruposPorMateria } = groupAtividadesPorMateria(
    data.atividades
  );
  const recentes = await fetchRecentesForAlunos(supabase, alunoMeta);
  const total = atividades.length;
  const alunos: ProfessorAlunoChecklistItem[] = [];

  for (const turma of data.turmas) {
    const lista = data.alunosPorTurma[turma.id] ?? [];
    for (const a of lista) {
      const checkins = data.checkinsPorAluno[a.id];
      const entregues = checkins?.entregues ?? 0;
      alunos.push({
        id: a.id,
        display_name: a.display_name,
        username: a.username,
        turma_id: turma.id,
        turma_nome: turma.nome,
        dia_semana: turma.dia_semana ?? null,
        turno: turma.turno ?? null,
        entregues,
        total,
        percentual: pct(entregues, total),
        porAtividade: checkins?.porAtividade ?? {},
      });
    }
  }

  alunos.sort((a, b) => {
    const byTurma = a.turma_nome.localeCompare(b.turma_nome, "pt-BR");
    if (byTurma !== 0) return byTurma;
    const nomeA = a.display_name.trim() || a.username;
    const nomeB = b.display_name.trim() || b.username;
    return nomeA.localeCompare(nomeB, "pt-BR");
  });

  return {
    turmas: data.turmas.map(turmaToResumo),
    atividades,
    gruposPorMateria,
    alunos,
    recentes,
  };
}

/**
 * Checklist de um aluno — só se estiver em turma do professor.
 */
export async function fetchProfessorAlunoChecklistDetail(
  supabase: SupabaseClient,
  alunoId: string,
  opts: {
    professorUserId: string;
    professorNome?: string | null;
  }
): Promise<ProfessorAlunoChecklistDetail | null> {
  const data = await loadTurmasChecklistData(supabase, {
    professorUserId: opts.professorUserId,
    professorNome: opts.professorNome ?? null,
  });

  const { atividades, gruposPorMateria } = groupAtividadesPorMateria(
    data.atividades
  );
  const total = atividades.length;

  let aluno: ProfessorAlunoChecklistItem | null = null;
  for (const turma of data.turmas) {
    const found = (data.alunosPorTurma[turma.id] ?? []).find(
      (a) => a.id === alunoId
    );
    if (!found) continue;
    const checkins = data.checkinsPorAluno[found.id];
    const entregues = checkins?.entregues ?? 0;
    aluno = {
      id: found.id,
      display_name: found.display_name,
      username: found.username,
      turma_id: turma.id,
      turma_nome: turma.nome,
      dia_semana: turma.dia_semana ?? null,
      turno: turma.turno ?? null,
      entregues,
      total,
      percentual: pct(entregues, total),
      porAtividade: checkins?.porAtividade ?? {},
    };
    break;
  }

  if (!aluno) return null;

  const respostasPorAtividade = await fetchRespostasAlunoAtividades(
    supabase,
    alunoId
  );

  return { aluno, atividades, gruposPorMateria, respostasPorAtividade };
}

async function fetchRespostasAlunoAtividades(
  supabase: SupabaseClient,
  alunoId: string
): Promise<Record<string, AtividadeRespostaExibicao[]>> {
  const { data, error } = await supabase
    .from("atividade_respostas")
    .select(
      `
      atividade_id,
      respostas_json,
      atividade:atividades(
        id,
        questoes:atividade_questoes(id, ordem, enunciado)
      )
    `
    )
    .eq("profile_id", alunoId);

  if (error) {
    console.error("[fetchRespostasAlunoAtividades]", error.message);
    return {};
  }

  const map: Record<string, AtividadeRespostaExibicao[]> = {};
  for (const row of data ?? []) {
    const atividadeRaw = row.atividade as
      | {
          id: string;
          questoes?: { id: string; ordem: number; enunciado: string }[] | null;
        }
      | {
          id: string;
          questoes?: { id: string; ordem: number; enunciado: string }[] | null;
        }[]
      | null;
    const atividade = Array.isArray(atividadeRaw)
      ? atividadeRaw[0]
      : atividadeRaw;
    const questoes = [...(atividade?.questoes ?? [])].sort(
      (a, b) => a.ordem - b.ordem
    );
    map[row.atividade_id as string] = formatRespostasParaExibicao(
      (row.respostas_json ?? {}) as Record<string, string>,
      questoes
    );
  }
  return map;
}

export type ProfessorMarcarAtividadeResultado = {
  ok: boolean;
  ja_tinha: boolean;
};

export async function professorMarcarAtividadeAluno(
  supabase: SupabaseClient,
  opts: { alunoId: string; atividadeId: string }
) {
  const { data, error } = await supabase.rpc(
    "professor_marcar_atividade_aluno",
    {
      p_aluno_id: opts.alunoId,
      p_atividade_id: opts.atividadeId,
    }
  );
  if (error) throw error;
  return data as ProfessorMarcarAtividadeResultado;
}

import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";
import { formatTurma } from "@/lib/data/turma";
import { FASE1_TRILHA_SLUGS } from "@/lib/quiz/fase1-slugs";

export interface EntregaProfessor {
  id: string;
  concluida_em: string;
  respostas_json: Record<string, string>;
  profile: {
    id: string;
    display_name: string;
    username: string;
    dia_semana: string | null;
    turno: string | null;
    professor_nome: string | null;
    turma_id: string | null;
  };
  atividade: {
    id: string;
    titulo: string;
    questoes?: { id: string; ordem: number; enunciado: string }[];
  };
}

export interface TurmaEntregasGroup {
  key: string;
  label: string;
  entregas: EntregaProfessor[];
}

function turmaKey(
  professor: string | null,
  dia: string | null,
  turno: string | null
): string {
  return [
    normalizeTurmaField(professor ?? ""),
    normalizeTurmaField(dia ?? ""),
    normalizeTurmaField(turno ?? ""),
  ].join("|");
}

export async function fetchEntregasProfessor(
  supabase: SupabaseClient,
  professorNome: string
): Promise<TurmaEntregasGroup[]> {
  const professorKey = normalizeTurmaField(professorNome);

  const { data, error } = await supabase
    .from("atividade_respostas")
    .select(
      `
      id,
      concluida_em,
      respostas_json,
      profile:profiles(
        id,
        display_name,
        username,
        dia_semana,
        turno,
        professor_nome,
        turma_id
      ),
      atividade:atividades(
        id,
        titulo,
        questoes:atividade_questoes(id, ordem, enunciado)
      )
    `
    )
    .order("concluida_em", { ascending: false });

  if (error) throw error;

  const entregas: EntregaProfessor[] = [];

  for (const row of data ?? []) {
    const profileRaw = row.profile;
    const profile = (Array.isArray(profileRaw) ? profileRaw[0] : profileRaw) as
      | EntregaProfessor["profile"]
      | null;
    if (!profile) continue;

    const profileProfessor = profile.professor_nome ?? "";
    if (normalizeTurmaField(profileProfessor) !== professorKey) continue;

    const atividadeRaw = row.atividade;
    const atividade = (Array.isArray(atividadeRaw)
      ? atividadeRaw[0]
      : atividadeRaw) as EntregaProfessor["atividade"] | null;
    if (!atividade) continue;

    entregas.push({
      id: row.id as string,
      concluida_em: row.concluida_em as string,
      respostas_json: row.respostas_json as Record<string, string>,
      profile,
      atividade: {
        ...atividade,
        questoes: [...(atividade.questoes ?? [])].sort(
          (a, b) => a.ordem - b.ordem
        ),
      },
    });
  }

  const groups = new Map<string, TurmaEntregasGroup>();

  for (const entrega of entregas) {
    const key = turmaKey(
      entrega.profile.professor_nome,
      entrega.profile.dia_semana,
      entrega.profile.turno
    );
    const existing = groups.get(key);
    if (existing) {
      existing.entregas.push(entrega);
    } else {
      groups.set(key, {
        key,
        label: formatTurma(entrega.profile),
        entregas: [entrega],
      });
    }
  }

  return [...groups.values()].sort((a, b) =>
    a.label.localeCompare(b.label, "pt-BR")
  );
}

// ---------------------------------------------------------------------------
// Visão "por módulo": módulo (uma das 7 trilhas essenciais) → atividade →
// questões, com as respostas dos alunos do professor. Não usar para Gestor —
// esta visão expõe enunciados e respostas (ver INFO_ARCH.md / .cursorrules).
// ---------------------------------------------------------------------------

export interface ProfessorQuestaoResposta {
  aluno_nome: string;
  resposta: string;
  concluida_em: string;
}

export interface ProfessorAtividadeQuestao {
  id: string;
  ordem: number;
  enunciado: string;
  respostas: ProfessorQuestaoResposta[];
}

export interface ProfessorAtividadeItem {
  id: string;
  titulo: string;
  aula_numero: number | null;
  total_respostas: number;
  questoes: ProfessorAtividadeQuestao[];
}

export interface ProfessorModuloAtividades {
  modulo_id: string;
  titulo: string;
  ordem: number;
  atividades: ProfessorAtividadeItem[];
}

type AtividadeRow = {
  id: string;
  titulo: string;
  aula_numero: number | null;
  ordem_global: number;
  questoes?: { id: string; ordem: number; enunciado: string }[] | null;
  modulo?:
    | {
        id: string;
        titulo: string;
        trilha?:
          | { id: string; nome: string; ordem: number; slug: string }
          | { id: string; nome: string; ordem: number; slug: string }[]
          | null;
      }
    | {
        id: string;
        titulo: string;
        trilha?:
          | { id: string; nome: string; ordem: number; slug: string }
          | { id: string; nome: string; ordem: number; slug: string }[]
          | null;
      }[]
    | null;
};

function unwrap<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

/** Módulo (7 trilhas essenciais) → atividade → questões com respostas dos alunos do professor. */
export async function fetchAtividadesPorModuloProfessor(
  supabase: SupabaseClient,
  professorNome: string
): Promise<ProfessorModuloAtividades[]> {
  const professorKey = normalizeTurmaField(professorNome);

  const [atividadesRes, respostasRes] = await Promise.all([
    supabase
      .from("atividades")
      .select(
        `
        id, titulo, aula_numero, ordem_global,
        questoes:atividade_questoes(id, ordem, enunciado),
        modulo:modulos(
          id, titulo,
          trilha:trilhas(id, nome, ordem, slug)
        )
      `
      )
      .eq("ativo", true)
      .order("ordem_global", { ascending: true }),
    supabase.from("atividade_respostas").select(
      `
        atividade_id, respostas_json, concluida_em,
        profile:profiles(display_name, professor_nome)
      `
    ),
  ]);

  if (atividadesRes.error) throw atividadesRes.error;
  if (respostasRes.error) throw respostasRes.error;

  const respostasPorAtividade = new Map<
    string,
    { aluno_nome: string; respostas_json: Record<string, string>; concluida_em: string }[]
  >();

  for (const row of respostasRes.data ?? []) {
    const profile = unwrap(row.profile as { display_name: string; professor_nome: string | null } | { display_name: string; professor_nome: string | null }[] | null);
    if (!profile) continue;
    if (normalizeTurmaField(profile.professor_nome ?? "") !== professorKey) continue;

    const atividadeId = row.atividade_id as string;
    const list = respostasPorAtividade.get(atividadeId) ?? [];
    list.push({
      aluno_nome: profile.display_name,
      respostas_json: (row.respostas_json ?? {}) as Record<string, string>,
      concluida_em: row.concluida_em as string,
    });
    respostasPorAtividade.set(atividadeId, list);
  }

  const modulosMap = new Map<string, ProfessorModuloAtividades>();

  for (const raw of (atividadesRes.data ?? []) as unknown as AtividadeRow[]) {
    const modulo = unwrap(raw.modulo);
    const trilha = unwrap(modulo?.trilha);
    if (!trilha) continue;
    if (!FASE1_TRILHA_SLUGS.includes(trilha.slug as typeof FASE1_TRILHA_SLUGS[number]))
      continue;

    const entregas = respostasPorAtividade.get(raw.id) ?? [];
    const questoes: ProfessorAtividadeQuestao[] = [...(raw.questoes ?? [])]
      .sort((a, b) => a.ordem - b.ordem)
      .map((q) => ({
        id: q.id,
        ordem: q.ordem,
        enunciado: q.enunciado,
        respostas: entregas
          .map((e) => ({
            aluno_nome: e.aluno_nome,
            resposta: e.respostas_json[q.id] ?? e.respostas_json.legacy ?? "",
            concluida_em: e.concluida_em,
          }))
          .filter((r) => r.resposta.trim().length > 0)
          .sort((a, b) => a.aluno_nome.localeCompare(b.aluno_nome, "pt-BR")),
      }));

    const atividadeItem: ProfessorAtividadeItem = {
      id: raw.id,
      titulo: raw.titulo,
      aula_numero: raw.aula_numero,
      total_respostas: entregas.length,
      questoes,
    };

    const existing = modulosMap.get(trilha.id);
    if (existing) {
      existing.atividades.push(atividadeItem);
    } else {
      modulosMap.set(trilha.id, {
        modulo_id: trilha.id,
        titulo: trilha.nome,
        ordem: trilha.ordem,
        atividades: [atividadeItem],
      });
    }
  }

  // A busca já retorna as atividades ordenadas por ordem_global; a ordem de
  // inserção no map preserva essa sequência pedagógica por módulo.
  return [...modulosMap.values()].sort((a, b) => a.ordem - b.ordem);
}

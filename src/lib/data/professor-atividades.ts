import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";
import { formatTurma } from "@/lib/data/turma";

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

import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";
import { fetchTurmaCheckinsData } from "@/lib/data/turma-checkins";
import type { Turma } from "@/types/database";

export interface TurmasChecklistData {
  turmas: Turma[];
  codes: { id: string; turma_id: string; code: string; uses_count: number; max_uses: number }[];
  alunosPorTurma: Record<
    string,
    { id: string; display_name: string; username: string }[]
  >;
  atividades: Awaited<ReturnType<typeof fetchTurmaCheckinsData>>["atividades"];
  checkinsPorAluno: Awaited<
    ReturnType<typeof fetchTurmaCheckinsData>
  >["checkinsPorAluno"];
}

/** Carrega turmas, alunos e checklist de atividades (sem Arena). */
export async function loadTurmasChecklistData(
  supabase: SupabaseClient,
  opts?: {
    /** Filtra turmas de um professor (display_name ou professor_id). */
    professorUserId?: string | null;
    professorNome?: string | null;
    /** Filtra uma turma específica. */
    turmaId?: string | null;
  }
): Promise<TurmasChecklistData> {
  const [{ data: allTurmas }, { data: codes }] = await Promise.all([
    supabase.from("turmas").select("*").order("nome"),
    supabase.from("invite_codes").select("*"),
  ]);

  let turmas: Turma[] = allTurmas ?? [];

  if (opts?.turmaId) {
    turmas = turmas.filter((t) => t.id === opts.turmaId);
  } else if (opts?.professorUserId || opts?.professorNome) {
    const professorKey = normalizeTurmaField(opts.professorNome ?? "");
    turmas = turmas.filter(
      (t) =>
        (opts.professorUserId && t.professor_id === opts.professorUserId) ||
        (professorKey &&
          normalizeTurmaField(t.professor_nome ?? "") === professorKey)
    );
  }

  const turmaIds = new Set(turmas.map((t) => t.id));

  const { data: alunos } = await supabase
    .from("profiles")
    .select("id, display_name, username, turma_id")
    .eq("role", "student")
    .not("turma_id", "is", null)
    .order("username");

  const alunosPorTurma: Record<
    string,
    { id: string; display_name: string; username: string }[]
  > = {};
  const alunoIds: string[] = [];

  for (const aluno of alunos ?? []) {
    if (!aluno.turma_id || !turmaIds.has(aluno.turma_id)) continue;
    if (!alunosPorTurma[aluno.turma_id]) {
      alunosPorTurma[aluno.turma_id] = [];
    }
    alunosPorTurma[aluno.turma_id].push({
      id: aluno.id,
      display_name: aluno.display_name,
      username: aluno.username,
    });
    alunoIds.push(aluno.id);
  }

  const { atividades, checkinsPorAluno } = await fetchTurmaCheckinsData(
    supabase,
    alunoIds
  );

  for (const lista of Object.values(alunosPorTurma)) {
    for (const a of lista) {
      if (checkinsPorAluno[a.id]) {
        checkinsPorAluno[a.id].username = a.username;
      }
    }
  }

  return {
    turmas,
    codes: codes ?? [],
    alunosPorTurma,
    atividades,
    checkinsPorAluno,
  };
}

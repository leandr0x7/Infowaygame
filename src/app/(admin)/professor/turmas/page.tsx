import { createClient, getSessionUser } from "@/lib/supabase/server";
import { TurmaManager } from "@/components/admin/AdminForms";
import { isSuperAdminEmail } from "@/lib/auth/super-admin";
import { normalizeTurmaField } from "@/lib/data/normalizeTurma";
import { fetchTurmaCheckinsData } from "@/lib/data/turma-checkins";
import type { Turma } from "@/types/database";

export default async function ProfessorTurmasPage() {
  const supabase = await createClient();
  const user = await getSessionUser();
  const isSuperAdmin = isSuperAdminEmail(user?.email);

  const { data: teacherProfile } = await supabase
    .from("profiles")
    .select("display_name, role")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const [{ data: allTurmas }, { data: codes }] = await Promise.all([
    supabase.from("turmas").select("*").order("nome"),
    supabase.from("invite_codes").select("*"),
  ]);

  let turmas: Turma[] = allTurmas ?? [];

  if (!isSuperAdmin && user) {
    const professorKey = normalizeTurmaField(teacherProfile?.display_name ?? "");
    turmas = turmas.filter(
      (t) =>
        t.professor_id === user.id ||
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

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Gerenciar Turmas</h2>
      {isSuperAdmin && (
        <p className="text-xs text-accent font-medium">
          Modo super admin — todas as turmas visíveis
        </p>
      )}
      <TurmaManager
        turmas={turmas}
        codes={codes ?? []}
        alunosPorTurma={alunosPorTurma}
        atividades={atividades}
        checkinsPorAluno={checkinsPorAluno}
        isSuperAdmin={isSuperAdmin}
      />
    </div>
  );
}

import { createClient } from "@/lib/supabase/server";
import { TurmaManager } from "@/components/admin/AdminForms";

export default async function ProfessorTurmasPage() {
  const supabase = await createClient();

  const [{ data: turmas }, { data: codes }, { data: alunos }] = await Promise.all([
    supabase.from("turmas").select("*"),
    supabase.from("invite_codes").select("*"),
    supabase
      .from("profiles")
      .select("id, display_name, username, turma_id")
      .eq("role", "student")
      .not("turma_id", "is", null)
      .order("display_name"),
  ]);

  const alunosPorTurma: Record<
    string,
    { id: string; display_name: string; username: string }[]
  > = {};

  for (const aluno of alunos ?? []) {
    if (!aluno.turma_id) continue;
    if (!alunosPorTurma[aluno.turma_id]) {
      alunosPorTurma[aluno.turma_id] = [];
    }
    alunosPorTurma[aluno.turma_id].push({
      id: aluno.id,
      display_name: aluno.display_name,
      username: aluno.username,
    });
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Gerenciar Turmas</h2>
      <TurmaManager
        turmas={turmas ?? []}
        codes={codes ?? []}
        alunosPorTurma={alunosPorTurma}
      />
    </div>
  );
}

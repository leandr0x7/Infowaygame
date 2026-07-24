import { createClient, getSessionUser } from "@/lib/supabase/server";
import { TurmaManager } from "@/components/admin/AdminForms";
import { loadTurmasChecklistData } from "@/lib/data/turmas-admin-load";

export default async function ProfessorTurmasPage() {
  const supabase = await createClient();
  const user = await getSessionUser();

  const { data: teacherProfile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user?.id ?? "")
    .maybeSingle();

  const data = await loadTurmasChecklistData(supabase, {
    professorUserId: user?.id ?? null,
    professorNome: teacherProfile?.display_name ?? null,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Minhas turmas</h2>
        <p className="text-sm text-muted mt-1">
          Apenas turmas vinculadas a você. Crie uma nova turma para receber
          alunos com código de convite.
        </p>
      </div>
      <TurmaManager
        turmas={data.turmas}
        codes={data.codes}
        alunosPorTurma={data.alunosPorTurma}
        atividades={data.atividades}
        checkinsPorAluno={data.checkinsPorAluno}
        canCreateTurma
        canDeleteTurma
        currentUserId={user?.id ?? null}
      />
    </div>
  );
}

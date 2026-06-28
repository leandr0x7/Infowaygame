import { createClient } from "@/lib/supabase/server";
import { fetchEntregasProfessor } from "@/lib/data/professor-atividades";
import { ProfessorAtividadesView } from "@/components/professor/ProfessorAtividadesView";

export default async function ProfessorAtividadesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: teacherProfile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user?.id ?? "")
    .single();

  const professorNome = teacherProfile?.display_name ?? "";
  const turmas = professorNome
    ? await fetchEntregasProfessor(supabase, professorNome)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Entregas de atividades</h2>
        <p className="text-sm text-muted mt-1">
          Respostas dos alunos agrupadas por turma (professor, dia e horário).
        </p>
      </div>

      <ProfessorAtividadesView turmas={turmas} />
    </div>
  );
}

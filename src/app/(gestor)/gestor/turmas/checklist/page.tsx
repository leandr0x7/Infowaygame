import { createClient, getSessionUser } from "@/lib/supabase/server";
import { AdminTurmasChecklistView } from "@/components/painel/AdminTurmasChecklistView";
import { loadTurmasChecklistData } from "@/lib/data/turmas-admin-load";

export default async function GestorTurmasChecklistPage() {
  const supabase = await createClient();
  const data = await loadTurmasChecklistData(supabase);

  return (
    <AdminTurmasChecklistView
      {...data}
      canManageTurmas={false}
      title="Checklist por turma"
      subtitle="Expanda cada turma para ver alunos e quantas atividades cada um entregou (atividade_respostas)."
    />
  );
}

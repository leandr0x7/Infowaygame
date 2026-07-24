import { createClient, getSessionUser } from "@/lib/supabase/server";
import { AdminTurmasChecklistView } from "@/components/painel/AdminTurmasChecklistView";
import { loadTurmasChecklistData } from "@/lib/data/turmas-admin-load";

export default async function PainelTurmasPage() {
  const supabase = await createClient();
  const data = await loadTurmasChecklistData(supabase);

  return (
    <AdminTurmasChecklistView
      {...data}
      canManageTurmas
      detalhadoBasePath="/painel/detalhado"
      title="Todas as turmas"
      subtitle="Visão completa: filtre por professor ou turma, veja alunos e checklist de entregas de atividades."
    />
  );
}

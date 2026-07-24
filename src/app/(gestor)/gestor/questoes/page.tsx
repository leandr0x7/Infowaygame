import { createClient } from "@/lib/supabase/server";
import { ProfessorQuestoesPanel } from "@/components/professor/ProfessorQuestoesPanel";
import { loadQuestoesAdminPageData } from "@/lib/data/questoes-admin-page";

export default async function GestorQuestoesPage() {
  const supabase = await createClient();
  const { trilhas, quizOptions } = await loadQuestoesAdminPageData(supabase);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Gerenciar Perguntas</h2>
        <p className="text-sm text-muted mt-1">
          Criar e editar questões dos quizzes. Professores têm acesso somente
          leitura às entregas de atividades dos alunos.
        </p>
      </div>
      <ProfessorQuestoesPanel trilhas={trilhas} quizOptions={quizOptions} />
    </div>
  );
}

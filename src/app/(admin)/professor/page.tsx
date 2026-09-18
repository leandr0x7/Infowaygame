import { ProfessorAlunosChecklistHub } from "@/components/professor/ProfessorAlunosChecklistHub";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { fetchProfessorAlunosChecklist } from "@/lib/data/professor-alunos-checklist";
import { Card } from "@/components/ui/Card";
import Link from "next/link";
import { ClipboardList, Lock, Users } from "@/lib/icons/game";

export default async function ProfessorDashboardPage() {
  const user = await getSessionUser();
  const supabase = await createClient();

  const { data: teacherProfile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user?.id ?? "")
    .single();

  const checklist =
    user?.id
      ? await fetchProfessorAlunosChecklist(supabase, {
          professorUserId: user.id,
          professorNome: teacherProfile?.display_name ?? null,
        })
      : {
          turmas: [],
          atividades: [],
          gruposPorMateria: [],
          alunos: [],
          recentes: [],
        };

  return (
    <div className="space-y-8">
      <ProfessorAlunosChecklistHub
        turmas={checklist.turmas}
        gruposPorMateria={checklist.gruposPorMateria}
        alunos={checklist.alunos}
        recentes={checklist.recentes}
      />

      <section className="grid gap-3 sm:grid-cols-2 max-w-2xl">
        <Link href="/professor/atividades">
          <Card className="flex items-start gap-3 p-4 hover:border-accent/50 transition-colors h-full">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <ClipboardList size={20} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold">Entregas e respostas</p>
              <p className="text-sm text-muted">
                Ver o que cada aluno enviou nas atividades
              </p>
            </div>
          </Card>
        </Link>
        <Link href="/professor/liberar">
          <Card className="flex items-start gap-3 p-4 hover:border-accent/50 transition-colors h-full">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <Lock size={20} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold">Liberar até a aula</p>
              <p className="text-sm text-muted">
                Libera as aulas até onde a turma parou e marca como entregues
              </p>
            </div>
          </Card>
        </Link>
        <Link href="/professor/turmas">
          <Card className="flex items-start gap-3 p-4 hover:border-accent/50 transition-colors h-full">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <Users size={20} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold">Minhas turmas</p>
              <p className="text-sm text-muted">
                Códigos de convite e gestão de turmas
              </p>
            </div>
          </Card>
        </Link>
      </section>
    </div>
  );
}

import Link from "next/link";
import { Radio, BookOpen, Users, ClipboardList } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProfessorRankingSection } from "@/components/professor/ProfessorRankingSection";

export default function ProfessorDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Painel do Professor</h2>
        <p className="text-sm text-muted mt-1">
          Gerencie turmas, questões e atividades dos alunos.
        </p>
      </div>

      <ProfessorRankingSection />

      <section className="grid gap-3 sm:grid-cols-2">
        <Link href="/professor/questoes">
          <Card className="flex items-start gap-3 p-4 hover:border-accent/50 transition-colors h-full">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <BookOpen size={20} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold">Perguntas</p>
              <p className="text-sm text-muted">
                Criar e editar questões dos quizzes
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
              <p className="font-semibold">Turmas</p>
              <p className="text-sm text-muted">
                Visualizar turmas e alunos matriculados
              </p>
            </div>
          </Card>
        </Link>

        <Link href="/professor/atividades">
          <Card className="flex items-start gap-3 p-4 hover:border-accent/50 transition-colors h-full">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <ClipboardList size={20} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold">Atividades</p>
              <p className="text-sm text-muted">
                Ver entregas recentes dos alunos
              </p>
            </div>
          </Card>
        </Link>
      </section>

      <section>
        <h3 className="text-lg font-bold mb-3">Questionários ao vivo</h3>
        <Card className="p-5 border-dashed">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-surface-elevated flex items-center justify-center shrink-0">
              <Radio size={22} className="text-muted" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <p className="font-semibold">Em breve</p>
                <span className="text-[10px] uppercase tracking-wide font-bold bg-accent/15 text-accent px-2 py-0.5 rounded-full">
                  Coming soon
                </span>
              </div>
              <p className="text-sm text-muted">
                Inicie questionários em tempo real na sala de aula. Os alunos
                responderão pelo celular e você verá resultados instantâneos.
              </p>
              <ul className="text-xs text-muted space-y-1 mt-3">
                <li className="flex items-center gap-2">
                  <ClipboardList size={14} />
                  Criar sessão ao vivo a partir de um quiz
                </li>
                <li className="flex items-center gap-2">
                  <Radio size={14} />
                  Código de sala para alunos entrarem
                </li>
                <li className="flex items-center gap-2">
                  <Users size={14} />
                  Ranking e estatísticas em tempo real
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

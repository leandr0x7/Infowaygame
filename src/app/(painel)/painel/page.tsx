import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PainelMetricasPanel } from "@/components/painel/PainelMetricasPanel";
import { PainelPicosUsoPanel } from "@/components/painel/PainelPicosUsoPanel";
import { PainelAreasPanel } from "@/components/painel/PainelAreasPanel";

const MODULES = [
  {
    href: "/painel/engajamento",
    title: "Engajamento / picos",
    desc: "Uso simultâneo: picos por dia/hora, gráfico 24h e recordes.",
  },
  {
    href: "/painel/turmas",
    title: "Turmas + checklist",
    desc: "Todas as turmas, filtro por professor/turma e entregas por aluno.",
  },
  {
    href: "/painel/alunos",
    title: "Alunos e professores",
    desc: "Editar nome, @, turma e pontos da Arena. Também apaga conta de aluno.",
  },
  {
    href: "/painel/detalhado",
    title: "Detalhado",
    desc: "Progresso por aluno: módulo → atividade → questões respondidas.",
  },
  {
    href: "/painel/atividades",
    title: "Atividades",
    desc: "Liberar atividades e marcar como já feitas.",
  },
  {
    href: "/painel/questoes",
    title: "Perguntas / Quizzes",
    desc: "Criar e editar questões do banco (Arena/Aprender).",
  },
  {
    href: "/painel/codigos",
    title: "Códigos / QR",
    desc: "Pontos Arena, códigos de moedas e placeholder QR de prêmios.",
  },
  {
    href: "/painel/ranking",
    title: "Ranking Arena",
    desc: "Buscar alunos e alterar pontos da temporada no ranking.",
  },
  {
    href: "/painel/liberacoes",
    title: "Liberação Informática Concurso",
    desc: "Pedidos de alunos no fim do curso para abrir a trilha de concurso.",
  },
  {
    href: "/painel/notificacoes",
    title: "Push / avisos",
    desc: "Mandar atualização ou novidade para o sino e o toast dos usuários.",
  },
  {
    href: "/painel/emblemas",
    title: "Emblemas de marco",
    desc: "Conceder ou remover tags exclusivas (1º a 1k / 10k / 20k / 30k PA) e ver titulares.",
  },
  {
    href: "/painel/presentes",
    title: "Presentes",
    desc: "Enviar itens da loja e moedas com uma mensagem na notificação dos jogadores.",
  },
  {
    href: "/professor",
    title: "Painel Professor",
    desc: "Abrir a área de professor (atalho).",
  },
  {
    href: "/aprender",
    title: "Jogo",
    desc: "Entrar no app do aluno para testar.",
  },
  {
    href: "/gestor",
    title: "Gestor (monitoria)",
    desc: "Ver entregas como o coordenador (somente leitura).",
  },
];

export default function PainelHubPage() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-bold">Hub do desenvolvedor</h2>
        <p className="text-sm text-muted mt-1">
          Monitoramento do sistema e operações administrativas. Coordenador e
          professores usam os painéis deles — este é só seu.
        </p>
      </div>

      <PainelAreasPanel />

      <PainelPicosUsoPanel />

      <PainelMetricasPanel />

      <div>
        <h3 className="mb-3 text-sm font-bold text-muted uppercase tracking-wide">
          Módulos
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODULES.map((m) => (
            <Link key={m.href} href={m.href}>
              <Card className="h-full transition hover:border-accent/40">
                <h3 className="font-bold">{m.title}</h3>
                <p className="mt-1 text-xs text-muted">{m.desc}</p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PainelMetricasPanel } from "@/components/painel/PainelMetricasPanel";

const MODULES = [
  {
    href: "/painel/alunos",
    title: "Alunos",
    desc: "Buscar, editar nome/turma/professor ou apagar conta.",
  },
  {
    href: "/painel/atividades",
    title: "Atividades",
    desc: "Liberar intervalo e marcar como realizadas (lançamento meio do ano).",
  },
  {
    href: "/painel/codigos",
    title: "Códigos / QR",
    desc: "Gerar códigos de bônus de pontos na Arena.",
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

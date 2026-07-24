import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { DetalheAlunoPayload } from "@/lib/data/painel-detalhado";

type Props = {
  data: DetalheAlunoPayload;
};

export function PainelDetalhadoAlunoView({ data }: Props) {
  const { aluno, tree } = data;
  const nome = aluno.display_name?.trim() || aluno.username;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/painel/detalhado"
          className="text-xs text-muted hover:text-accent transition"
        >
          ← Voltar
        </Link>
        <h2 className="text-2xl font-bold mt-2">{nome}</h2>
        <p className="text-sm text-muted">
          @{aluno.username}
          {aluno.turma_nome ? ` · ${aluno.turma_nome}` : ""}
        </p>
      </div>

      <p className="text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5 mr-3">
          <span className="inline-block size-3 rounded bg-green-500/80" />{" "}
          respondida
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-3 rounded border border-surface-border bg-surface-elevated" />{" "}
          não
        </span>
      </p>

      {tree.length === 0 ? (
        <Card className="p-4">
          <p className="text-sm text-muted">Nenhuma atividade ativa no sistema.</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {tree.map((mod) => (
            <section key={mod.moduloId} className="space-y-3">
              <h3 className="text-base font-bold leading-snug">{mod.moduloTitulo}</h3>
              <ul className="space-y-3 pl-1">
                {mod.atividades.map((ativ) => (
                  <li key={ativ.id} className="space-y-1.5">
                    <p className="text-sm font-medium">
                      {ativ.label}
                      {ativ.titulo ? (
                        <span className="font-normal text-muted">
                          {" "}
                          · {ativ.titulo}
                        </span>
                      ) : null}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ativ.questoes.length === 0 ? (
                        <span className="text-xs text-muted">Sem questões</span>
                      ) : (
                        ativ.questoes.map((q) => (
                          <span
                            key={q.id}
                            title={q.feita ? "Respondida" : "Não respondida"}
                            className={`inline-flex size-7 items-center justify-center rounded-md text-xs font-semibold tabular-nums ${
                              q.feita
                                ? "bg-green-500/20 text-green-400"
                                : "bg-surface-elevated text-muted border border-surface-border/80"
                            }`}
                          >
                            {q.n}
                          </span>
                        ))
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { AlunoDetalhadoListItem } from "@/lib/data/painel-detalhado";

type Props = {
  alunos: AlunoDetalhadoListItem[];
};

export function PainelDetalhadoAlunosList({ alunos }: Props) {
  const [busca, setBusca] = useState("");

  const grupos = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const filtrados = q
      ? alunos.filter((a) => {
          const hay = `${a.display_name} ${a.username} ${a.turma_nome ?? ""}`.toLowerCase();
          return hay.includes(q);
        })
      : alunos;

    const map = new Map<string, AlunoDetalhadoListItem[]>();
    for (const a of filtrados) {
      const key = a.turma_nome?.trim() || "Sem turma";
      const list = map.get(key) ?? [];
      list.push(a);
      map.set(key, list);
    }

    return [...map.entries()]
      .map(([turma, lista]) => ({
        turma,
        lista: [...lista].sort((x, y) =>
          (x.display_name || x.username).localeCompare(
            y.display_name || y.username,
            "pt-BR"
          )
        ),
      }))
      .sort((a, b) => a.turma.localeCompare(b.turma, "pt-BR"));
  }, [alunos, busca]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Progresso detalhado</h2>
        <p className="text-sm text-muted mt-1">
          Por aluno: módulo → atividade → questões respondidas.
        </p>
      </div>

      <Card className="p-4">
        <label className="text-xs flex flex-col gap-1">
          Buscar aluno
          <input
            className="rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Nome, @username ou turma"
          />
        </label>
      </Card>

      {grupos.length === 0 ? (
        <p className="text-sm text-muted">Nenhum aluno encontrado.</p>
      ) : (
        <div className="space-y-6">
          {grupos.map((g) => (
            <section key={g.turma} className="space-y-2">
              <h3 className="text-sm font-bold text-muted uppercase tracking-wide">
                {g.turma}
              </h3>
              <ul className="space-y-1">
                {g.lista.map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/painel/detalhado/${a.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-surface-border px-3 py-2.5 hover:border-accent/40 transition"
                    >
                      <span className="min-w-0">
                        <span className="font-semibold block truncate">
                          {a.display_name || a.username}
                        </span>
                        <span className="text-xs text-muted">@{a.username}</span>
                      </span>
                      <span className="text-xs text-accent shrink-0">Ver →</span>
                    </Link>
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

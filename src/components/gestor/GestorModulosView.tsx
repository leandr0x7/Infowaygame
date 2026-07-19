"use client";

import { useMemo } from "react";
import { Card } from "@/components/ui/Card";
import type { GestorPainelData } from "@/lib/data/gestor-painel";

interface GestorModulosViewProps {
  data: GestorPainelData;
}

export function GestorModulosView({ data }: GestorModulosViewProps) {
  const porModulo = useMemo(() => {
    const map = new Map<
      string,
      {
        titulo: string;
        atividades_total: number;
        turmas: {
          label: string;
          professor_nome: string | null;
          pct_enviadas: number;
          atividades_com_entrega: number;
          alunos_responderam: number;
          total_alunos: number;
        }[];
      }
    >();

    for (const turma of data.turmas) {
      for (const m of turma.modulos) {
        const existing = map.get(m.modulo_id);
        const row = {
          label: turma.label,
          professor_nome: turma.professor_nome,
          pct_enviadas: Number(m.pct_enviadas),
          atividades_com_entrega: m.atividades_com_entrega,
          alunos_responderam: m.alunos_responderam,
          total_alunos: m.total_alunos,
        };
        if (existing) {
          existing.turmas.push(row);
        } else {
          map.set(m.modulo_id, {
            titulo: m.titulo,
            atividades_total: m.atividades_total,
            turmas: [row],
          });
        }
      }
    }

    return [...map.values()].sort((a, b) =>
      a.titulo.localeCompare(b.titulo, "pt-BR")
    );
  }, [data.turmas]);

  if (porModulo.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted">
        Ainda não há módulos com atividades ativas para exibir.
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {porModulo.map((modulo) => {
        const mediaPct =
          modulo.turmas.length > 0
            ? Math.round(
                (modulo.turmas.reduce((s, t) => s + t.pct_enviadas, 0) /
                  modulo.turmas.length) *
                  10
              ) / 10
            : 0;

        return (
          <Card key={modulo.titulo} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{modulo.titulo}</h3>
                <p className="text-xs text-muted mt-0.5">
                  {modulo.atividades_total} atividades no módulo · média{" "}
                  {mediaPct}% de cobertura entre turmas
                </p>
              </div>
            </div>

            <ul className="divide-y divide-surface-border border-t border-surface-border">
              {modulo.turmas.map((t) => (
                <li
                  key={`${modulo.titulo}-${t.label}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{t.label}</p>
                    <p className="text-xs text-muted">
                      {t.alunos_responderam} de {t.total_alunos} alunos ·{" "}
                      {t.atividades_com_entrega}/{modulo.atividades_total}{" "}
                      atividades
                    </p>
                  </div>
                  <span className="shrink-0 tabular-nums font-bold text-accent">
                    {t.pct_enviadas}%
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}

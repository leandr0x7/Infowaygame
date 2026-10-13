"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import {
  PATENTES_ORDENADAS,
  faixaPontosPatente,
  type Patente,
} from "@/lib/gamification/patentes";
import {
  PatenteIcon,
  hasPatenteImage,
} from "@/components/gamification/PatenteIcon";
import { PatenteDetailModal } from "@/components/gamification/PatenteDetailModal";

interface PatentesRankingTableProps {
  /** Destaca a patente atual do jogador, se informada. */
  patenteAtual?: Patente | null;
  /** PA do usuário — mostrados no popup ao abrir uma faixa. */
  pontosAtuais?: number;
  compact?: boolean;
  className?: string;
}

export function PatentesRankingTable({
  patenteAtual,
  pontosAtuais,
  compact = false,
  className = "",
}: PatentesRankingTableProps) {
  const [selected, setSelected] = useState<Patente | null>(null);

  return (
    <>
      <Card className={`overflow-hidden p-0 ${className}`}>
        <div className="border-b border-surface-border px-4 py-3">
          <h3 className="font-bold text-sm">Tabela de patentes — Ranqueada</h3>
          <p className="text-xs text-muted mt-0.5">
            Toque numa patente para ver o ícone e a faixa de PA
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[280px] text-left text-sm">
            <thead className="bg-surface-elevated/80 text-[10px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-3 py-2 font-semibold w-12 text-center">Ícone</th>
                <th className="px-2 py-2 font-semibold">Patente</th>
                <th className="px-3 py-2 font-semibold text-right">
                  PA necessários
                </th>
              </tr>
            </thead>
            <tbody>
              {PATENTES_ORDENADAS.map((patente) => {
                const ativa = patenteAtual?.slug === patente.slug;
                return (
                  <tr
                    key={patente.slug}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(patente)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(patente);
                      }
                    }}
                    className={`border-t border-surface-border/60 transition-colors cursor-pointer hover:brightness-110 ${patente.cardClass} ${
                      ativa ? "ring-1 ring-inset ring-accent/50" : ""
                    } ${compact ? "text-xs" : ""}`}
                  >
                    <td className="px-3 py-2.5 text-center">
                      {hasPatenteImage(patente.slug) ? (
                        <PatenteIcon patente={patente} size="md" />
                      ) : (
                        <span className="inline-flex flex-col items-center gap-0.5">
                          <PatenteIcon patente={patente} size="sm" showEmoji />
                          <PatenteIcon
                            patente={patente}
                            size="sm"
                            className="opacity-80"
                          />
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${patente.textClass}`}
                      >
                        {patente.nome}
                        {ativa && (
                          <span className="text-[10px] font-normal text-accent border border-accent/40 rounded px-1">
                            você
                          </span>
                        )}
                      </span>
                      {patente.slug === "desafiante" && (
                        <p className="text-[10px] text-muted mt-0.5">
                          3 vagas no topo (global e alunos, listas separadas)
                        </p>
                      )}
                      {patente.slug === "lendario" && (
                        <p className="text-[10px] text-muted mt-0.5">
                          Uma única vaga: o 1º global com 10.000+ PA
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right text-xs tabular-nums text-muted whitespace-nowrap">
                      {faixaPontosPatente(patente)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <PatenteDetailModal
        patente={selected}
        open={selected != null}
        onClose={() => setSelected(null)}
        pontosAtuais={pontosAtuais}
      />
    </>
  );
}

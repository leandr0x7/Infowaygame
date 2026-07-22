"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Layers } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type {
  GestorModuloAtividade,
  GestorPainelData,
} from "@/lib/data/gestor-painel";

function CoverageBar({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const tone = clamped >= 60 ? "bg-emerald-500" : clamped > 0 ? "bg-amber-500" : "bg-surface-border";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-border">
      <div className={`h-full rounded-full ${tone} transition-all`} style={{ width: `${clamped}%` }} />
    </div>
  );
}

function AtividadeRow({ atividade }: { atividade: GestorModuloAtividade }) {
  const [open, setOpen] = useState(false);
  const pct =
    atividade.turmas_total > 0
      ? Math.round((atividade.turmas_entregando_count / atividade.turmas_total) * 1000) / 10
      : 0;

  return (
    <li className="py-2.5">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={atividade.turmas_entregando_count === 0}
        className="flex w-full items-center gap-2 text-left disabled:cursor-default"
      >
        {atividade.turmas_entregando_count > 0 ? (
          open ? (
            <ChevronDown size={14} className="text-accent shrink-0" />
          ) : (
            <ChevronRight size={14} className="text-muted shrink-0" />
          )
        ) : (
          <span className="w-3.5 shrink-0" />
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate font-medium">{atividade.titulo}</span>
            <span className="shrink-0 tabular-nums text-xs text-muted">
              {atividade.turmas_entregando_count}/{atividade.turmas_total} turmas · {pct}%
            </span>
          </div>
          <CoverageBar value={pct} />
        </div>
      </button>

      {open && atividade.turmas_entregando.length > 0 && (
        <ul className="mt-2 ml-5 space-y-1 border-l border-surface-border pl-3">
          {atividade.turmas_entregando.map((t) => (
            <li
              key={t.turma_key}
              className="flex items-center justify-between gap-2 text-xs text-muted"
            >
              <span className="truncate">{t.label}</span>
              <span className="shrink-0 tabular-nums">
                {t.alunos_responderam}/{t.total_alunos} alunos
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

interface GestorModulosViewProps {
  data: GestorPainelData;
}

export function GestorModulosView({ data }: GestorModulosViewProps) {
  const modulos = data.modulos_atividades;

  if (modulos.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted">
        Ainda não há módulos com atividades ativas para exibir.
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {modulos.map((modulo) => {
        const atividadesEntregando = modulo.atividades.filter(
          (a) => a.turmas_entregando_count > 0
        ).length;

        return (
          <Card key={modulo.modulo_id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2 min-w-0">
                <Layers size={16} className="text-accent shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h3 className="font-semibold">{modulo.titulo}</h3>
                  <p className="text-xs text-muted mt-0.5">
                    {modulo.atividades_total}{" "}
                    {modulo.atividades_total === 1 ? "atividade" : "atividades"} no
                    módulo · {atividadesEntregando} com entrega
                  </p>
                </div>
              </div>
            </div>

            {modulo.atividades.length === 0 ? (
              <p className="text-xs text-muted">
                Nenhuma atividade cadastrada neste módulo ainda.
              </p>
            ) : (
              <ul className="divide-y divide-surface-border border-t border-surface-border">
                {modulo.atividades.map((atividade) => (
                  <AtividadeRow key={atividade.atividade_id} atividade={atividade} />
                ))}
              </ul>
            )}
          </Card>
        );
      })}
    </div>
  );
}

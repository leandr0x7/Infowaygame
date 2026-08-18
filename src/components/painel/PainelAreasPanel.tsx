"use client";

import { useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { definirAreaBloqueada, type AreaAppChave } from "@/lib/data/areas-app";
import { useAreasApp } from "@/hooks/useAreasApp";

export function PainelAreasPanel() {
  const { areas, loading, reload } = useAreasApp();
  const [busy, setBusy] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function toggle(chave: string, bloqueado: boolean) {
    setErro(null);
    setBusy(chave);
    const supabase = createClient();
    try {
      await definirAreaBloqueada(
        supabase,
        chave as AreaAppChave,
        bloqueado
      );
      await reload();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível alterar.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card>
      <h3 className="text-sm font-bold uppercase tracking-wide text-muted">
        Áreas do app
      </h3>
      <p className="mt-1 text-xs text-muted">
        Liberar ou bloquear para todos os alunos. A mudança vale na hora, sem
        publicar código.
      </p>
      {erro ? <p className="mt-2 text-xs text-red-400">{erro}</p> : null}
      <div className="mt-3 space-y-2">
        {loading && areas.length === 0 ? (
          <p className="text-sm text-muted">Carregando áreas…</p>
        ) : (
          areas.map((a) => (
            <div
              key={a.chave}
              className="flex items-center gap-3 rounded-xl border border-surface-border bg-background/40 px-3 py-2.5"
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  a.bloqueado
                    ? "bg-red-500/15 text-red-300"
                    : "bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {a.bloqueado ? <Lock size={16} /> : <Unlock size={16} />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-sm">{a.titulo}</p>
                <p className="text-[11px] text-muted leading-snug">
                  {a.descricao}
                </p>
                <p
                  className={`mt-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    a.bloqueado ? "text-red-300" : "text-emerald-300"
                  }`}
                >
                  {a.bloqueado ? "Bloqueada" : "Liberada"}
                </p>
              </div>
              <Button
                size="sm"
                variant={a.bloqueado ? "primary" : "outline"}
                disabled={busy === a.chave}
                onClick={() => void toggle(a.chave, !a.bloqueado)}
              >
                {busy === a.chave
                  ? "…"
                  : a.bloqueado
                    ? "Desbloquear"
                    : "Bloquear"}
              </Button>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

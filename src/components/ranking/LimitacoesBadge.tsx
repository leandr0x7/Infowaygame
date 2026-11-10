"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { Ban, Gauge, Timer, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export type Limitacao = { tipo: "partidas" | "pontos"; titulo: string; descricao: string };

let cache: { at: number; map: Record<string, Limitacao[]> } | null = null;
let inflight: Promise<Record<string, Limitacao[]>> | null = null;

async function carregar(): Promise<Record<string, Limitacao[]>> {
  if (cache && Date.now() - cache.at < 60_000) return cache.map;
  inflight ??= (async () => {
    const { data } = await createClient().rpc("arena_limitacoes_ranking");
    const map: Record<string, Limitacao[]> = {};
    for (const r of (data as { profile_id: string; limitacoes: Limitacao[] }[]) ?? []) map[r.profile_id] = r.limitacoes;
    cache = { at: Date.now(), map };
    inflight = null;
    return map;
  })();
  return inflight;
}

/** profile_id → limitações ativas na Ranqueada (Desafiante 20/dia, pontuação reduzida...). */
export function useLimitacoesRanking() {
  const [map, setMap] = useState<Record<string, Limitacao[]>>(cache?.map ?? {});
  useEffect(() => {
    carregar().then(setMap).catch(() => {});
  }, []);
  return map;
}

/** Selinho vermelho no canto do avatar; ao tocar, mostra as limitações do jogador. */
export function LimitacoesBadge({ nome, limitacoes }: { nome: string; limitacoes: Limitacao[] }) {
  const [aberto, setAberto] = useState(false);

  function abrir(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setAberto(true);
  }

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        onClick={abrir}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            setAberto(true);
          }
        }}
        aria-label={`${nome} tem ${limitacoes.length} limitação(ões) — ver`}
        title="Jogador com limitações"
        className="absolute -bottom-1 -right-1 z-10 flex h-[18px] w-[18px] cursor-pointer items-center justify-center rounded-full bg-red-600 text-white ring-2 ring-background shadow-[0_0_6px_rgba(220,38,38,0.7)]"
      >
        <Ban size={11} strokeWidth={3} />
      </span>
      {aberto &&
        createPortal(
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
            onClick={(e) => {
              e.stopPropagation();
              setAberto(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-sm space-y-3 rounded-3xl border-2 border-red-500/50 bg-surface-elevated p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-red-400">
                    <Ban size={14} /> {limitacoes.length} limitaç{limitacoes.length === 1 ? "ão" : "ões"}
                  </p>
                  <p className="mt-0.5 font-bold">{nome}</p>
                </div>
                <button type="button" onClick={() => setAberto(false)} className="text-muted hover:text-foreground" aria-label="Fechar">
                  <X size={18} />
                </button>
              </div>
              <ul className="space-y-2">
                {limitacoes.map((l) => {
                  const Icone = l.tipo === "partidas" ? Timer : Gauge;
                  return (
                    <li key={l.tipo} className="flex gap-3 rounded-2xl bg-red-500/10 p-3">
                      <Icone size={20} className="mt-0.5 shrink-0 text-red-400" />
                      <div>
                        <p className="text-sm font-semibold">{l.titulo}</p>
                        <p className="text-xs text-muted">{l.descricao}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { animate, motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import type { PremioBau } from "@/lib/data/loja";
import { RARIDADE_INFO } from "@/components/loja/LojaPreview";
import type { LojaRaridade } from "@/types/database";
import { PremioIcone } from "@/components/loja/LojaIcones";

const ehEscudo = (p: PremioBau) => /escudo/i.test(p.rotulo);

const CARTA = 92; // largura de cada casa da roleta
const GAP = 8;

function Casa({ p, destaque }: { p: PremioBau; destaque?: boolean }) {
  const r = RARIDADE_INFO[(p.raridade as LojaRaridade) ?? "comum"];
  return (
    <div
      className={`flex h-28 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 px-1 text-center ${
        p.tipo === "item" || p.tipo === "boost" ? `${r.borda} ${r.fundo}` : "border-surface-border bg-surface-elevated"
      } ${destaque ? "ring-2 ring-amber-300" : ""}`}
      style={{ width: CARTA }}
    >
      <PremioIcone tipo={p.tipo} raridade={p.raridade} escudo={ehEscudo(p)} size={44} />
      <span className={`line-clamp-2 text-[10px] font-bold leading-tight ${p.tipo === "moedas" ? "text-yellow-300" : ""}`}>{p.rotulo}</span>
    </div>
  );
}

/** Roleta do baú: a fita corre e para no prêmio sorteado pelo servidor. */
export function BauRoleta({
  nomeBau,
  tira,
  indice,
  premio,
  onFechar,
}: {
  nomeBau: string;
  tira: PremioBau[];
  indice: number;
  premio: PremioBau;
  onFechar: () => void;
}) {
  const janela = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(0);
  const [fim, setFim] = useState(false);

  useEffect(() => {
    const larg = janela.current?.clientWidth ?? 320;
    const alvo = -(indice * (CARTA + GAP) - larg / 2 + CARTA / 2) + (Math.random() - 0.5) * (CARTA * 0.5);
    const ctl = animate(0, alvo, {
      duration: 5.2,
      ease: [0.12, 0.7, 0.1, 1],
      onUpdate: (v) => setX(v),
      onComplete: () => setFim(true),
    });
    return () => ctl.stop();
  }, [indice]);

  const r = RARIDADE_INFO[(premio.raridade as LojaRaridade) ?? "comum"];
  const ganhou = premio.tipo !== "nada";

  return createPortal(
    <div className="fixed inset-0 z-[96] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md space-y-4 rounded-3xl border border-surface-border bg-background p-5 text-center shadow-2xl">
        <h2 className="text-lg font-black">{nomeBau}</h2>

        <div ref={janela} className="relative overflow-hidden rounded-2xl bg-black/30 py-3">
          <div className="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-[3px] -translate-x-1/2 bg-amber-300 shadow-[0_0_12px_#fcd34d]" />
          <div className="flex" style={{ gap: GAP, transform: `translateX(${x}px)`, paddingLeft: 0 }}>
            {tira.map((p, i) => (
              <Casa key={i} p={p} destaque={fim && i === indice} />
            ))}
          </div>
        </div>

        {fim ? (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="space-y-2">
            <div className="flex justify-center">
              <PremioIcone tipo={premio.tipo} raridade={premio.raridade} escudo={ehEscudo(premio)} size={84} />
            </div>
            <p className={`text-xl font-black ${ganhou ? r.texto : "text-muted"}`}>{premio.rotulo}</p>
            {premio.tipo === "item" && <p className={`text-xs font-bold uppercase ${r.texto}`}>{r.rotulo} · já está na sua coleção, é só equipar!</p>}
            {premio.tipo === "moedas" && premio.devolveu && <p className="text-xs text-muted">As moedas do baú voltaram para você.</p>}
            {premio.tipo === "nada" && <p className="text-xs text-muted">Não foi dessa vez. Tente de novo!</p>}
            <Button fullWidth variant="duolingo" onClick={onFechar}>
              Fechar
            </Button>
          </motion.div>
        ) : (
          <p className="animate-pulse text-sm text-muted">Sorteando…</p>
        )}
      </div>
    </div>,
    document.body
  );
}

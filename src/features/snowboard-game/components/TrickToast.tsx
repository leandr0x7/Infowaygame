"use client";

import { useEffect, useState } from "react";
import { onTrick, type TrickEvent } from "../lib/fxBus";

const NOTA: Record<Exclude<TrickEvent["grade"], "live">, { texto: string; cor: string }> = {
  clean: { texto: "Pouso perfeito", cor: "text-emerald-200" },
  shaky: { texto: "Pouso tremido", cor: "text-amber-200" },
  slam: { texto: "", cor: "" },
};

/** Nome da manobra no topo: ao vivo no ar e, no pouso, com pontos e nota. */
export function TrickToast() {
  const [ev, setEv] = useState<{ t: TrickEvent; n: number } | null>(null);

  useEffect(() => {
    let n = 0;
    onTrick((t) => setEv({ t, n: ++n }));
    return () => onTrick(null);
  }, []);

  useEffect(() => {
    if (!ev) return;
    // Ao vivo some se o salto acabar sem nota; nota do pouso some rápido
    const id = window.setTimeout(() => setEv(null), ev.t.grade === "live" ? 4000 : 1700);
    return () => window.clearTimeout(id);
  }, [ev]);

  if (!ev) return null;
  const { t, n } = ev;
  const caiu = t.grade === "slam";
  const nota = t.grade === "live" ? null : NOTA[t.grade];

  return (
    <div
      key={n}
      className="pointer-events-none absolute inset-x-0 top-[18%] z-30 flex flex-col items-center animate-[manobra_0.35s_cubic-bezier(.2,1.4,.4,1)]"
    >
      <p
        className={`font-game text-center text-3xl leading-none tracking-wide drop-shadow-[0_2px_6px_rgba(15,23,42,0.45)] md:text-4xl ${
          caiu ? "text-rose-100" : "text-white"
        }`}
      >
        {t.name}
      </p>
      {t.points > 0 && (
        <p className="font-game mt-1 text-xl leading-none text-amber-200 drop-shadow-[0_2px_4px_rgba(15,23,42,0.5)]">
          +{t.points}
        </p>
      )}
      {nota?.texto && (
        <p className={`mt-1 text-[11px] font-bold uppercase tracking-[0.2em] drop-shadow ${nota.cor}`}>
          {nota.texto}
        </p>
      )}
      <style>{"@keyframes manobra{from{opacity:0;transform:scale(.6) translateY(8px)}to{opacity:1;transform:none}}"}</style>
    </div>
  );
}

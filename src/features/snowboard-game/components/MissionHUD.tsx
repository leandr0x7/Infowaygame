"use client";

import { useEffect, useRef } from "react";
import { CATEGORIA_EXPLICA, CATEGORIA_LABEL, ITEM_BY_ID } from "../lib/knowledge";
import { PERGUNTA_TEXTO, missaoTexto } from "../lib/missions";
import { useMissionState } from "../useMissionState";
import { useSnowboardState } from "../useSnowboardState";

/** Que manobra o próximo item pede. */
const RUMO_DICA: Record<string, string> = {
  ar: "salte para pegar",
  trilho: "faça grind no trilho",
  pipe: "suba a parede do halfpipe",
  chao: "fora da pista",
};

/**
 * Missão no topo da tela: fase atual, objetivo e progresso; banner a cada
 * fase nova; toast com a dica do que o aluno acabou de pegar.
 */
export function MissionHUD() {
  const fases = useMissionState((s) => s.fases);
  const faseIdx = useMissionState((s) => s.faseIdx);
  const progresso = useMissionState((s) => s.progresso);
  const concluida = useMissionState((s) => s.faseConcluida);
  const pergunta = useMissionState((s) => s.pergunta);
  const bannerSeq = useMissionState((s) => s.bannerSeq);
  const feedback = useMissionState((s) => s.feedback);
  const rumo = useMissionState((s) => s.rumo);
  const scroll = useSnowboardState((s) => s.worldScroll);
  const banner = useRef<HTMLDivElement>(null);
  const toast = useRef<HTMLDivElement>(null);

  const fase = fases[faseIdx];

  useEffect(() => {
    if (!fase || !banner.current) return;
    banner.current.getAnimations().forEach((a) => a.cancel());
    banner.current.animate(
      [
        { opacity: 0, transform: "translate(-50%, -50%) scale(0.7)" },
        { opacity: 1, transform: "translate(-50%, -50%) scale(1.06)", offset: 0.12 },
        { opacity: 1, transform: "translate(-50%, -50%) scale(1)", offset: 0.2 },
        { opacity: 1, transform: "translate(-50%, -50%) scale(1)", offset: 0.85 },
        { opacity: 0, transform: "translate(-50%, -60%) scale(0.96)" },
      ],
      { duration: 3200, easing: "ease-out", fill: "forwards" }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só no banner novo
  }, [bannerSeq]);

  useEffect(() => {
    if (!feedback || !toast.current) return;
    toast.current.getAnimations().forEach((a) => a.cancel());
    toast.current.animate(
      [
        { opacity: 0, transform: "translate(-50%, 8px)" },
        { opacity: 1, transform: "translate(-50%, 0)", offset: 0.08 },
        { opacity: 1, transform: "translate(-50%, 0)", offset: 0.85 },
        { opacity: 0, transform: "translate(-50%, 0)" },
      ],
      { duration: 3400, fill: "forwards" }
    );
  }, [feedback]);

  if (!fase) return null;
  const item = feedback ? ITEM_BY_ID[feedback.itemId] : null;
  const alvo = fase.tipo === "coleta" ? fase.alvo : pergunta?.alvo;

  return (
    <>
      {/* Cartão da missão */}
      <div className="absolute left-1/2 top-[max(0.6rem,env(safe-area-inset-top))] w-[min(22rem,62vw)] -translate-x-1/2 rounded-2xl border border-white/25 bg-slate-950/55 px-3 py-1.5 text-center shadow-lg backdrop-blur-md">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-sky-200/80">
          Fase {faseIdx + 1}/{fases.length}
        </p>
        {fase.tipo === "coleta" ? (
          <>
            <p className="text-[13px] font-black leading-tight text-white">{missaoTexto(fase)}</p>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${concluida ? "bg-emerald-400" : "bg-cyan-300"}`}
                  style={{ width: `${Math.min(100, (progresso / fase.meta) * 100)}%` }}
                />
              </div>
              <span className="text-[10px] font-black tabular-nums text-white/85">
                {concluida ? "✔" : `${Math.min(progresso, fase.meta)}/${fase.meta}`}
              </span>
            </div>
            {rumo && (
              <p className="mt-0.5 text-[10px] font-bold text-amber-200">
                {rumo.lado < 0 ? "◀ " : rumo.lado > 0 ? "" : "▲ "}
                item a {rumo.dist} m · {RUMO_DICA[rumo.tipo] ?? "explore"}
                {rumo.lado > 0 ? " ▶" : ""}
              </p>
            )}
          </>
        ) : pergunta ? (
          <>
            <p className="text-[13px] font-black leading-tight text-white">{PERGUNTA_TEXTO[pergunta.alvo]}</p>
            <p className="text-[10px] font-bold tabular-nums text-cyan-200">
              portão em {Math.max(0, Math.round(pergunta.scroll - scroll))} m
            </p>
          </>
        ) : (
          <p className="text-[13px] font-black leading-tight text-white">Portões: escolha o certo</p>
        )}
      </div>

      {/* Banner de fase nova */}
      <div
        ref={banner}
        className="pointer-events-none absolute left-1/2 top-[38%] w-[min(26rem,86vw)] rounded-3xl border-2 border-white/40 bg-gradient-to-b from-sky-500/90 to-indigo-700/90 px-5 py-3 text-center opacity-0 shadow-2xl"
      >
        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-sky-100">
          Fase {faseIdx + 1}
        </p>
        <p className="text-xl font-black leading-tight text-white drop-shadow">
          {fase.tipo === "coleta" ? missaoTexto(fase) : "Portões-resposta!"}
        </p>
        <p className="mt-1 text-xs font-semibold text-sky-50/90">
          {fase.tipo === "coleta"
            ? `${CATEGORIA_LABEL[fase.alvo]}: ${CATEGORIA_EXPLICA[fase.alvo]}`
            : "Leia a pergunta e passe pelo portão com a resposta certa."}
        </p>
        {alvo && fase.tipo === "coleta" && (
          <p className="mt-1 text-[10px] font-bold uppercase text-amber-200">Fuja das armadilhas!</p>
        )}
      </div>

      {/* Dica do último item */}
      <div
        ref={toast}
        className={`pointer-events-none absolute bottom-[5.6rem] left-1/2 w-[min(24rem,80vw)] rounded-2xl border px-3 py-1.5 text-center opacity-0 shadow-lg backdrop-blur-md ${
          feedback?.ok ? "border-emerald-300/60 bg-emerald-600/80" : "border-rose-300/60 bg-rose-600/80"
        }`}
      >
        {item && (
          <p className="text-[11px] font-bold leading-snug text-white">
            <span className="font-black">{feedback?.ok ? "✔ " : "✖ "}</span>
            {item.dica}
          </p>
        )}
      </div>
    </>
  );
}

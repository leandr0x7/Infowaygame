"use client";

import { MAX_SPEED, RIDE_SPAWN_SCROLL, CHEGADA_SCROLL } from "../constants";
import { aplicarCombo } from "../lib/missions";
import { speedToKmh, useSnowboardState } from "../useSnowboardState";

const CARD =
  "relative flex min-w-0 flex-col justify-center rounded-xl border border-white/15 bg-gradient-to-b from-slate-800/75 to-slate-950/80 px-2.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md";
const LABEL = "text-[8px] font-bold uppercase tracking-[0.18em] text-sky-100/60";

function clock(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
}

/**
 * Barra de vidro inferior (ref.): Pontos · Sequência · Velocidade · Tempo/Portões.
 * Neve acumulada na borda de cima; linha de progresso da descida.
 */
export function RideHUD() {
  const score = useSnowboardState((s) => s.score);
  const good = useSnowboardState((s) => s.itemsCollected);
  const bad = useSnowboardState((s) => s.wrongPicks);
  const sequencia = useSnowboardState((s) => s.sequencia);
  const speed = useSnowboardState((s) => s.speed);
  const elapsed = useSnowboardState((s) => s.elapsedSec);
  const passed = useSnowboardState((s) => s.gatesPassed);
  const missed = useSnowboardState((s) => s.gatesMissed);
  const total = useSnowboardState((s) => s.gatesTotal);
  const scroll = useSnowboardState((s) => s.worldScroll);

  const kmh = speedToKmh(speed);
  const fast = Math.abs(speed) > MAX_SPEED * 0.55;
  const mult = aplicarCombo(100, sequencia) / 100;
  const progress = Math.min(
    1,
    Math.max(0, (scroll - RIDE_SPAWN_SCROLL) / (CHEGADA_SCROLL - RIDE_SPAWN_SCROLL))
  );

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-center px-[5.5rem]">
      {sequencia > 2 && (
        <p className="mb-1 rounded-full bg-sky-950/40 px-3 py-0.5 text-[11px] font-black tracking-wide text-white drop-shadow">
          {sequencia} acertos seguidos <span className="text-amber-300">×{mult.toFixed(1)}</span>
        </p>
      )}
      <div className="relative grid w-full max-w-[34rem] grid-cols-[1fr_1.5fr_1fr_1.3fr] gap-1.5">
        {/* Neve acumulada na borda */}
        <div className="absolute -top-1 left-2 right-2 h-2 rounded-full bg-white/85 blur-[1px]" />
        <div className="absolute -top-[3px] left-3 h-[3px] rounded-full bg-cyan-300" style={{ width: `calc(${progress * 100}% - 1.5rem)` }} />

        <div className={CARD}>
          <p className={LABEL}>❄ Pontos</p>
          <p className="text-lg font-black leading-none tabular-nums text-white">{score}</p>
          <p className="mt-0.5 text-[9px] font-bold leading-none">
            <span className="text-emerald-300">✔{good}</span>{" "}
            <span className="text-rose-300">✖{bad}</span>
          </p>
        </div>

        <div className={CARD}>
          <div className="flex items-baseline justify-between">
            <p className={LABEL}>Sequência</p>
            <p className="text-xs font-black tabular-nums text-amber-300">×{mult.toFixed(1)}</p>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-200 transition-[width] duration-200"
              style={{ width: `${Math.min(100, sequencia * 10)}%` }}
            />
          </div>
        </div>

        <div className={CARD}>
          <p className={LABEL}>Velocidade</p>
          <p className={`text-lg font-black leading-none tabular-nums ${fast ? "text-amber-300" : "text-white"}`}>
            {kmh}
            <span className="ml-0.5 text-[9px] font-bold text-white/60">km/h</span>
          </p>
        </div>

        <div className={CARD}>
          <p className={LABEL}>Tempo</p>
          <p className="text-sm font-black leading-none tabular-nums text-white">{clock(elapsed)}</p>
          <p className="mt-0.5 text-[9px] font-bold leading-none text-white/75">
            ▲ {passed}/{total} portões{missed > 0 && <span className="text-rose-300"> ✖{missed}</span>}
          </p>
        </div>
      </div>
    </div>
  );
}

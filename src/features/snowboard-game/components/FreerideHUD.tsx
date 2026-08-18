"use client";

import { Gauge, Snowflake, Timer } from "lucide-react";
import {
  comboMultiplier,
  flowMultiplier,
  formatRaceClock,
  raceClockSec,
  speedToKmh,
  useSnowboardState,
} from "../useSnowboardState";
import { isOnPiste } from "../lib/heightmap";

const ZOOM_BTN =
  "pointer-events-auto flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-slate-950/50 text-sm font-bold text-white/90 backdrop-blur-md active:scale-95 select-none touch-none";

const PANEL =
  "flex min-w-0 flex-1 flex-col justify-center rounded-xl bg-black/25 px-2.5 py-1.5";

function FlowMeter({ flow, mult }: { flow: number; mult: number }) {
  const pct = Math.max(0, Math.min(1, flow)) * 100;
  const hot = flow > 0.72;

  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <div className="min-w-0 flex-1">
        <p className="text-[8px] font-semibold uppercase tracking-[0.14em] text-white/55">
          Fluxo
        </p>
        <div className="relative mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full transition-[width] duration-200 ease-out ${
              hot
                ? "bg-gradient-to-r from-orange-400 via-cyan-300 to-sky-400"
                : "bg-gradient-to-r from-sky-500 to-cyan-300"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <span
        className={`shrink-0 text-sm font-semibold tabular-nums ${
          hot ? "text-cyan-200" : "text-white/85"
        }`}
      >
        x{mult.toFixed(1)}
      </span>
    </div>
  );
}

export function FreerideHUD() {
  const status = useSnowboardState((s) => s.status);
  const score = useSnowboardState((s) => s.score);
  const scorePopup = useSnowboardState((s) => s.scorePopup);
  const flow = useSnowboardState((s) => s.flow);
  const combo = useSnowboardState((s) => s.combo);
  const comboHeat = useSnowboardState((s) => s.comboHeat);
  const speed = useSnowboardState((s) => s.speed);
  const timeLeft = useSnowboardState((s) => s.timeLeft);
  const elapsedSec = useSnowboardState((s) => s.elapsedSec);
  const racePenaltySec = useSnowboardState((s) => s.racePenaltySec);
  const gatesPassed = useSnowboardState((s) => s.gatesPassed);
  const gatesMissed = useSnowboardState((s) => s.gatesMissed);
  const gatesTotal = useSnowboardState((s) => s.gatesTotal);
  const gameMode = useSnowboardState((s) => s.gameMode);
  const lineId = useSnowboardState((s) => s.lineId);
  const grinding = useSnowboardState((s) => s.grinding);
  const playerX = useSnowboardState((s) => s.playerX);
  const worldScroll = useSnowboardState((s) => s.worldScroll);
  const nudgeCameraZoom = useSnowboardState((s) => s.nudgeCameraZoom);

  if (status !== "PLAYING") return null;

  const flowMult = flowMultiplier(flow);
  const comboMult = comboMultiplier(combo);
  const kmh = speedToKmh(speed);
  const isRace = gameMode === "race";
  const clock = formatRaceClock(raceClockSec(elapsedSec, racePenaltySec));
  const lineLabel =
    lineId === "esquerda" ? "Esq" : lineId === "direita" ? "Dir" : "Vale";
  const offPiste = !isOnPiste(playerX, worldScroll);

  return (
    <>
      {offPiste && (
        <div className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2">
          <p className="rounded-full border border-white/20 bg-slate-950/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
            Fora do corredor
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute top-3 right-3 z-20 flex flex-col items-end gap-1 md:top-4 md:right-5">
        <div className="flex gap-1">
          <button
            type="button"
            data-maneuver
            aria-label="Câmera mais perto"
            className={ZOOM_BTN}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              nudgeCameraZoom(-0.15);
            }}
          >
            +
          </button>
          <button
            type="button"
            data-maneuver
            aria-label="Câmera mais longe"
            className={ZOOM_BTN}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              nudgeCameraZoom(0.15);
            }}
          >
            −
          </button>
        </div>
        <p className="rounded-md bg-white/40 px-1.5 text-[8px] font-semibold uppercase tracking-wide text-slate-700">
          {isRace ? "race" : "freeride"} · {lineLabel}
        </p>
      </div>

      {grinding && (
        <div className="pointer-events-none absolute top-[4.4rem] left-1/2 z-20 -translate-x-1/2">
          <p className="text-xl font-black tracking-wide text-amber-300">
            GRIND!
          </p>
        </div>
      )}

      {combo > 0 && !grinding && (
        <div className="pointer-events-none absolute top-[4.6rem] left-1/2 z-20 -translate-x-1/2">
          <p className="text-center text-sm font-semibold text-white/90">
            combo ×{combo}
          </p>
          <div className="mx-auto mt-1 h-0.5 w-24 overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-cyan-300 transition-[width] duration-100"
              style={{ width: `${Math.max(0, Math.min(1, comboHeat)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {scorePopup > 0 && (
        <div className="pointer-events-none absolute bottom-[5.6rem] left-1/2 z-20 -translate-x-1/2">
          <p className="text-[11px] font-semibold text-white/80">
            combo fechado +{scorePopup}
          </p>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-[max(0.55rem,env(safe-area-inset-bottom))] left-1/2 z-20 w-[min(100%-0.7rem,40rem)] -translate-x-1/2">
        <div className="flex items-stretch gap-1 rounded-2xl border border-white/20 bg-slate-950/40 p-1 backdrop-blur-md">
          <div className={PANEL}>
            <p className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-white/55">
              <Snowflake size={10} /> Pontos
            </p>
            <p className="mt-0.5 text-lg font-semibold leading-none tabular-nums text-white transition-all duration-150">
              {score}
            </p>
          </div>
          <div className={`${PANEL} max-w-[11rem] sm:max-w-[14rem]`}>
            <FlowMeter flow={flow} mult={flowMult} />
          </div>
          <div className={PANEL}>
            <p className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-white/55">
              <Gauge size={10} /> Velocidade
            </p>
            <p className="mt-0.5 text-lg font-semibold leading-none tabular-nums text-white">
              {kmh}
              <span className="ml-0.5 text-[9px] font-medium text-white/50">
                km/h
              </span>
            </p>
          </div>
          <div className={`${PANEL} text-right`}>
            <p className="flex items-center justify-end gap-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-white/55">
              <Timer size={10} />
              {isRace ? clock : `${timeLeft}s`}
            </p>
            <p className="mt-0.5 text-[10px] font-medium tabular-nums text-white/80">
              {gatesPassed}/{gatesTotal}
              {gatesMissed > 0 ? (
                <span className="text-red-300"> · {gatesMissed} perdidos</span>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

"use client";

import {
  comboMultiplier,
  flowMultiplier,
  formatRaceClock,
  raceClockSec,
  speedToKmh,
  totalScoreMultiplier,
  useSnowboardState,
} from "../useSnowboardState";

const ZOOM_BTN =
  "pointer-events-auto flex h-9 w-9 items-center justify-center rounded-xl border border-slate-500/50 bg-slate-900/80 text-base font-black text-white shadow backdrop-blur active:scale-95 select-none touch-none";

function FlowMeter({ flow }: { flow: number }) {
  const pct = Math.max(0, Math.min(1, flow)) * 100;
  const hot = flow > 0.72;
  const cold = flow < 0.25;

  return (
    <div className="w-full max-w-[11rem]">
      <div className="mb-0.5 flex items-center justify-between gap-2">
        <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
          fluxo
        </span>
        <span
          className={`text-[10px] font-black tabular-nums ${
            hot ? "text-cyan-300" : cold ? "text-slate-500" : "text-sky-300"
          }`}
        >
          {Math.round(pct)}%
        </span>
      </div>
      <div className="relative h-2.5 overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-slate-600/50">
        <div
          className={`h-full rounded-full transition-[width] duration-150 ease-out ${
            hot
              ? "bg-gradient-to-r from-cyan-400 via-sky-300 to-emerald-300 shadow-[0_0_12px_rgba(34,211,238,0.55)]"
              : cold
                ? "bg-gradient-to-r from-slate-500 to-slate-400"
                : "bg-gradient-to-r from-sky-600 to-cyan-400"
          }`}
          style={{ width: `${pct}%` }}
        />
        {hot && (
          <div className="pointer-events-none absolute inset-0 animate-pulse bg-white/10" />
        )}
      </div>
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
  const snowType = useSnowboardState((s) => s.snowType);
  const grinding = useSnowboardState((s) => s.grinding);
  const inHalfpipe = useSnowboardState((s) => s.inHalfpipe);
  const cameraZoom = useSnowboardState((s) => s.cameraZoom);
  const nudgeCameraZoom = useSnowboardState((s) => s.nudgeCameraZoom);

  if (status !== "PLAYING") return null;

  const flowMult = flowMultiplier(flow);
  const comboMult = comboMultiplier(combo);
  const totalMult = totalScoreMultiplier(flow, combo);
  const kmh = speedToKmh(speed);
  const isRace = gameMode === "race";
  const clock = formatRaceClock(raceClockSec(elapsedSec, racePenaltySec));
  const lineLabel =
    lineId === "esquerda" ? "Esq" : lineId === "direita" ? "Dir" : "Vale";
  const snowLabel =
    snowType === "powder"
      ? "Powder"
      : snowType === "ice"
        ? "Ice"
        : snowType === "slush"
          ? "Slush"
          : "Packed";

  return (
    <>
      <div className="pointer-events-none absolute top-3 left-3 right-3 z-20 flex items-start justify-between gap-2 md:top-4 md:left-5 md:right-5">
        <div className="rounded-xl bg-slate-900/70 backdrop-blur px-3 py-1.5 border border-slate-600/40 min-w-[7.5rem]">
          <p className="text-lg font-black text-white leading-none">
            {score}
            {scorePopup > 0 && (
              <span className="ml-1.5 text-xs font-bold text-emerald-400">
                +{scorePopup}
              </span>
            )}
          </p>
          <p className="text-[10px] text-slate-400 mt-0.5">
            ×{totalMult.toFixed(1)} · {kmh} km/h
          </p>
          <div className="mt-1.5">
            <FlowMeter flow={flow} />
          </div>
          <p
            className={`mt-1 text-[9px] font-bold uppercase tracking-wide ${
              snowType === "ice"
                ? "text-sky-300"
                : snowType === "powder"
                  ? "text-white"
                  : snowType === "slush"
                    ? "text-slate-400"
                    : "text-cyan-200/80"
            }`}
          >
            {snowLabel}
            {inHalfpipe ? " · pipe" : ""}
          </p>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="flex gap-1.5">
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
          <p className="text-[9px] uppercase tracking-wide text-slate-600 bg-white/50 px-1.5 rounded">
            {isRace ? "race" : "freeride"} · {lineLabel}
          </p>
        </div>

        <div className="rounded-xl bg-slate-900/70 backdrop-blur px-3 py-1.5 border border-slate-600/40 text-right min-w-[6.5rem]">
          {isRace ? (
            <>
              <p className="text-lg font-black leading-none text-amber-300 tabular-nums">
                {clock}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {gatesPassed}/{gatesTotal} gates
                {gatesMissed > 0 ? ` · ${gatesMissed} miss` : ""}
              </p>
            </>
          ) : (
            <>
              <p
                className={`text-lg font-black leading-none ${
                  timeLeft <= 10 ? "text-red-400" : "text-white"
                }`}
              >
                {timeLeft}s
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5">
                {gatesPassed}/{gatesTotal} gates
              </p>
            </>
          )}
          <p className="text-[9px] text-slate-500 mt-1">
            fluxo ×{flowMult.toFixed(1)}
          </p>
        </div>
      </div>

      {grinding && (
        <div className="pointer-events-none absolute top-[4.2rem] left-1/2 z-20 -translate-x-1/2">
          <p className="text-xl font-black text-amber-300 drop-shadow-md tracking-wide">
            GRIND!
          </p>
        </div>
      )}

      {combo > 0 && !grinding && (
        <div className="pointer-events-none absolute top-[4.8rem] left-1/2 z-20 -translate-x-1/2 md:top-[5.2rem]">
          <div className="flex flex-col items-center gap-1">
            <p
              className={`text-2xl font-black tracking-tight drop-shadow-md ${
                combo >= 6
                  ? "text-amber-300"
                  : combo >= 3
                    ? "text-cyan-300"
                    : "text-white"
              }`}
            >
              COMBO ×{combo}
            </p>
            <p className="text-[10px] font-bold text-slate-300/90">
              mult ×{comboMult.toFixed(1)}
            </p>
            <div className="h-1 w-28 overflow-hidden rounded-full bg-slate-800/80">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-300 transition-[width] duration-100"
                style={{ width: `${Math.max(0, Math.min(1, comboHeat)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

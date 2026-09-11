"use client";

import { useEffect, useState } from "react";
import {
  comboMultiplier,
  flowMultiplier,
  formatRaceClock,
  raceClockSec,
  speedToKmh,
  useSnowboardState,
} from "../useSnowboardState";
import { CHALLENGE_GOALS } from "../lib/freerideChallenge";
import {
  CHALLENGE_HUD,
  INGAME_GUI,
  MINIMAP_HUD,
  fontFromHeight01,
  hudPct,
} from "../lib/hudLayout";
import { LIFT_BOARD_MAX_SPEED, SANDBOX_OPEN } from "../constants";
import { isNearLiftStation, isOnPiste } from "../lib/heightmap";
import { HudResortMap } from "./ResortMap";

const ZOOM_BTN =
  "pointer-events-auto flex items-center justify-center rounded-md border border-white/25 bg-black/55 text-sm font-bold text-white/95 backdrop-blur-md active:scale-95 select-none touch-none";

function HudStat({
  label,
  value,
  txt,
  val,
  accent,
}: {
  label: string;
  value: string;
  txt: { x: number; y: number };
  val: { x: number; y: number };
  accent?: string;
}) {
  return (
    <>
      <p
        className="pointer-events-none absolute z-20 -translate-x-full text-right font-semibold uppercase tracking-[0.12em] text-white/70 max-sm:hidden"
        style={{
          left: hudPct(txt.x),
          top: hudPct(txt.y),
          fontSize: fontFromHeight01(CHALLENGE_HUD.textHeight),
        }}
      >
        {label}
      </p>
      <p
        className="pointer-events-none absolute z-20 -translate-x-full text-right font-bold tabular-nums leading-none max-sm:hidden"
        style={{
          left: hudPct(val.x),
          top: hudPct(val.y),
          fontSize: fontFromHeight01(CHALLENGE_HUD.valHeight),
          color: accent ?? CHALLENGE_HUD.colorNeutral,
          textShadow: "0 1px 8px rgba(0,0,0,0.55)",
        }}
      >
        {value}
      </p>
    </>
  );
}

/** Coluna compacta no mobile — evita labels empilhados um em cima do outro */
function HudStatsColumn({
  items,
}: {
  items: { label: string; value: string; accent?: string }[];
}) {
  return (
    <div
      className="pointer-events-none absolute z-20 flex flex-col items-end gap-1.5 rounded-lg border border-white/15 bg-black/45 px-2.5 py-2 backdrop-blur-md sm:hidden"
      style={{
        right: "0.55rem",
        top: "0.55rem",
        maxWidth: "42vw",
      }}
    >
      {items.map((it) => (
        <div key={it.label} className="flex w-full flex-col items-end leading-tight">
          <span
            className="font-semibold uppercase tracking-[0.14em] text-white/60"
            style={{ fontSize: "0.58rem" }}
          >
            {it.label}
          </span>
          <span
            className="font-bold tabular-nums"
            style={{
              fontSize: "0.95rem",
              color: it.accent ?? CHALLENGE_HUD.colorNeutral,
              textShadow: "0 1px 6px rgba(0,0,0,0.55)",
            }}
          >
            {it.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function FlowMeterGma({ flow, mult }: { flow: number; mult: number }) {
  const pct = Math.max(0, Math.min(1, flow)) * 100;
  const f = CHALLENGE_HUD.flowTexts;
  const hot = flow > 0.72;

  return (
    <div
      className="pointer-events-none absolute z-20"
      style={{
        left: hudPct(MINIMAP_HUD.left),
        // Abaixo do botão Mapa (minimapa oculto)
        top: "calc(0.55rem + 2.6rem)",
        width: `min(36vw, 9.5rem)`,
      }}
    >
      <div
        className="rounded-md border border-white/15 bg-black/45 px-2 backdrop-blur-md"
        style={{
          paddingTop: "0.35rem",
          paddingBottom: `calc(0.35rem * ${f.bkgRectScale.y})`,
        }}
      >
        <p
          className="font-semibold uppercase tracking-[0.14em] text-white/60"
          style={{ fontSize: fontFromHeight01(CHALLENGE_HUD.textHeight * f.textHeightMul) }}
        >
          Fluxo
        </p>
        <div className="relative mt-1 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className={`h-full rounded-full transition-[width] duration-200 ${
              hot
                ? "bg-gradient-to-r from-orange-400 via-cyan-300 to-sky-400"
                : "bg-gradient-to-r from-sky-500 to-cyan-300"
            }`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p
          className={`mt-1 font-bold tabular-nums ${hot ? "text-cyan-200" : "text-white/90"}`}
          style={{ fontSize: fontFromHeight01(CHALLENGE_HUD.valHeight * 0.85) }}
        >
          x{mult.toFixed(1)}
        </p>
      </div>
    </div>
  );
}

function TrickPopup({ label }: { label: string }) {
  const [pos, setPos] = useState<{ x: number; y: number }>(
    CHALLENGE_HUD.trickText.start
  );
  useEffect(() => {
    setPos(CHALLENGE_HUD.trickText.start);
    const t = window.setTimeout(() => setPos(CHALLENGE_HUD.trickText.stop), 30);
    return () => window.clearTimeout(t);
  }, [label]);

  const positive =
    label.startsWith("Perfect") ||
    label.startsWith("Clean") ||
    label.startsWith("Good");
  const negative = label.startsWith("Bail") || label.startsWith("Slam");

  return (
    <p
      className="pointer-events-none absolute z-30 max-w-[40vw] -translate-x-1/2 text-center font-black tracking-wide transition-all ease-out"
      style={{
        left: hudPct(pos.x),
        top: hudPct(pos.y),
        fontSize: fontFromHeight01(CHALLENGE_HUD.trickText.largeHeight),
        color: negative
          ? CHALLENGE_HUD.colorNegative
          : positive
            ? CHALLENGE_HUD.colorPositive
            : CHALLENGE_HUD.colorCompleted,
        textShadow: "0 2px 12px rgba(0,0,0,0.65)",
        transitionDuration: `${CHALLENGE_HUD.trickText.interpSec * 1000}ms`,
      }}
    >
      {label}
    </p>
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
  const trickLabel = useSnowboardState((s) => s.trickLabel);
  const hazardBanner = useSnowboardState((s) => s.hazardBanner);
  const nudgeCameraZoom = useSnowboardState((s) => s.nudgeCameraZoom);
  const returnToLobby = useSnowboardState((s) => s.returnToLobby);
  const beginLift = useSnowboardState((s) => s.beginLift);

  if (status !== "PLAYING" && status !== "LIFTING") return null;

  const flowMult = flowMultiplier(flow);
  const comboMult = comboMultiplier(combo);
  const kmh = speedToKmh(speed);
  const isRace = gameMode === "race";
  const clock = formatRaceClock(raceClockSec(elapsedSec, racePenaltySec));
  const lineLabel =
    lineId === "esquerda" ? "Esq" : lineId === "direita" ? "Dir" : "Vale";
  const offPiste = !isOnPiste(playerX, worldScroll);
  const canBoardLift =
    status === "PLAYING" &&
    isNearLiftStation(playerX, worldScroll) &&
    speed < LIFT_BOARD_MAX_SPEED;

  const freeride = CHALLENGE_HUD.freerideSlots;
  const gTarget = CHALLENGE_HUD.grp[freeride.target]!;
  const gTime = CHALLENGE_HUD.grp[freeride.timeLeft]!;
  const gCurrent = CHALLENGE_HUD.grp[freeride.current]!;
  const gVel = CHALLENGE_HUD.grp[3]!;

  const timeDisplay = SANDBOX_OPEN
    ? "∞"
    : isRace
      ? clock
      : `${timeLeft}s`;

  const scoreAccent =
    score >= CHALLENGE_GOALS.scoreTarget
      ? CHALLENGE_HUD.colorCompleted
      : CHALLENGE_HUD.colorPositive;
  const velAccent =
    speed >= CHALLENGE_GOALS.speedMin && speed <= CHALLENGE_GOALS.speedMax
      ? CHALLENGE_HUD.colorPositive
      : CHALLENGE_HUD.colorNeutral;

  const qm = INGAME_GUI.hotkeyTip;
  const btnH = `calc(${hudPct(INGAME_GUI.hudPady)} + 0.35rem)`;

  return (
    <>
      <HudResortMap worldScroll={worldScroll} lifting={status === "LIFTING"} />

      <FlowMeterGma flow={flow} mult={flowMult * (combo > 0 ? comboMult : 1)} />

      {/* Desktop: slots GMA */}
      <HudStat
        label="Meta"
        value={`${CHALLENGE_GOALS.scoreTarget}`}
        txt={gTarget.txt}
        val={gTarget.val}
        accent={CHALLENGE_HUD.colorNeutral}
      />
      <HudStat
        label={isRace ? "Tempo" : "Relógio"}
        value={timeDisplay}
        txt={gTime.txt}
        val={gTime.val}
      />
      <HudStat
        label="Pontos"
        value={`${score}`}
        txt={gCurrent.txt}
        val={gCurrent.val}
        accent={scoreAccent}
      />
      <HudStat
        label="km/h"
        value={`${kmh}`}
        txt={gVel.txt}
        val={gVel.val}
        accent={velAccent}
      />

      {/* Mobile: coluna organizada (sem overlap) */}
      <HudStatsColumn
        items={[
          { label: "Meta", value: `${CHALLENGE_GOALS.scoreTarget}` },
          { label: isRace ? "Tempo" : "Relógio", value: timeDisplay },
          { label: "Pontos", value: `${score}`, accent: scoreAccent },
          { label: "km/h", value: `${kmh}`, accent: velAccent },
        ]}
      />

      {/* Quick menu — abaixo das stats no mobile */}
      <div
        className="pointer-events-none absolute z-20 flex flex-col items-end gap-[0.35rem] max-sm:top-auto max-sm:bottom-[7.5rem]"
        style={{
          right: "0.55rem",
          top: hudPct(qm.y + 0.22),
        }}
      >
        <div
          className="flex flex-col gap-[0.35rem]"
          style={{ gap: hudPct(INGAME_GUI.quickmenuSpacing.y) }}
        >
          <button
            type="button"
            data-maneuver
            aria-label="Câmera mais perto"
            className={ZOOM_BTN}
            style={{ width: btnH, height: btnH, fontSize: fontFromHeight01(INGAME_GUI.hotkeyFontSz) }}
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
            style={{ width: btnH, height: btnH, fontSize: fontFromHeight01(INGAME_GUI.hotkeyFontSz) }}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              nudgeCameraZoom(0.15);
            }}
          >
            −
          </button>
          {SANDBOX_OPEN && (
            <button
              type="button"
              data-maneuver
              className={`${ZOOM_BTN} px-2`}
              style={{
                height: btnH,
                fontSize: fontFromHeight01(INGAME_GUI.hotkeyFontSz * 0.9),
                color: INGAME_GUI.hudColor,
              }}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                returnToLobby();
              }}
            >
              Sair
            </button>
          )}
        </div>
        <p
          className="rounded bg-black/40 px-1.5 py-0.5 font-semibold uppercase tracking-wide text-white/75"
          style={{ fontSize: fontFromHeight01(INGAME_GUI.hudFontSz * 0.85) }}
        >
          {status === "LIFTING"
            ? "lift"
            : isRace
              ? "race"
              : SANDBOX_OPEN
                ? "sandbox"
                : "freeride"}{" "}
          · {lineLabel}
        </p>
        {!SANDBOX_OPEN && (
          <p
            className="text-right tabular-nums text-white/65"
            style={{ fontSize: fontFromHeight01(INGAME_GUI.hudFontSz) }}
          >
            {gatesPassed}/{gatesTotal}
            {gatesMissed > 0 ? ` · −${gatesMissed}` : ""}
          </p>
        )}
      </div>

      {offPiste && (
        <div className="pointer-events-none absolute top-[12%] left-1/2 z-20 -translate-x-1/2">
          <p className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur-md">
            Fora do corredor
          </p>
        </div>
      )}

      {canBoardLift && (
        <div
          className="pointer-events-auto absolute z-30 w-[min(100%-1.5rem,20rem)] -translate-x-1/2"
          style={{
            left: hudPct(INGAME_GUI.ingameButton.pos.x),
            top: hudPct(INGAME_GUI.ingameButton.pos.y - 0.06),
          }}
        >
          <button
            type="button"
            data-maneuver
            className="w-full rounded-2xl border border-white/30 px-4 py-3 font-black uppercase tracking-wide shadow-lg active:scale-[0.98]"
            style={{
              fontSize: fontFromHeight01(INGAME_GUI.ingameButton.fontSz),
              color: "#0f172a",
              background: INGAME_GUI.ingameButton.color,
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              beginLift();
            }}
          >
            Pegar teleférico
          </button>
        </div>
      )}

      {status === "LIFTING" && (
        <div className="pointer-events-none absolute top-[18%] left-1/2 z-20 -translate-x-1/2 rounded-xl bg-black/45 px-4 py-2 text-center backdrop-blur-md">
          <p className="text-sm font-black uppercase tracking-wide text-cyan-200">
            Teleférico
          </p>
          <p className="text-[11px] text-white/80">Subindo até a largada…</p>
        </div>
      )}

      {hazardBanner && status === "PLAYING" && (
        <div className="pointer-events-none absolute top-[14%] left-1/2 z-30 -translate-x-1/2 rounded-xl border border-sky-200/40 bg-slate-950/70 px-4 py-2 text-center shadow-lg backdrop-blur-md">
          <p className="text-sm font-black uppercase tracking-[0.14em] text-sky-100">
            {hazardBanner}
          </p>
        </div>
      )}

      {grinding && (
        <p
          className="pointer-events-none absolute z-30 -translate-x-1/2 font-black tracking-wide"
          style={{
            left: hudPct(CHALLENGE_HUD.trickText.start.x),
            top: hudPct(CHALLENGE_HUD.trickText.start.y),
            fontSize: fontFromHeight01(CHALLENGE_HUD.trickText.largeHeight),
            color: CHALLENGE_HUD.colorCompleted,
          }}
        >
          GRIND!
        </p>
      )}

      {trickLabel && !grinding && <TrickPopup label={trickLabel} />}

      {combo > 0 && !grinding && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2"
          style={{
            left: hudPct(CHALLENGE_HUD.distanceTexts.x),
            top: hudPct(CHALLENGE_HUD.distanceTexts.y),
          }}
        >
          <p
            className="text-center font-semibold text-white/90"
            style={{ fontSize: fontFromHeight01(CHALLENGE_HUD.trickText.smallHeight) }}
          >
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
        <p
          className="pointer-events-none absolute z-20 -translate-x-1/2 font-semibold"
          style={{
            left: hudPct(CHALLENGE_HUD.trickText.stop.x),
            top: hudPct(CHALLENGE_HUD.trickText.stop.y + 0.06),
            fontSize: fontFromHeight01(CHALLENGE_HUD.textHeight),
            color: CHALLENGE_HUD.colorPositive,
          }}
        >
          +{scorePopup}
        </p>
      )}
    </>
  );
}

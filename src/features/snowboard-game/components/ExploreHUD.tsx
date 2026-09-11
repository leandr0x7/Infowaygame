"use client";

import { canBoardResortLift } from "../config/liftStation";
import { nextWaypoint } from "../config/routeWaypoints";
import { useSnowboardState } from "../useSnowboardState";
import { HudResortMap } from "./ResortMap";

/**
 * HUD mínimo do modo explorar — Sair + marco + mapa + teleférico.
 */
export function ExploreHUD() {
  const status = useSnowboardState((s) => s.status);
  const worldScroll = useSnowboardState((s) => s.worldScroll);
  const playerX = useSnowboardState((s) => s.playerX);
  const speed = useSnowboardState((s) => s.speed);
  const returnToLobby = useSnowboardState((s) => s.returnToLobby);
  const beginLift = useSnowboardState((s) => s.beginLift);
  const playing = status === "PLAYING" || status === "LIFTING";

  if (!playing) return null;

  const next = nextWaypoint(worldScroll);
  const canBoard =
    status === "PLAYING" && canBoardResortLift(playerX, worldScroll, speed);

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      <HudResortMap
        worldScroll={worldScroll}
        lifting={status === "LIFTING"}
        buttonClassName="pointer-events-auto absolute left-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+2.75rem)] z-20 flex items-center gap-1.5 rounded-md border border-white/25 bg-black/55 px-2.5 py-1.5 text-[11px] text-white/95 backdrop-blur-md active:scale-95"
      />
      <button
        type="button"
        onClick={returnToLobby}
        className="pointer-events-auto absolute left-3 top-[max(0.75rem,env(safe-area-inset-top))] rounded-full border border-white/25 bg-black/55 px-4 py-2 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-md active:scale-95"
      >
        Sair
      </button>
      {next && status === "PLAYING" && (
        <p className="pointer-events-none absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] max-w-[14rem] rounded-full border border-white/20 bg-black/45 px-3 py-1.5 text-right text-[11px] font-semibold text-white/90 backdrop-blur-md">
          → {next.label}
        </p>
      )}
      {status === "LIFTING" && (
        <p className="pointer-events-none absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] rounded-full border border-cyan-300/40 bg-cyan-500/25 px-3 py-1.5 text-[11px] font-semibold text-cyan-50 backdrop-blur-md">
          Teleférico ↑
        </p>
      )}
      {canBoard && (
        <button
          type="button"
          onClick={beginLift}
          className="pointer-events-auto absolute bottom-20 left-1/2 z-30 -translate-x-1/2 rounded-full border border-cyan-200/50 bg-cyan-600/90 px-5 py-2.5 text-sm font-black uppercase tracking-wide text-white shadow-lg backdrop-blur-md active:scale-95"
        >
          Pegar teleférico
        </button>
      )}
      <p className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/70">
        {status === "LIFTING" ? "Subindo" : "Explorar"}
      </p>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  releaseManeuverFromUI,
  triggerManeuverFromUI,
} from "../maneuverBridge";
import { useSnowboardState } from "../useSnowboardState";
import { SANDBOX_OPEN } from "../constants";
import { FreerideHUD } from "./FreerideHUD";
import { LobbyScreen } from "./LobbyScreen";
import { ManeuverPad } from "./ManeuverPad";
import { RideGestures } from "./RideGestures";
import type { SnowboardLeaderboardEntry, SnowboardSubmitResult } from "@/types/database";

interface GameUIProps {
  ranking: SnowboardLeaderboardEntry[];
  rankingLoading: boolean;
  submitResult: SnowboardSubmitResult | null;
  submitLoading: boolean;
  submitError: string | null;
  onLoadRanking: (escopo: "global" | "turma") => void;
}

export function GameUI({
  ranking,
  rankingLoading,
  submitResult,
  submitLoading,
  submitError,
  onLoadRanking,
}: GameUIProps) {
  const status = useSnowboardState((s) => s.status);
  const trickLabel = useSnowboardState((s) => s.trickLabel);
  const [rankingScope, setRankingScope] = useState<"global" | "turma">("global");

  useEffect(() => {
    if (SANDBOX_OPEN) return;
    if (status === "IDLE" || status === "GAME_OVER") {
      onLoadRanking(rankingScope);
    }
  }, [status, rankingScope, onLoadRanking]);

  const showLobby = status === "IDLE" || status === "GAME_OVER";

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <FreerideHUD />

      {status === "PLAYING" && (
        <>
          <RideGestures />
          <ManeuverPad
            trickLabel={trickLabel}
            onTrigger={triggerManeuverFromUI}
            onRelease={releaseManeuverFromUI}
          />
        </>
      )}

      {showLobby && (
        <div className="pointer-events-auto absolute inset-0">
          <LobbyScreen
            ranking={ranking}
            rankingLoading={rankingLoading}
            submitResult={submitResult}
            submitLoading={submitLoading}
            submitError={submitError}
            rankingScope={rankingScope}
            onRankingScope={setRankingScope}
          />
        </div>
      )}
    </div>
  );
}

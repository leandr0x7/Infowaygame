"use client";

import { useEffect, useState } from "react";
import { GameCanvas } from "./components/GameCanvas";
import { GameUI } from "./components/GameUI";
import { useSnowboardRanking, useSnowboardSubmit } from "./useSnowboardSubmit";
import { useSnowboardState } from "./useSnowboardState";

export default function SnowboardGame() {
  const { status, tickTimer } = useSnowboardState();
  const { submitResult, submitLoading, submitError } = useSnowboardSubmit();
  const { ranking, loading: rankingLoading, loadRanking } = useSnowboardRanking();
  const showWorld = status === "PLAYING" || status === "LIFTING";
  /**
   * Um Canvas só: sem LobbyPreview3D no fluxo Play.
   * Delay curto libera qualquer GL residual do lobby.
   */
  const [worldCanvasReady, setWorldCanvasReady] = useState(false);

  useEffect(() => {
    if (!showWorld) {
      setWorldCanvasReady(false);
      return;
    }
    let cancelled = false;
    const t = window.setTimeout(() => {
      if (!cancelled) setWorldCanvasReady(true);
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
  }, [showWorld]);

  useEffect(() => {
    if (status !== "PLAYING") return;
    const timer = window.setInterval(() => tickTimer(), 1000);
    return () => window.clearInterval(timer);
  }, [status, tickTimer]);

  return (
    <div className="relative w-full h-[100dvh] bg-slate-950 overflow-hidden text-white font-sans">
      {showWorld && worldCanvasReady && <GameCanvas />}
      <GameUI
        ranking={ranking}
        rankingLoading={rankingLoading}
        submitResult={submitResult}
        submitLoading={submitLoading}
        submitError={submitError}
        onLoadRanking={loadRanking}
      />
    </div>
  );
}

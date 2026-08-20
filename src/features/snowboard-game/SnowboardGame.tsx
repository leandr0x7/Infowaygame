"use client";

import { useEffect } from "react";
import { GameCanvas } from "./components/GameCanvas";
import { GameUI } from "./components/GameUI";
import { PostFXOverlay } from "./components/PostFXOverlay";
import { useSnowboardRanking, useSnowboardSubmit } from "./useSnowboardSubmit";
import { useSnowboardState } from "./useSnowboardState";

export default function SnowboardGame() {
  const { status, tickTimer } = useSnowboardState();
  const { submitResult, submitLoading, submitError } = useSnowboardSubmit();
  const { ranking, loading: rankingLoading, loadRanking } = useSnowboardRanking();
  const showWorld = status === "PLAYING" || status === "LIFTING";

  useEffect(() => {
    if (status !== "PLAYING") return;
    const timer = window.setInterval(() => tickTimer(), 1000);
    return () => window.clearInterval(timer);
  }, [status, tickTimer]);

  return (
    <div className="relative w-full h-[100dvh] bg-slate-950 overflow-hidden text-white font-sans">
      {/* Mundo 3D só na corrida — no lobby o preview é o LobbyPreview3D */}
      {showWorld && <GameCanvas />}
      {showWorld && <PostFXOverlay />}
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

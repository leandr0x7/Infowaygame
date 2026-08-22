"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AVATAR_FACE_CLASS, isRemoteAvatarUrl } from "@/lib/avatars";
import { profilePublicName } from "@/lib/profile/display-name";
import type { SnowboardLeaderboardEntry, SnowboardSubmitResult } from "@/types/database";
import {
  releaseManeuverFromUI,
  triggerManeuverFromUI,
} from "../maneuverBridge";
import {
  formatRaceClock,
  raceClockSec,
  useSnowboardState,
} from "../useSnowboardState";
import { SANDBOX_OPEN } from "../constants";
import { challengeTracker, CHALLENGE_GOALS } from "../lib/freerideChallenge";
import { FreerideHUD } from "./FreerideHUD";
import { LobbySelector } from "./LobbySelector";
import { ManeuverPad } from "./ManeuverPad";
import { RideGestures } from "./RideGestures";

interface GameUIProps {
  ranking: SnowboardLeaderboardEntry[];
  rankingLoading: boolean;
  submitResult: SnowboardSubmitResult | null;
  submitLoading: boolean;
  submitError: string | null;
  onLoadRanking: (escopo: "global" | "turma") => void;
}

function SnowboardRankRow({
  entry,
  highlight,
}: {
  entry: SnowboardLeaderboardEntry;
  highlight?: boolean;
}) {
  const initial = (entry.username || "A").charAt(0).toUpperCase();

  return (
    <div
      className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${
        highlight ? "bg-cyan-500/15 ring-1 ring-cyan-500/40" : "bg-slate-800/40"
      }`}
    >
      <span className="w-6 text-center font-bold text-slate-400">{entry.posicao}</span>
      {entry.avatar_url ? (
        <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full bg-slate-700">
          <Image
            src={entry.avatar_url}
            alt=""
            fill
            className={AVATAR_FACE_CLASS}
            unoptimized={isRemoteAvatarUrl(entry.avatar_url)}
          />
        </div>
      ) : (
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold">
          {initial}
        </div>
      )}
      <span className="min-w-0 flex-1 truncate">
        {profilePublicName({
          username: entry.username,
          display_name: entry.display_name,
        })}
      </span>
      <span className="font-bold text-cyan-400">{entry.melhor_pontuacao}</span>
    </div>
  );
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
  const score = useSnowboardState((s) => s.score);
  const itemsCollected = useSnowboardState((s) => s.itemsCollected);
  const gatesPassed = useSnowboardState((s) => s.gatesPassed);
  const gatesMissed = useSnowboardState((s) => s.gatesMissed);
  const maxCombo = useSnowboardState((s) => s.maxCombo);
  const gameMode = useSnowboardState((s) => s.gameMode);
  const lineId = useSnowboardState((s) => s.lineId);
  const elapsedSec = useSnowboardState((s) => s.elapsedSec);
  const racePenaltySec = useSnowboardState((s) => s.racePenaltySec);
  const startGame = useSnowboardState((s) => s.startGame);
  const trickLabel = useSnowboardState((s) => s.trickLabel);
  const [rankingScope, setRankingScope] = useState<"global" | "turma">("global");
  const [challengeGrade, setChallengeGrade] = useState<string | null>(null);
  const [challengeStars, setChallengeStars] = useState(0);

  useEffect(() => {
    if (status === "GAME_OVER" && gameMode === "freeride") {
      const r = challengeTracker.evaluate(score);
      setChallengeGrade(r.grade);
      setChallengeStars(r.stars);
    } else if (status === "IDLE") {
      setChallengeGrade(null);
      setChallengeStars(0);
    }
  }, [status, gameMode, score]);

  useEffect(() => {
    if (SANDBOX_OPEN) return;
    if (status === "IDLE" || status === "GAME_OVER") {
      onLoadRanking(rankingScope);
    }
  }, [status, rankingScope, onLoadRanking]);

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

      {status !== "PLAYING" && status !== "LIFTING" && (
        <div className="pointer-events-auto absolute inset-0 overflow-y-auto overscroll-contain bg-slate-950 p-4 lg:p-6">
          <div className="mx-auto w-full max-w-5xl space-y-4 pb-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-center shadow-2xl lg:p-6 lg:text-left">
              <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-2">
                {status === "GAME_OVER" ? "FIM DA CORRIDA!" : "DATA AVALANCHE"}
              </h1>
              <p className="text-slate-400 text-sm mb-4">
                {SANDBOX_OPEN ? (
                  <>
                    Modo aberto temporário: explore a pista sem relógio, ranking
                    nem itens. A competição volta depois.
                  </>
                ) : (
                  <>
                    Escolha o <strong className="text-cyan-400">modo</strong> e a{" "}
                    <strong className="text-sky-300">linha</strong> — Freeride (pontos) ou
                    Race (tempo + gates).
                  </>
                )}
              </p>

              {(status === "IDLE" || status === "GAME_OVER") && <LobbySelector />}

              {status === "GAME_OVER" && (
                <div className="mb-4 space-y-2">
                  <div className="p-4 bg-slate-800/50 rounded-lg">
                    <p className="text-slate-300">
                      Pontuação Final:{" "}
                      <span className="text-cyan-400 font-bold">{score} pts</span>
                    </p>
                    <p className="text-slate-400 text-sm mt-1">
                      {gameMode === "race" ? (
                        <>
                          Tempo:{" "}
                          <span className="text-amber-300 font-semibold">
                            {formatRaceClock(
                              raceClockSec(elapsedSec, racePenaltySec)
                            )}
                          </span>
                          {" · "}
                          Gates: {gatesPassed} · Miss: {gatesMissed}
                        </>
                      ) : (
                        <>
                          Gates: {gatesPassed} · Itens: {itemsCollected}
                          {maxCombo > 0 ? ` · Max combo ×${maxCombo}` : ""}
                          {challengeGrade && (
                            <>
                              {" · "}
                              Desafio {challengeGrade}
                              {" ★".repeat(challengeStars)}
                              <span className="text-slate-500">
                                {" "}
                                (meta {CHALLENGE_GOALS.scoreTarget} pts · vel{" "}
                                {CHALLENGE_GOALS.speedMin}–{CHALLENGE_GOALS.speedMax})
                              </span>
                            </>
                          )}
                        </>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 capitalize">
                      {gameMode} · linha {lineId}
                    </p>
                  </div>

                  {submitLoading && (
                    <p className="text-sm text-slate-400">Salvando resultado…</p>
                  )}
                  {submitError && (
                    <p className="text-sm text-red-400">{submitError}</p>
                  )}
                  {submitResult && (
                    <div className="p-4 bg-cyan-950/40 border border-cyan-800/50 rounded-lg text-sm space-y-1">
                      {submitResult.xp_ganho > 0 && (
                        <p className="text-emerald-400">+{submitResult.xp_ganho} XP</p>
                      )}
                      {submitResult.moedas_ganhas > 0 && (
                        <p className="text-amber-400">
                          +{submitResult.moedas_ganhas} moedas
                        </p>
                      )}
                      {submitResult.novo_recorde && (
                        <p className="text-cyan-300 font-semibold">Novo recorde pessoal!</p>
                      )}
                      {submitResult.posicao_global != null && (
                        <p className="text-slate-300">
                          Posição global: #{submitResult.posicao_global}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={startGame}
                className="w-full py-3 mt-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition-all"
              >
                {status === "GAME_OVER"
                  ? "JOGAR NOVAMENTE"
                  : SANDBOX_OPEN
                    ? "EXPLORAR PISTA"
                    : gameMode === "race"
                    ? "INICIAR RACE"
                    : "INICIAR FREERIDE"}
              </button>
            </div>

            {!SANDBOX_OPEN && (
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-white">Ranking Snowboard</h2>
                <div className="flex gap-1">
                  {(["global", "turma"] as const).map((scope) => (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => setRankingScope(scope)}
                      className={`px-2 py-1 rounded-lg text-xs font-semibold ${
                        rankingScope === scope
                          ? "bg-cyan-500 text-slate-950"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {scope === "global" ? "Global" : "Turma"}
                    </button>
                  ))}
                </div>
              </div>
              {rankingLoading ? (
                <p className="text-sm text-slate-400">Carregando ranking…</p>
              ) : ranking.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Nenhuma pontuação ainda. Seja o primeiro!
                </p>
              ) : (
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {ranking.slice(0, 10).map((entry) => (
                    <SnowboardRankRow
                      key={entry.profile_id}
                      entry={entry}
                      highlight={entry.eu}
                    />
                  ))}
                </div>
              )}
            </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

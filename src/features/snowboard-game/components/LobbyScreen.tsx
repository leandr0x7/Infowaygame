"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Flag,
  Map as MapIcon,
  Newspaper,
  Settings,
  ShoppingCart,
  Snowflake,
  Star,
  Trophy,
  User,
  X,
  Coins,
  KeyRound,
} from "lucide-react";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { useProfile } from "@/hooks/useProfile";
import { profilePublicName } from "@/lib/profile/display-name";
import type { SnowboardLeaderboardEntry, SnowboardSubmitResult } from "@/types/database";
import type { SnowboardGameMode, SnowboardLineId } from "../constants";
import { SANDBOX_OPEN } from "../constants";
import { CHALLENGE_GOALS } from "../lib/freerideChallenge";
import {
  useSelectedBoard,
  useSelectedCharacter,
  useSnowboardLoadout,
} from "../useSnowboardLoadout";
import {
  formatRaceClock,
  raceClockSec,
  useSnowboardState,
} from "../useSnowboardState";
import { LobbyPreview3D } from "./LobbyPreview3D";
import { LobbyResortMap } from "./ResortMap";
import { CharacterSelectScreen } from "./CharacterSelectScreen";

type LobbyPanel = "none" | "missoes" | "eu" | "loja" | "mapa" | "ranking" | "modo";

const MODES: { id: SnowboardGameMode; title: string; blurb: string }[] = [
  {
    id: "freeride",
    title: "Freeride",
    blurb: "Cronômetro regressivo · pontos, fluxo e combo",
  },
  {
    id: "race",
    title: "Race",
    blurb: "Cronômetro crescente · passe os gates na linha",
  },
];

const LINES: { id: SnowboardLineId; title: string; short: string }[] = [
  { id: "vale", title: "Vale", short: "Centro" },
  { id: "esquerda", title: "Esquerda", short: "Flanco W" },
  { id: "direita", title: "Direita", short: "Flanco E" },
];

function formatCoins(n: number) {
  return n.toLocaleString("pt-BR");
}

function Sheet({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="absolute inset-0 z-40 flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[78dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/15 bg-slate-950/95 p-4 pb-8 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-base font-black text-white">{title}</h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-white/80 hover:bg-white/15"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SideBtn({
  label,
  icon,
  badge,
  onClick,
  accent = "cyan",
}: {
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  onClick: () => void;
  accent?: "cyan" | "amber" | "violet" | "rose";
}) {
  const ring =
    accent === "amber"
      ? "from-amber-400 to-orange-500"
      : accent === "violet"
        ? "from-violet-400 to-fuchsia-500"
        : accent === "rose"
          ? "from-rose-400 to-pink-500"
          : "from-cyan-300 to-sky-500";

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex w-[4.5rem] flex-col items-center gap-1"
    >
      <span
        className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-white/30 bg-gradient-to-b ${ring} text-slate-950 shadow-[0_6px_0_rgba(0,0,0,0.35)] active:translate-y-0.5 active:shadow-[0_3px_0_rgba(0,0,0,0.35)]`}
      >
        {icon}
        {badge != null && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-black text-white ring-2 ring-slate-950">
            {badge}
          </span>
        )}
      </span>
      <span className="max-w-[4.75rem] truncate text-center text-[9px] font-black uppercase tracking-wide text-white drop-shadow">
        {label}
      </span>
    </button>
  );
}

export function LobbyScreen({
  ranking,
  rankingLoading,
  submitResult,
  submitLoading,
  submitError,
  rankingScope,
  onRankingScope,
}: {
  ranking: SnowboardLeaderboardEntry[];
  rankingLoading: boolean;
  submitResult: SnowboardSubmitResult | null;
  submitLoading: boolean;
  submitError: string | null;
  rankingScope: "global" | "turma";
  onRankingScope: (s: "global" | "turma") => void;
}) {
  const { profile } = useProfile();
  const [panel, setPanel] = useState<LobbyPanel>("none");

  const character = useSelectedCharacter();
  const board = useSelectedBoard();
  const { nextCharacter } = useSnowboardLoadout();

  const status = useSnowboardState((s) => s.status);
  const score = useSnowboardState((s) => s.score);
  const itemsCollected = useSnowboardState((s) => s.itemsCollected);
  const wrongPicks = useSnowboardState((s) => s.wrongPicks);
  const gatesPassed = useSnowboardState((s) => s.gatesPassed);
  const gatesMissed = useSnowboardState((s) => s.gatesMissed);
  const maxCombo = useSnowboardState((s) => s.maxCombo);
  const gameMode = useSnowboardState((s) => s.gameMode);
  const lineId = useSnowboardState((s) => s.lineId);
  const elapsedSec = useSnowboardState((s) => s.elapsedSec);
  const racePenaltySec = useSnowboardState((s) => s.racePenaltySec);
  const setGameMode = useSnowboardState((s) => s.setGameMode);
  const setLineId = useSnowboardState((s) => s.setLineId);
  const startGame = useSnowboardState((s) => s.startGame);

  const meRank = useMemo(() => ranking.find((r) => r.eu), [ranking]);
  const topRank = ranking[0];
  const moedas = profile?.moedas ?? 0;
  const recorde =
    submitResult?.melhor_pessoal ?? meRank?.melhor_pontuacao ?? 0;

  const playLabel =
    status === "GAME_OVER"
      ? "TOQUE PARA JOGAR DE NOVO"
      : SANDBOX_OPEN
        ? "TOQUE PARA JOGAR"
        : gameMode === "race"
          ? "TOQUE PARA CORRER"
          : "TOQUE PARA JOGAR";

  return (
    <div className="absolute inset-0 overflow-hidden bg-slate-950">
      {/* Fundo — sem Canvas 3D no lobby (evita dual WebGL no Play) */}
      {SANDBOX_OPEN ? (
        <div
          className="absolute inset-0 bg-gradient-to-b from-sky-300 via-sky-200 to-slate-300"
          aria-hidden
        />
      ) : (
        panel !== "eu" &&
        panel !== "loja" && (
          <LobbyPreview3D className="!absolute !inset-0 !h-full !rounded-none !border-0" />
        )
      )}
      {/* Atmosfera / leitura */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/55 via-transparent to-slate-950/80"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-slate-950/50 to-transparent"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-slate-950/50 to-transparent"
        aria-hidden
      />

      {/* ── Top bar ── */}
      <header className="absolute left-0 right-0 top-0 z-20 flex items-start justify-between gap-2 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
            <KeyRound size={14} className="text-amber-300" />
            <span className="text-xs font-black tabular-nums text-white">
              {meRank?.posicao ?? "—"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 py-1.5 pl-2.5 pr-1 backdrop-blur-md">
            <Coins size={14} className="text-yellow-300" />
            <span className="text-xs font-black tabular-nums text-white">
              {formatCoins(moedas)}
            </span>
            <span className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-sm font-black text-white shadow">
              +
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-cyan-300/40 bg-cyan-400/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-cyan-100 backdrop-blur-md sm:inline">
            INFO ICE
          </span>
          <span className="rounded-full border border-amber-300/40 bg-amber-400/25 px-2 py-1 text-[10px] font-black text-amber-50 backdrop-blur-md">
            ×1
          </span>
          <Link
            href="/pratica"
            aria-label="Voltar à Arena"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md active:scale-95"
          >
            <Settings size={18} />
          </Link>
        </div>
      </header>

      {/* ── Left rail ── */}
      <aside className="absolute left-2 top-[4.75rem] z-20 flex flex-col gap-2.5 sm:left-3">
        <button
          type="button"
          onClick={() => setPanel("eu")}
          className="flex w-[7.25rem] items-center gap-2 rounded-2xl border-2 border-white/25 bg-black/50 p-1.5 pr-2 text-left shadow-lg backdrop-blur-md active:scale-[0.98]"
        >
          {profile?.avatar_url ? (
            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-700">
              <AvatarImage
                src={profile.avatar_url}
                alt=""
                fill
                className={AVATAR_FACE_CLASS}
              />
            </span>
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/30 text-sm font-black text-cyan-100">
              {(profile?.username || "I").charAt(0).toUpperCase()}
            </span>
          )}
          <span className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-wide text-white/60">
              Recorde
            </p>
            <p className="truncate text-sm font-black tabular-nums text-white">
              {formatCoins(recorde)}
            </p>
          </span>
        </button>

        {!SANDBOX_OPEN && (
          <button
            type="button"
            onClick={() => setPanel("ranking")}
            className="w-[7.25rem] rounded-2xl border-2 border-amber-300/35 bg-gradient-to-b from-amber-500/90 to-orange-600/90 p-2 text-left shadow-[0_5px_0_rgba(0,0,0,0.35)] active:translate-y-0.5"
          >
            <p className="flex items-center gap-1 text-[9px] font-black uppercase text-amber-950/80">
              <Trophy size={12} /> Top Run
            </p>
            <p className="mt-0.5 text-lg font-black tabular-nums leading-none text-white drop-shadow">
              {topRank ? formatCoins(topRank.melhor_pontuacao) : "0"}
            </p>
            <p className="mt-1 truncate text-[9px] font-semibold text-white/85">
              {topRank
                ? profilePublicName({
                    username: topRank.username,
                    display_name: topRank.display_name,
                  })
                : "Seja o 1º"}
            </p>
          </button>
        )}

        <div className="mt-1 flex flex-col gap-2">
          {!SANDBOX_OPEN && (
            <SideBtn
              label={gameMode === "race" ? "Race" : "Freeride"}
              icon={<Flag size={22} strokeWidth={2.5} />}
              onClick={() => setPanel("modo")}
              accent={gameMode === "race" ? "amber" : "cyan"}
            />
          )}
          {!SANDBOX_OPEN && (
            <SideBtn
              label="Notícias"
              icon={<Newspaper size={20} strokeWidth={2.5} />}
              badge={status === "GAME_OVER" ? 1 : undefined}
              onClick={() => setPanel("missoes")}
              accent="violet"
            />
          )}
          <SideBtn
            label="Mapa"
            icon={<MapIcon size={20} strokeWidth={2.5} />}
            onClick={() => setPanel("mapa")}
            accent="rose"
          />
        </div>
      </aside>

      {/* ── Right rail ── */}
      <aside className="absolute right-2 top-[4.75rem] z-20 flex flex-col items-end gap-2.5 sm:right-3">
        {!SANDBOX_OPEN && (
          <button
            type="button"
            onClick={() => setPanel("missoes")}
            className="flex max-w-[9.5rem] items-center gap-1.5 rounded-2xl border-2 border-yellow-200/50 bg-gradient-to-b from-yellow-300 to-amber-400 px-3 py-2 text-left shadow-[0_5px_0_rgba(0,0,0,0.3)] active:translate-y-0.5"
          >
            <Star size={16} className="shrink-0 text-amber-800" fill="currentColor" />
            <span>
              <p className="text-[9px] font-black uppercase leading-none text-amber-950">
                Desafio
              </p>
              <p className="text-[10px] font-bold leading-tight text-amber-950/80">
                Meta {CHALLENGE_GOALS.scoreTarget}
              </p>
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setPanel("eu")}
          className="flex max-w-[9.5rem] items-center gap-1.5 rounded-2xl border-2 border-sky-200/40 bg-gradient-to-b from-sky-400 to-cyan-600 px-3 py-2 text-left shadow-[0_5px_0_rgba(0,0,0,0.3)] active:translate-y-0.5"
        >
          <Snowflake size={16} className="shrink-0 text-white" />
          <span className="min-w-0">
            <p className="text-[9px] font-black uppercase leading-none text-white">
              Rider
            </p>
            <p className="truncate text-[10px] font-bold text-white/90">
              {character.name.split(" ")[0]}
            </p>
          </span>
        </button>

        <div className="mt-1 flex flex-col items-end gap-2">
          <SideBtn
            label="Trocar"
            icon={<User size={20} strokeWidth={2.5} />}
            onClick={() => {
              nextCharacter();
            }}
            accent="cyan"
          />
          <SideBtn
            label="Prancha"
            icon={
              <span
                className="h-5 w-5 rounded-full border-2 border-white/80"
                style={{ backgroundColor: board.color }}
              />
            }
            onClick={() => setPanel("loja")}
            accent="amber"
          />
          <SideBtn
            label={LINES.find((l) => l.id === lineId)?.title ?? "Linha"}
            icon={<Flag size={18} strokeWidth={2.5} />}
            onClick={() => setPanel("mapa")}
            accent="violet"
          />
        </div>
      </aside>

      {/* ── Centro: toque para jogar ── */}
      <button
        type="button"
        onClick={startGame}
        className="absolute inset-x-0 bottom-[7.25rem] top-[42%] z-10 flex flex-col items-center justify-end px-4"
        aria-label={playLabel}
      >
        {status === "GAME_OVER" && (
          <div className="mb-4 max-w-xs rounded-2xl border border-white/20 bg-white px-4 py-3 text-center shadow-xl">
            <p className="text-sm font-black text-slate-900">Fim da descida!</p>
            <p className="mt-1 text-xs font-semibold text-slate-600">
              {score} pts · {itemsCollected} acertos · {wrongPicks} erros · {gatesPassed} portões
              {gameMode === "race"
                ? ` · ${formatRaceClock(raceClockSec(elapsedSec, racePenaltySec))}`
                : maxCombo > 0
                  ? ` · combo ×${maxCombo}`
                  : ""}
            </p>
            {submitLoading && (
              <p className="mt-1 text-[10px] text-slate-500">Salvando…</p>
            )}
            {submitError && (
              <p className="mt-1 text-[10px] text-rose-600">{submitError}</p>
            )}
            {submitResult && (
              <p className="mt-1 text-[10px] font-bold text-cyan-700">
                {submitResult.novo_recorde ? "Novo recorde! " : ""}
                {submitResult.xp_ganho > 0 ? `+${submitResult.xp_ganho} XP ` : ""}
                {submitResult.moedas_ganhas > 0
                  ? `+${submitResult.moedas_ganhas} moedas`
                  : ""}
              </p>
            )}
          </div>
        )}

        <div className="mb-1 animate-pulse text-center">
          <p className="text-2xl font-black tracking-wide text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.55)] sm:text-3xl">
            {playLabel}
          </p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">
            {SANDBOX_OPEN
              ? "Modo aberto"
              : `${gameMode} · linha ${lineId}`}
          </p>
        </div>
      </button>

      {/* ── Bottom nav ── */}
      <nav className="absolute bottom-0 left-0 right-0 z-20 border-t border-white/10 bg-gradient-to-t from-slate-950 via-slate-950/95 to-slate-950/80 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1">
          {(
            [
              {
                id: "missoes" as const,
                label: "Missões",
                icon: <Star size={22} />,
                badge: 1,
              },
              {
                id: "eu" as const,
                label: "Eu",
                icon: <User size={22} />,
              },
              {
                id: "loja" as const,
                label: "Loja",
                icon: <ShoppingCart size={22} />,
              },
              {
                id: "mapa" as const,
                label: "Mapa",
                icon: <MapIcon size={22} />,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPanel(tab.id)}
              className={`relative flex flex-col items-center gap-0.5 rounded-2xl px-1 py-2 transition ${
                panel === tab.id
                  ? "bg-white/15 text-cyan-300"
                  : "text-white/80 hover:bg-white/10"
              }`}
            >
              <span className="relative">
                {tab.icon}
                {"badge" in tab && tab.badge != null && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[9px] font-black text-white">
                    {tab.badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-black uppercase tracking-wide">
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>

      {/* ── Sheets ── */}
      {panel === "missoes" && (
        <Sheet title="Missões & desafio" onClose={() => setPanel("none")}>
          <div className="space-y-3">
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/40 p-3">
              <p className="text-sm font-bold text-cyan-200">Freeride · meta</p>
              <p className="mt-1 text-xs text-slate-300">
                Alcance {CHALLENGE_GOALS.scoreTarget} pts mantendo velocidade entre{" "}
                {CHALLENGE_GOALS.speedMin}–{CHALLENGE_GOALS.speedMax}.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
              <p className="text-sm font-bold text-white">Periféricos</p>
              <p className="mt-1 text-xs text-slate-400">
                Cada fase pede uma categoria (entrada, saída, navegador, sistema…). Pegue só os itens certos e passe pelo portão com a resposta certa. Acertos seguidos multiplicam os pontos.
              </p>
              {status === "GAME_OVER" && (
                <p className="mt-2 text-xs text-slate-300">
                  Última run: {gatesPassed} gates · {itemsCollected} itens ·{" "}
                  {gatesMissed} miss
                </p>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              Eventos sazonais e missões diárias chegam em breve.
            </p>
          </div>
        </Sheet>
      )}

      {panel === "eu" && (
        <CharacterSelectScreen onClose={() => setPanel("none")} initialTab="personagens" />
      )}

      {panel === "loja" && (
        <CharacterSelectScreen onClose={() => setPanel("none")} initialTab="pranchas" />
      )}

      {panel === "mapa" && (
        <Sheet
          title={SANDBOX_OPEN ? "Mapa da descida" : "Mapa & linha"}
          onClose={() => setPanel("none")}
        >
          {!SANDBOX_OPEN && (
            <div className="mb-3 grid grid-cols-3 gap-1.5">
              {LINES.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLineId(l.id)}
                  className={`rounded-xl px-2 py-2 text-center ${
                    lineId === l.id
                      ? "bg-sky-400 font-black text-slate-950"
                      : "bg-white/10 text-slate-200"
                  }`}
                >
                  <p className="text-xs font-bold">{l.title}</p>
                  <p className="text-[9px] opacity-80">{l.short}</p>
                </button>
              ))}
            </div>
          )}
          <LobbyResortMap />
        </Sheet>
      )}

      {panel === "modo" && !SANDBOX_OPEN && (
        <Sheet title="Modo de jogo" onClose={() => setPanel("none")}>
          <div className="grid gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setGameMode(m.id);
                  setPanel("none");
                }}
                className={`rounded-2xl px-4 py-3 text-left ${
                  gameMode === m.id
                    ? m.id === "race"
                      ? "bg-amber-400 text-slate-950"
                      : "bg-cyan-400 text-slate-950"
                    : "bg-white/10 text-white"
                }`}
              >
                <p className="font-black">{m.title}</p>
                <p
                  className={`mt-0.5 text-xs ${
                    gameMode === m.id ? "opacity-80" : "text-slate-400"
                  }`}
                >
                  {m.blurb}
                </p>
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {panel === "ranking" && (
        <Sheet title="Ranking Snowboard" onClose={() => setPanel("none")}>
          <div className="mb-3 flex gap-1">
            {(["global", "turma"] as const).map((scope) => (
              <button
                key={scope}
                type="button"
                onClick={() => onRankingScope(scope)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  rankingScope === scope
                    ? "bg-cyan-400 text-slate-950"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                {scope === "global" ? "Global" : "Turma"}
              </button>
            ))}
          </div>
          {rankingLoading ? (
            <p className="text-sm text-slate-400">Carregando…</p>
          ) : ranking.length === 0 ? (
            <p className="text-sm text-slate-400">Nenhuma pontuação ainda.</p>
          ) : (
            <ul className="max-h-72 space-y-1 overflow-y-auto">
              {ranking.slice(0, 12).map((entry) => (
                <li
                  key={entry.profile_id}
                  className={`flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm ${
                    entry.eu ? "bg-cyan-500/20 ring-1 ring-cyan-400/40" : "bg-white/5"
                  }`}
                >
                  <span className="w-6 text-center text-xs font-bold text-slate-400">
                    {entry.posicao}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {profilePublicName({
                      username: entry.username,
                      display_name: entry.display_name,
                    })}
                  </span>
                  <span className="font-black tabular-nums text-cyan-300">
                    {entry.melhor_pontuacao}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Sheet>
      )}
    </div>
  );
}

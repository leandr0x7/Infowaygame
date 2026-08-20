"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  BOARDS,
  CHARACTERS,
  CHARACTERS_BY_ID,
  BOARDS_BY_ID,
} from "../config/assets";
import type { SnowboardGameMode, SnowboardLineId } from "../constants";
import { SANDBOX_OPEN } from "../constants";
import {
  useSnowboardLoadout,
  useSelectedBoard,
  useSelectedCharacter,
} from "../useSnowboardLoadout";
import { useSnowboardState } from "../useSnowboardState";
import { LobbyPreview3D } from "./LobbyPreview3D";
import { LobbyResortMap } from "./ResortMap";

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

const LINES: { id: SnowboardLineId; title: string; blurb: string }[] = [
  { id: "vale", title: "Vale", blurb: "Linha central" },
  { id: "esquerda", title: "Esquerda", blurb: "Flanco W" },
  { id: "direita", title: "Direita", blurb: "Flanco E" },
];

export function LobbySelector() {
  const character = useSelectedCharacter();
  const board = useSelectedBoard();
  const gameMode = useSnowboardState((s) => s.gameMode);
  const lineId = useSnowboardState((s) => s.lineId);
  const setGameMode = useSnowboardState((s) => s.setGameMode);
  const setLineId = useSnowboardState((s) => s.setLineId);
  const {
    setCharacterId,
    setBoardId,
    nextCharacter,
    prevCharacter,
    nextBoard,
    prevBoard,
  } = useSnowboardLoadout();

  return (
    <div className="grid items-start gap-4 text-left lg:grid-cols-2">
      <div className="space-y-3 lg:sticky lg:top-0">
        <LobbyPreview3D />
        <LobbyResortMap />
      </div>

      <div className="space-y-4">
        {!SANDBOX_OPEN && (
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Modo
          </p>
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setGameMode(m.id)}
                className={`rounded-xl px-3 py-2.5 text-left transition-colors ${
                  gameMode === m.id
                    ? m.id === "race"
                      ? "bg-amber-500 text-slate-950 ring-2 ring-amber-300/60"
                      : "bg-cyan-500 text-slate-950 ring-2 ring-cyan-300/60"
                    : "bg-slate-700/80 text-slate-200 hover:bg-slate-600"
                }`}
              >
                <p className="text-sm font-black">{m.title}</p>
                <p
                  className={`mt-0.5 text-[10px] leading-snug ${
                    gameMode === m.id ? "opacity-80" : "text-slate-400"
                  }`}
                >
                  {m.blurb}
                </p>
              </button>
            ))}
          </div>
        </div>
        )}

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Linha
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {LINES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLineId(l.id)}
                className={`rounded-lg px-2 py-2 text-center ${
                  lineId === l.id
                    ? "bg-sky-500 font-bold text-slate-950"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                <p className="text-xs font-bold">{l.title}</p>
                <p
                  className={`mt-0.5 text-[9px] ${
                    lineId === l.id ? "opacity-75" : "text-slate-500"
                  }`}
                >
                  {l.blurb}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Personagem
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Personagem anterior"
              onClick={prevCharacter}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 hover:bg-slate-600"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-white">{character.name}</p>
              <p className="text-xs text-cyan-400">{character.skin}</p>
              <p className="mt-0.5 text-xs text-slate-400">
                {character.description}
              </p>
            </div>
            <button
              type="button"
              aria-label="Próximo personagem"
              onClick={nextCharacter}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 hover:bg-slate-600"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="mt-2 flex gap-1 overflow-x-auto pb-1">
            {CHARACTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCharacterId(c.id)}
                className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-semibold ${
                  c.id === character.id
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {c.name.split(" ")[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-3">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            Prancha
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Prancha anterior"
              onClick={prevBoard}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 hover:bg-slate-600"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full border border-white/20"
                  style={{ backgroundColor: board.color }}
                />
                <p className="font-bold text-white">{board.name}</p>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">{board.description}</p>
            </div>
            <button
              type="button"
              aria-label="Próxima prancha"
              onClick={nextBoard}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-700 hover:bg-slate-600"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {BOARDS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBoardId(b.id)}
                title={b.name}
                className={`h-7 w-7 rounded-full border-2 transition-transform ${
                  b.id === board.id
                    ? "scale-110 border-white"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
                style={{ backgroundColor: b.color }}
              />
            ))}
          </div>
        </div>

        <p className="text-center text-[10px] text-slate-500">
          Loadout salvo: {CHARACTERS_BY_ID[character.id]?.name} +{" "}
          {BOARDS_BY_ID[board.id]?.name}
        </p>
      </div>
    </div>
  );
}

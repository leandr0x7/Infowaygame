"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  ChevronUp,
  Clock,
  Coins,
  Gift,
  Lock,
  Search,
  Sparkles,
  Timer,
  User,
  X,
} from "lucide-react";
import { BOARDS, CHARACTERS, type BoardAsset, type CharacterAsset } from "../config/assets";
import {
  useSelectedBoard,
  useSelectedCharacter,
  useSnowboardLoadout,
} from "../useSnowboardLoadout";
import { LobbyPreview3D } from "./LobbyPreview3D";

type SelectTab = "personagens" | "pranchas" | "melhorias" | "colecoes";

const CHAR_THUMB: Record<
  string,
  { accent: string; emoji: string; badge?: "gift" | "event" | "new" }
> = {
  "rider-byte": { accent: "#06b6d4", emoji: "🤖", badge: "new" },
  "rider-pixel": { accent: "#f97316", emoji: "🏂", badge: "new" },
  "rider-hacker": { accent: "#8b5cf6", emoji: "🎧", badge: "new" },
  penguin: { accent: "#22d3ee", emoji: "🐧", badge: "gift" },
  carl: { accent: "#fb923c", emoji: "🏂" },
  "business-man": { accent: "#94a3b8", emoji: "💼" },
  snowman: { accent: "#e2e8f0", emoji: "⛄", badge: "event" },
  santa: { accent: "#f87171", emoji: "🎅", badge: "event" },
  gnome: { accent: "#4ade80", emoji: "🧙", badge: "new" },
  skeleton: { accent: "#a78bfa", emoji: "💀" },
  orangutan: { accent: "#fbbf24", emoji: "🦧", badge: "gift" },
  "personagem-marrom": { accent: "#a16207", emoji: "🧸", badge: "new" },
  "boneco-teste": { accent: "#4d7c3f", emoji: "🪖", badge: "new" },
};

function ThumbBadge({
  kind,
}: {
  kind?: "gift" | "event" | "timed" | "new";
}) {
  if (!kind) return null;
  const cls =
    kind === "gift"
      ? "bg-emerald-500"
      : kind === "event"
        ? "bg-orange-500"
        : kind === "timed"
          ? "bg-sky-500"
          : "bg-violet-500";
  return (
    <span
      className={`absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-md ${cls} text-white shadow`}
    >
      {kind === "gift" ? (
        <Gift size={11} strokeWidth={2.5} />
      ) : kind === "event" ? (
        <span className="text-[9px] font-black">📅</span>
      ) : kind === "timed" ? (
        <Timer size={11} strokeWidth={2.5} />
      ) : (
        <Sparkles size={11} strokeWidth={2.5} />
      )}
    </span>
  );
}

function CharacterThumb({
  character,
  selected,
  equipped,
  onSelect,
}: {
  character: CharacterAsset;
  selected: boolean;
  equipped: boolean;
  onSelect: () => void;
}) {
  const meta = CHAR_THUMB[character.id] ?? {
    accent: "#67e8f9",
    emoji: "🏂",
  };

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={character.name}
      aria-pressed={selected}
      className={`relative aspect-square overflow-hidden rounded-2xl border-[3px] bg-gradient-to-b from-white to-slate-200 shadow-md transition active:scale-95 ${
        selected
          ? "border-sky-500 ring-4 ring-sky-400/40"
          : "border-white/80 hover:border-sky-300"
      }`}
    >
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${meta.accent}, transparent 70%)`,
        }}
      />
      <span className="absolute inset-0 flex items-center justify-center text-4xl drop-shadow-sm">
        {meta.emoji}
      </span>
      <span className="absolute bottom-0 left-0 right-0 truncate bg-black/45 px-1 py-0.5 text-center text-[9px] font-black uppercase tracking-wide text-white">
        {character.name.split(" ")[0]}
      </span>
      <ThumbBadge kind={meta.badge} />
      {equipped && (
        <span className="absolute left-1 top-1 rounded bg-cyan-500 px-1 py-0.5 text-[8px] font-black uppercase text-slate-950">
          Uso
        </span>
      )}
    </button>
  );
}

function BoardThumb({
  board,
  selected,
  equipped,
  onSelect,
}: {
  board: BoardAsset;
  selected: boolean;
  equipped: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={board.name}
      aria-pressed={selected}
      className={`relative aspect-square overflow-hidden rounded-2xl border-[3px] bg-gradient-to-b from-white to-slate-200 shadow-md transition active:scale-95 ${
        selected
          ? "border-sky-500 ring-4 ring-sky-400/50"
          : "border-white/90 hover:border-sky-300"
      }`}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${board.color}88, transparent 65%)`,
        }}
      />
      {board.thumbUrl ? (
        <span className="absolute inset-2">
          <Image
            src={board.thumbUrl}
            alt=""
            fill
            className="object-contain p-1 drop-shadow"
            unoptimized
          />
        </span>
      ) : (
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          {board.preservePbr ? (
            <span className="text-3xl drop-shadow-md" aria-hidden>
              🧊
            </span>
          ) : null}
          <span
            className={`${board.preservePbr ? "mt-1" : ""} absolute left-1/2 top-[40%] h-[18%] w-[72%] -translate-x-1/2 -translate-y-1/2 -rotate-[18deg] rounded-full border border-black/15 shadow-md`}
            style={{
              background: board.preservePbr
                ? `linear-gradient(90deg, #7dd3fc, #e0f2fe 40%, #38bdf8)`
                : `linear-gradient(90deg, ${board.color}, #fff8 45%, ${board.color})`,
            }}
          />
        </span>
      )}
      <span className="absolute bottom-0 left-0 right-0 truncate bg-black/50 px-1 py-0.5 text-center text-[8px] font-black uppercase tracking-wide text-white">
        {board.name}
      </span>
      <ThumbBadge kind={board.badge} />
      {equipped && (
        <span className="absolute left-1 top-1 rounded bg-cyan-500 px-1 py-0.5 text-[8px] font-black uppercase text-slate-950">
          Uso
        </span>
      )}
    </button>
  );
}

function BoardAbilityRail({ board }: { board: BoardAsset }) {
  return (
    <div className="absolute right-2 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1.5">
      <div className="flex h-11 w-11 flex-col items-center justify-center rounded-xl border-2 border-white/40 bg-sky-500/90 text-white shadow-lg">
        <Timer size={16} strokeWidth={2.5} />
        <span className="text-[7px] font-black uppercase leading-none">
          {board.ability?.slice(0, 6) ?? "Skill"}
        </span>
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white/25 bg-slate-800/70 text-white/50">
        <Lock size={16} />
      </div>
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white/25 bg-slate-800/70 text-white/50">
        <Lock size={16} />
      </div>
    </div>
  );
}

export function CharacterSelectScreen({
  onClose,
  initialTab = "personagens",
}: {
  onClose: () => void;
  initialTab?: SelectTab;
}) {
  const equippedCharacter = useSelectedCharacter();
  const equippedBoard = useSelectedBoard();
  const { setCharacterId, setBoardId } = useSnowboardLoadout();

  const [tab, setTab] = useState<SelectTab>(initialTab);
  const [search, setSearch] = useState("");
  const [previewCharacterId, setPreviewCharacterId] = useState(equippedCharacter.id);
  const [previewBoardId, setPreviewBoardId] = useState(equippedBoard.id);
  const [gridCollapsed, setGridCollapsed] = useState(false);

  const previewCharacter =
    CHARACTERS.find((c) => c.id === previewCharacterId) ?? equippedCharacter;
  const previewBoard =
    BOARDS.find((b) => b.id === previewBoardId) ?? equippedBoard;

  const filteredCharacters = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CHARACTERS;
    return CHARACTERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.skin.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [search]);

  const filteredBoards = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return BOARDS;
    return BOARDS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.subtitle.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        (b.ability?.toLowerCase().includes(q) ?? false)
    );
  }, [search]);

  const isCharacterEquipped = previewCharacter.id === equippedCharacter.id;
  const isBoardEquipped = previewBoard.id === equippedBoard.id;
  const boardCount = BOARDS.length;

  function confirmSelect() {
    if (tab === "personagens") {
      setCharacterId(previewCharacter.id);
    } else if (tab === "pranchas") {
      setBoardId(previewBoard.id);
    }
    onClose();
  }

  function pickCharacter(id: string) {
    setPreviewCharacterId(id);
    setCharacterId(id);
  }

  function pickBoard(id: string) {
    setPreviewBoardId(id);
    setBoardId(id);
  }

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#1e3a5f] text-white">
      {/* Topo recursos (estilo loja) */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-3 pt-[max(0.45rem,env(safe-area-inset-top))]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2 py-1 text-[11px] font-black">
            <span className="text-sky-300">🔑</span> {CHARACTERS.length}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2 py-1 text-[11px] font-black">
            <Coins size={12} className="text-amber-300" /> —
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2 py-1 text-[11px] font-black">
            <span
              className="inline-block h-2.5 w-5 rounded-full"
              style={{ backgroundColor: previewBoard.color }}
            />{" "}
            {boardCount}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white/10 p-1.5 text-white/80 hover:bg-white/20"
          aria-label="Fechar"
        >
          <X size={16} />
        </button>
      </div>

      {/* Preview superior */}
      <div className="relative flex shrink-0 flex-col items-center px-3 pb-2">
        <h2 className="mt-1 text-center text-2xl font-black tracking-tight text-sky-300 drop-shadow-sm sm:text-3xl">
          {tab === "pranchas" ? previewBoard.name : previewCharacter.name}
        </h2>
        <p className="text-center text-xs font-semibold text-sky-100/90 sm:text-sm">
          {tab === "pranchas" ? previewBoard.subtitle : previewCharacter.skin}
        </p>

        <div className="relative mt-2 h-[min(32vh,220px)] w-full max-w-md overflow-hidden rounded-2xl border-2 border-white/20 bg-slate-200 shadow-inner">
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg,#94a3b8 0 2px,transparent 2px 28px),repeating-linear-gradient(90deg,#94a3b8 0 2px,transparent 2px 28px)",
            }}
            aria-hidden
          />
          <LobbyPreview3D className="!absolute !inset-0 !h-full !rounded-none !border-0" />
          {tab === "pranchas" && <BoardAbilityRail board={previewBoard} />}
        </div>

        {tab === "pranchas" ? (
          <div className="mt-3 flex w-full max-w-md flex-col items-center gap-2">
            <div className="grid w-full grid-cols-2 gap-2">
              <button
                type="button"
                onClick={confirmSelect}
                className="rounded-2xl border-b-4 border-emerald-800 bg-gradient-to-b from-lime-400 to-emerald-500 py-3 text-sm font-black uppercase tracking-wide text-emerald-950 shadow-lg active:translate-y-0.5 active:border-b-2"
              >
                {isBoardEquipped ? (
                  "Em uso · Pronto"
                ) : previewBoard.priceMoedas > 0 ? (
                  <span className="inline-flex items-center justify-center gap-1">
                    <Coins size={14} /> {previewBoard.priceMoedas}
                  </span>
                ) : (
                  "Selecionar"
                )}
              </button>
              <button
                type="button"
                className="rounded-2xl border-b-4 border-amber-700 bg-gradient-to-b from-yellow-300 to-amber-400 py-3 text-sm font-black uppercase tracking-wide text-amber-950 shadow-lg active:translate-y-0.5 active:border-b-2"
                onClick={() => setTab("colecoes")}
              >
                Oferta de pacote!
              </button>
            </div>
            {previewBoard.badge === "timed" || previewBoard.badge === "event" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/90 px-3 py-1 text-[10px] font-black uppercase text-white shadow">
                <Clock size={12} /> Tempo restante: em breve
              </span>
            ) : (
              <p className="text-center text-[10px] font-semibold text-sky-100/70">
                {previewBoard.description}
                {previewBoard.ability ? ` · ${previewBoard.ability}` : ""}
              </p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={confirmSelect}
            className="mt-3 w-full max-w-md rounded-2xl border-b-4 border-emerald-800 bg-gradient-to-b from-lime-400 to-emerald-500 py-3 text-lg font-black uppercase tracking-wide text-emerald-950 shadow-lg active:translate-y-0.5 active:border-b-2"
          >
            {isCharacterEquipped ? "Personagem em uso · Pronto" : "Selecionar"}
          </button>
        )}
      </div>

      {/* Barra pesquisa */}
      <div className="mx-3 flex shrink-0 items-center gap-2 rounded-xl bg-sky-400/90 px-2 py-1.5 text-slate-900 shadow">
        <button
          type="button"
          className="flex items-center gap-1 rounded-lg bg-white/40 px-2 py-1 text-[10px] font-black uppercase"
        >
          <span className="text-sm leading-none">☰</span> Padrão
        </button>
        <div className="relative min-w-0 flex-1">
          <Search size={14} className="absolute left-2 top-1.5 text-slate-600" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar…"
            className="w-full rounded-lg bg-white/70 py-1.5 pl-7 pr-2 text-xs font-semibold outline-none placeholder:text-slate-500"
          />
        </div>
        <button
          type="button"
          aria-label={gridCollapsed ? "Expandir grade" : "Recolher grade"}
          onClick={() => setGridCollapsed((v) => !v)}
          className="rounded-lg bg-white/40 p-1.5"
        >
          <ChevronUp
            size={16}
            className={`transition ${gridCollapsed ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Grade */}
      {!gridCollapsed && (
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
          <div
            className="rounded-2xl p-2"
            style={{
              background:
                "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.14) 0 2px, transparent 3px), #5ba3d9",
              backgroundSize: "18px 18px, auto",
            }}
          >
            {tab === "personagens" && (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                {filteredCharacters.map((c) => (
                  <CharacterThumb
                    key={c.id}
                    character={c}
                    selected={c.id === previewCharacterId}
                    equipped={c.id === equippedCharacter.id}
                    onSelect={() => pickCharacter(c.id)}
                  />
                ))}
              </div>
            )}

            {tab === "pranchas" && (
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                {filteredBoards.map((b) => (
                  <BoardThumb
                    key={b.id}
                    board={b}
                    selected={b.id === previewBoardId}
                    equipped={b.id === equippedBoard.id}
                    onSelect={() => pickBoard(b.id)}
                  />
                ))}
              </div>
            )}

            {(tab === "melhorias" || tab === "colecoes") && (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-white/85">
                <Lock size={28} />
                <p className="text-sm font-bold">
                  {tab === "melhorias" ? "Melhorias" : "Coleções / pacotes"} em breve
                </p>
                <p className="max-w-xs text-xs text-white/70">
                  Assets CC0 Kenney (Mini Skate + Holiday) já alimentam a loja de
                  pranchas.
                </p>
              </div>
            )}

            {tab === "personagens" && filteredCharacters.length === 0 && (
              <p className="py-8 text-center text-sm text-white/80">
                Nenhum personagem encontrado.
              </p>
            )}
            {tab === "pranchas" && filteredBoards.length === 0 && (
              <p className="py-8 text-center text-sm text-white/80">
                Nenhuma prancha encontrada.
              </p>
            )}
          </div>
        </div>
      )}

      {gridCollapsed && <div className="flex-1" />}

      {/* Tabs */}
      <div className="shrink-0 border-t border-white/10 bg-[#152a45] pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1">
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-0.5 px-1">
          {(
            [
              { id: "personagens" as const, label: "Personagens", badge: 1 },
              { id: "pranchas" as const, label: "Pranchas", count: boardCount },
              { id: "melhorias" as const, label: "Melhorias", locked: true },
              { id: "colecoes" as const, label: "Coleções", locked: true },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative flex flex-col items-center gap-0.5 rounded-t-xl px-1 py-2 text-[10px] font-black uppercase tracking-wide ${
                tab === t.id
                  ? "bg-sky-500/90 text-white ring-1 ring-white/40"
                  : "text-sky-100/70 hover:bg-white/5"
              }`}
            >
              <span className="relative flex h-6 items-center justify-center">
                {t.id === "personagens" ? (
                  <User size={18} />
                ) : t.id === "pranchas" ? (
                  <span
                    className="h-2.5 w-7 rounded-full border border-white/40"
                    style={{ backgroundColor: previewBoard.color }}
                  />
                ) : (
                  <Lock size={16} className="opacity-70" />
                )}
                {"badge" in t && t.badge != null && (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[9px] font-black">
                    {t.badge}
                  </span>
                )}
              </span>
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seleção"
            className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white/30 bg-rose-500 text-white shadow-[0_4px_0_#9f1239] active:translate-y-0.5 active:shadow-none"
          >
            <X size={22} strokeWidth={3} />
          </button>
        </div>
      </div>
    </div>
  );
}

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BOARDS, CHARACTERS } from "./config/assets";

const STORAGE_KEY = "infoplay-snowboard-loadout-v1";

interface LoadoutState {
  characterId: string;
  boardId: string;
  setCharacterId: (id: string) => void;
  setBoardId: (id: string) => void;
  nextCharacter: () => void;
  prevCharacter: () => void;
  nextBoard: () => void;
  prevBoard: () => void;
}

export const useSnowboardLoadout = create<LoadoutState>()(
  persist(
    (set, get) => ({
      characterId: CHARACTERS[0]!.id,
      boardId: BOARDS[0]!.id,

      setCharacterId: (id) => set({ characterId: id }),
      setBoardId: (id) => set({ boardId: id }),

      nextCharacter: () => {
        const { characterId } = get();
        const idx = CHARACTERS.findIndex((c) => c.id === characterId);
        const next = CHARACTERS[(idx + 1) % CHARACTERS.length]!;
        set({ characterId: next.id });
      },

      prevCharacter: () => {
        const { characterId } = get();
        const idx = CHARACTERS.findIndex((c) => c.id === characterId);
        const prev = CHARACTERS[(idx - 1 + CHARACTERS.length) % CHARACTERS.length]!;
        set({ characterId: prev.id });
      },

      nextBoard: () => {
        const { boardId } = get();
        const idx = BOARDS.findIndex((b) => b.id === boardId);
        const next = BOARDS[(idx + 1) % BOARDS.length]!;
        set({ boardId: next.id });
      },

      prevBoard: () => {
        const { boardId } = get();
        const idx = BOARDS.findIndex((b) => b.id === boardId);
        const prev = BOARDS[(idx - 1 + BOARDS.length) % BOARDS.length]!;
        set({ boardId: prev.id });
      },
    }),
    {
      name: STORAGE_KEY,
      // v2: o Explorador vira o rider de todo mundo uma vez (dá para trocar de volta)
      version: 2,
      migrate: (state, version) =>
        version < 2 ? { ...(state as LoadoutState), characterId: "rider-explorador" } : (state as LoadoutState),
    }
  )
);

export function useSelectedCharacter() {
  const characterId = useSnowboardLoadout((s) => s.characterId);
  return CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0]!;
}

export function useSelectedBoard() {
  const boardId = useSnowboardLoadout((s) => s.boardId);
  return BOARDS.find((b) => b.id === boardId) ?? BOARDS[0]!;
}

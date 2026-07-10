"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  useArenaMatchmaking,
} from "@/hooks/useArenaMatchmaking";
import type { DueloAceitoPayload } from "@/types/arena-duelo";

const PENDING_DUELO_KEY = "infoplay:pending-duelo-sala";

type DueloHandler = (sala: DueloAceitoPayload) => void;

interface ArenaMatchmakingContextValue {
  matchmaking: ReturnType<typeof useArenaMatchmaking>;
  registerDueloHandler: (handler: DueloHandler | null) => void;
  consumePendingDuelo: () => DueloAceitoPayload | null;
}

const ArenaMatchmakingContext = createContext<ArenaMatchmakingContextValue | null>(
  null
);

export function ArenaMatchmakingProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const supabase = createClient();
  const dueloHandlerRef = useRef<DueloHandler | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState("Aluno");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      const uid = data.user?.id ?? null;
      setUserId(uid);
      if (!uid) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("username, display_name")
        .eq("id", uid)
        .maybeSingle();
      setUserName(
        profile?.username
          ? `@${profile.username}`
          : profile?.display_name ?? "Aluno"
      );
    });
  }, [supabase]);

  const onDueloIniciado = useCallback(
    (sala: DueloAceitoPayload) => {
      if (dueloHandlerRef.current) {
        dueloHandlerRef.current(sala);
        return;
      }
      try {
        sessionStorage.setItem(PENDING_DUELO_KEY, JSON.stringify(sala));
      } catch {
        /* ignore */
      }
      router.push("/pratica/duelo");
    },
    [router]
  );

  const mm = useArenaMatchmaking(userId, userName, onDueloIniciado);

  const registerDueloHandler = useCallback((handler: DueloHandler | null) => {
    dueloHandlerRef.current = handler;
  }, []);

  const consumePendingDuelo = useCallback((): DueloAceitoPayload | null => {
    try {
      const raw = sessionStorage.getItem(PENDING_DUELO_KEY);
      if (!raw) return null;
      sessionStorage.removeItem(PENDING_DUELO_KEY);
      return JSON.parse(raw) as DueloAceitoPayload;
    } catch {
      return null;
    }
  }, []);

  const value: ArenaMatchmakingContextValue = {
    matchmaking: mm,
    registerDueloHandler,
    consumePendingDuelo,
  };

  return (
    <ArenaMatchmakingContext.Provider value={value}>
      {children}
    </ArenaMatchmakingContext.Provider>
  );
}

export function useArenaMatchmakingContext() {
  const ctx = useContext(ArenaMatchmakingContext);
  if (!ctx) {
    throw new Error(
      "useArenaMatchmakingContext must be used within ArenaMatchmakingProvider"
    );
  }
  return ctx;
}

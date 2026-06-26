"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  playCompleteSound,
  playCorrectSound,
  playIncorrectSound,
  playStreakSound,
  playTapSound,
  resumeAudioContext,
} from "@/lib/audio/sound-engine";

const STORAGE_KEY = "infoway-sounds-enabled";

interface SoundsContextValue {
  enabled: boolean;
  toggle: () => void;
  playCorrect: () => void;
  playIncorrect: () => void;
  playTap: () => void;
  playComplete: (perfect?: boolean) => void;
  playStreak: () => void;
}

const SoundsContext = createContext<SoundsContextValue | null>(null);

export function SoundsProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      setEnabled(stored === "true");
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, String(enabled));
  }, [enabled, hydrated]);

  const toggle = useCallback(() => {
    void resumeAudioContext();
    setEnabled((prev) => !prev);
  }, []);

  const playCorrect = useCallback(() => {
    if (!enabled) return;
    void playCorrectSound();
  }, [enabled]);

  const playIncorrect = useCallback(() => {
    if (!enabled) return;
    void playIncorrectSound();
  }, [enabled]);

  const playTap = useCallback(() => {
    if (!enabled) return;
    void playTapSound();
  }, [enabled]);

  const playComplete = useCallback(
    (perfect?: boolean) => {
      if (!enabled) return;
      void playCompleteSound(perfect);
    },
    [enabled]
  );

  const playStreak = useCallback(() => {
    if (!enabled) return;
    void playStreakSound();
  }, [enabled]);

  const value = useMemo(
    () => ({
      enabled,
      toggle,
      playCorrect,
      playIncorrect,
      playTap,
      playComplete,
      playStreak,
    }),
    [
      enabled,
      toggle,
      playCorrect,
      playIncorrect,
      playTap,
      playComplete,
      playStreak,
    ]
  );

  return (
    <SoundsContext.Provider value={value}>{children}</SoundsContext.Provider>
  );
}

export function useSounds(): SoundsContextValue {
  const ctx = useContext(SoundsContext);
  if (!ctx) {
    throw new Error("useSounds must be used within SoundsProvider");
  }
  return ctx;
}

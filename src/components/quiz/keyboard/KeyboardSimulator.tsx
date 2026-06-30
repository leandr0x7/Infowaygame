"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { KeyId, KeyboardPracticeConfig } from "@/lib/simulator/keyboard-types";
import { KEYBOARD_ROWS } from "@/lib/simulator/keyboard-layout";
import {
  checkKeyboardVictory,
  isModifierKey,
  isWrongKeyPress,
  nextExpectedKey,
} from "@/lib/simulator/keyboard-validator";
import { shakeError } from "@/lib/motion/presets";
import { MissionToast } from "@/components/quiz/windows/MissionToast";
import { PracticeSuccessOverlay } from "@/components/quiz/windows/PracticeSuccessOverlay";

interface KeyboardSimulatorProps {
  config: KeyboardPracticeConfig;
  onSuccess?: () => void;
}

function keyRowIndex(keyId: KeyId, rowIdx: number): string {
  return `${rowIdx}-${keyId}`;
}

export function KeyboardSimulator({ config, onSuccess }: KeyboardSimulatorProps) {
  const [sequence, setSequence] = useState<KeyId[]>([]);
  const [heldModifiers, setHeldModifiers] = useState<Set<KeyId>>(new Set());
  const [activeKey, setActiveKey] = useState<KeyId | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [errorHint, setErrorHint] = useState<string | null>(null);
  const victoryFired = useRef(false);

  const highlightSet = new Set(config.highlightKeys ?? config.expectedKeys);
  const nextKey = nextExpectedKey(sequence, config);

  useEffect(() => {
    if (victoryFired.current) return;
    if (checkKeyboardVictory(sequence, config)) {
      victoryFired.current = true;
      setCelebrating(true);
      const t = setTimeout(() => onSuccess?.(), 1800);
      return () => clearTimeout(t);
    }
  }, [sequence, config, onSuccess]);

  function triggerShake(message?: string) {
    setShaking(true);
    if (message) setErrorHint(message);
    setTimeout(() => {
      setShaking(false);
      setErrorHint(null);
    }, 600);
  }

  function handleKeyPress(keyId: KeyId) {
    if (celebrating || victoryFired.current) return;

    setActiveKey(keyId);

    if (isWrongKeyPress(keyId, sequence, config)) {
      triggerShake(
        nextKey
          ? `Essa não é a próxima tecla. Tente: ${formatKeyLabel(nextKey)}`
          : "Sequência incorreta. Leia a missão acima."
      );
      setTimeout(() => setActiveKey(null), 200);
      return;
    }

    if (isModifierKey(keyId) && config.expectedKeys.length > 1) {
      setHeldModifiers((prev) => new Set(prev).add(keyId));
    }

    const nextSequence = [...sequence, keyId];
    setSequence(nextSequence);

    if (!checkKeyboardVictory(nextSequence, config) && !isModifierKey(keyId)) {
      setHeldModifiers(new Set());
    }

    setTimeout(() => setActiveKey(null), 180);
  }

  function getKeyClasses(keyId: KeyId): string {
    const isTarget =
      highlightSet.has(keyId) &&
      (nextKey === null || nextKey === keyId || heldModifiers.has(keyId));
    const isPressed = activeKey === keyId || heldModifiers.has(keyId);
    const isNext = nextKey === keyId;

    const base =
      "relative flex min-h-[2.25rem] items-center justify-center rounded-md border text-[10px] font-semibold transition-all select-none touch-manipulation sm:min-h-[2.5rem] sm:text-xs";

    if (isPressed) {
      return `${base} border-[#58cc02] bg-[#58cc02]/30 text-white scale-95 shadow-inner`;
    }
    if (isNext) {
      return `${base} border-[#58cc02] bg-[#58cc02]/20 text-white animate-pulse ring-2 ring-[#58cc02]/50`;
    }
    if (isTarget) {
      return `${base} border-sky-400/60 bg-sky-500/15 text-sky-100`;
    }
    return `${base} border-white/15 bg-white/8 text-white/85 hover:border-white/35 hover:bg-white/15 active:scale-95`;
  }

  return (
    <div className="relative mx-auto w-full max-w-lg">
      <motion.div
        variants={shakeError}
        animate={shaking ? "shake" : undefined}
        className="relative overflow-hidden rounded-2xl border border-surface-border bg-gradient-to-b from-slate-800 to-slate-900 p-3 shadow-2xl sm:p-4"
      >
        <MissionToast mission={config.mission} hint={config.hint} />

        {errorHint && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-20 left-2 right-2 z-30 rounded-lg bg-red-500/90 px-3 py-1.5 text-center text-xs font-semibold text-white"
          >
            {errorHint}
          </motion.p>
        )}

        <div className="mt-16 space-y-1.5 sm:mt-14">
          {KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="flex gap-1">
              {row.map((keyDef, keyIdx) => (
                <button
                  key={keyRowIndex(keyDef.id, rowIdx) + keyIdx}
                  type="button"
                  style={{ flex: keyDef.flex ?? 1 }}
                  className={getKeyClasses(keyDef.id)}
                  onClick={() => handleKeyPress(keyDef.id)}
                  aria-label={keyDef.label}
                >
                  {keyDef.label}
                </button>
              ))}
            </div>
          ))}
        </div>

        {sequence.length > 0 && (
          <p className="mt-3 text-center text-[10px] text-white/50">
            Pressionado:{" "}
            <span className="font-mono text-white/80">
              {sequence.map(formatKeyLabel).join(" + ")}
            </span>
          </p>
        )}

        <PracticeSuccessOverlay active={celebrating} />
      </motion.div>
    </div>
  );
}

function formatKeyLabel(key: KeyId): string {
  switch (key) {
    case "Meta":
      return "Win";
    case "Control":
      return "Ctrl";
    case "CapsLock":
      return "Caps Lock";
    default:
      return key;
  }
}

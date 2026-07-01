"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Folder, FolderOpen, Globe, Trash2 } from "lucide-react";
import {
  checkVictory,
  createInitialState,
  simulatorReducer,
} from "@/lib/simulator/windows-engine";
import type { PracticeConfig } from "@/lib/simulator/types";
import { shakeError, feedbackSpring } from "@/lib/motion/presets";
import { MissionToast } from "./MissionToast";
import { Taskbar } from "./Taskbar";
import { StartMenu } from "./StartMenu";
import { DesktopIcon } from "./DesktopIcon";
import { ContextMenu } from "./ContextMenu";
import { PracticeSuccessOverlay } from "./PracticeSuccessOverlay";

const WALLPAPER: Record<string, string> = {
  default: "bg-gradient-to-br from-slate-800 via-blue-900 to-indigo-950",
  blue: "bg-gradient-to-br from-blue-700 via-sky-800 to-indigo-900",
  dark: "bg-gradient-to-br from-zinc-900 via-slate-900 to-black",
};

const LONG_PRESS_MS = 500;

interface WindowsSimulatorProps {
  config: PracticeConfig;
  onSuccess?: () => void;
}

export function WindowsSimulator({ config, onSuccess }: WindowsSimulatorProps) {
  const [state, dispatch] = useReducer(
    simulatorReducer,
    createInitialState(config.initialState)
  );
  const [celebrating, setCelebrating] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [errorHint, setErrorHint] = useState<string | null>(null);

  const desktopRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const victoryFired = useRef(false);

  useEffect(() => {
    if (victoryFired.current) return;
    if (checkVictory(state, config)) {
      victoryFired.current = true;
      setCelebrating(true);
      const t = setTimeout(() => onSuccess?.(), 1800);
      return () => clearTimeout(t);
    }
  }, [state, config, onSuccess]);

  function triggerShake(message?: string) {
    setShaking(true);
    if (message) setErrorHint(message);
    setTimeout(() => {
      setShaking(false);
      setErrorHint(null);
    }, 600);
  }

  function clearLongPress() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }

  function handleDesktopLongPress(relativeX: number, relativeY: number) {
    dispatch({
      type: "OPEN_CONTEXT_MENU",
      x: relativeX,
      y: relativeY,
      target: "desktop",
    });
  }

  function handleDesktopPointerDown(e: React.PointerEvent) {
    if (e.target !== e.currentTarget) return;
    clearLongPress();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = desktopRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    longPressTimer.current = setTimeout(() => {
      handleDesktopLongPress(x, y);
    }, LONG_PRESS_MS);
  }

  function handleDesktopPointerUp(e: React.PointerEvent) {
    clearLongPress();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function handleContextAction(actionId: string) {
    switch (actionId) {
      case "new_folder":
        dispatch({ type: "CREATE_FOLDER" });
        if (!config.victory.all.some((r) => r.field === "folderCreated")) {
          triggerShake("Essa não é a ação da missão. Leia o objetivo acima.");
        }
        break;
      case "empty_recycle":
        dispatch({ type: "EMPTY_RECYCLE_BIN" });
        if (!config.victory.all.some((r) => r.field === "recycleBinEmpty")) {
          triggerShake("Essa não é a ação da missão. Leia o objetivo acima.");
        }
        break;
    }
  }

  function handleOpenExcel() {
    dispatch({ type: "OPEN_EXCEL" });
    if (!config.victory.all.some((r) => r.field === "excelOpened")) {
      triggerShake("Excel aberto, mas a missão pede outra ação.");
    }
  }

  function handleOpenWord() {
    dispatch({ type: "OPEN_WORD" });
    if (!config.victory.all.some((r) => r.field === "wordOpened")) {
      triggerShake("Word aberto, mas a missão pede outra ação.");
    }
  }

  function handleOpenPowerPoint() {
    dispatch({ type: "OPEN_POWERPOINT" });
    if (!config.victory.all.some((r) => r.field === "powerpointOpened")) {
      triggerShake("PowerPoint aberto, mas a missão pede outra ação.");
    }
  }

  function handleToggleStart() {
    dispatch({ type: "TOGGLE_START_MENU" });
  }

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <motion.div
        variants={shakeError}
        animate={shaking ? "shake" : undefined}
        className={`relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl ${WALLPAPER[state.wallpaper] ?? WALLPAPER.default}`}
      >
        <MissionToast
          mission={config.mission}
          hint={config.noVisualHints ? undefined : config.hint}
        />

        {errorHint && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute top-20 left-2 right-2 z-30 rounded-lg bg-red-500/90 px-3 py-1.5 text-center text-xs font-semibold text-white"
          >
            {errorHint}
          </motion.p>
        )}

        <div
          ref={desktopRef}
          className="absolute inset-0 bottom-11 touch-none select-none"
          onPointerDown={handleDesktopPointerDown}
          onPointerUp={handleDesktopPointerUp}
          onPointerCancel={handleDesktopPointerUp}
        >
          <DesktopIcon
            id="documents"
            label="Documentos"
            icon={FolderOpen}
            defaultX={16}
            defaultY={80}
            constraintsRef={desktopRef}
            onLongPress={(x, y) =>
              dispatch({
                type: "OPEN_CONTEXT_MENU",
                x,
                y,
                target: "documents",
              })
            }
          />

          <DesktopIcon
            id="recycle"
            label="Lixeira"
            icon={Trash2}
            defaultX={16}
            defaultY={160}
            dimmed={state.recycleBinEmpty}
            badge={state.recycleBinEmpty ? "✓" : undefined}
            constraintsRef={desktopRef}
            onLongPress={(x, y) =>
              dispatch({
                type: "OPEN_CONTEXT_MENU",
                x,
                y,
                target: "recycle_bin",
              })
            }
          />

          <DesktopIcon
            id="browser"
            label="Microsoft Edge"
            icon={Globe}
            defaultX={16}
            defaultY={240}
            constraintsRef={desktopRef}
          />

          {state.folderCreated && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className="absolute z-10 flex w-[72px] flex-col items-center gap-1"
              style={{ left: 100, top: 80 }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-400/20 border border-yellow-400/40">
                <Folder size={26} className="text-yellow-300" />
              </div>
              <span className="text-[10px] font-medium text-white">
                Nova pasta
              </span>
            </motion.div>
          )}

          {state.excelOpened && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={feedbackSpring}
              className="absolute left-1/2 top-1/3 z-20 w-[75%] -translate-x-1/2 rounded-lg border border-white/20 bg-[#217346] p-3 shadow-xl"
            >
              <p className="text-xs font-bold text-white">Microsoft Excel</p>
              <p className="mt-1 text-[10px] text-white/70">
                Planilha em branco — Pronto para usar!
              </p>
            </motion.div>
          )}

          {state.wordOpened && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={feedbackSpring}
              className="absolute left-1/2 top-1/3 z-20 w-[75%] -translate-x-1/2 rounded-lg border border-white/20 bg-[#2B579A] p-3 shadow-xl"
            >
              <p className="text-xs font-bold text-white">Microsoft Word</p>
              <p className="mt-1 text-[10px] text-white/70">
                Documento em branco — Pronto para digitar!
              </p>
            </motion.div>
          )}

          {state.powerpointOpened && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={feedbackSpring}
              className="absolute left-1/2 top-1/3 z-20 w-[75%] -translate-x-1/2 rounded-lg border border-white/20 bg-[#B7472A] p-3 shadow-xl"
            >
              <p className="text-xs font-bold text-white">Microsoft PowerPoint</p>
              <p className="mt-1 text-[10px] text-white/70">
                Apresentação em branco — Pronto para criar slides!
              </p>
            </motion.div>
          )}

          {state.contextMenu && (
            <ContextMenu
              x={state.contextMenu.x}
              y={state.contextMenu.y}
              target={state.contextMenu.target}
              onAction={handleContextAction}
              onClose={() => dispatch({ type: "CLOSE_CONTEXT_MENU" })}
            />
          )}
        </div>

        <StartMenu
          open={state.startMenuOpen}
          onOpenExcel={handleOpenExcel}
          onOpenWord={handleOpenWord}
          onOpenPowerPoint={handleOpenPowerPoint}
          onClose={() => dispatch({ type: "CLOSE_START_MENU" })}
        />

        <Taskbar
          startMenuOpen={state.startMenuOpen}
          onToggleStart={handleToggleStart}
        />

        <PracticeSuccessOverlay active={celebrating} />
      </motion.div>
    </div>
  );
}

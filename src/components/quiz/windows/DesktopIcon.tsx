"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { squashStretch } from "@/lib/motion/presets";

interface DesktopIconProps {
  id: string;
  label: string;
  icon: LucideIcon;
  defaultX: number;
  defaultY: number;
  dimmed?: boolean;
  badge?: string;
  onTap?: () => void;
  onLongPress?: (x: number, y: number) => void;
  constraintsRef: React.RefObject<HTMLElement | null>;
}

const LONG_PRESS_MS = 500;

export function DesktopIcon({
  label,
  icon: Icon,
  defaultX,
  defaultY,
  dimmed,
  badge,
  onTap,
  onLongPress,
  constraintsRef,
}: DesktopIconProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTriggered = useRef(false);
  const iconRef = useRef<HTMLDivElement>(null);

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function handlePointerDown(e: React.PointerEvent) {
    longPressTriggered.current = false;
    if (!onLongPress) return;

    e.currentTarget.setPointerCapture(e.pointerId);

    const rect = iconRef.current?.getBoundingClientRect();
    const parent = constraintsRef.current?.getBoundingClientRect();
    if (!rect || !parent) return;

    const x = rect.left - parent.left + rect.width / 2;
    const y = rect.top - parent.top;

    timerRef.current = setTimeout(() => {
      longPressTriggered.current = true;
      onLongPress(x, y);
    }, LONG_PRESS_MS);
  }

  function handlePointerUp(e: React.PointerEvent) {
    clearTimer();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!longPressTriggered.current && onTap) {
      onTap();
    }
  }

  return (
    <motion.div
      ref={iconRef}
      drag
      dragConstraints={constraintsRef}
      dragElastic={0.12}
      dragMomentum={false}
      initial={{ x: defaultX, y: defaultY }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      {...squashStretch}
      className={`absolute z-10 flex w-[72px] flex-col items-center gap-1 touch-none select-none ${
        dimmed ? "opacity-50" : ""
      }`}
    >
      <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 backdrop-blur-sm border border-white/15 shadow-md">
        <Icon size={26} className="text-white" strokeWidth={1.75} />
        {badge && (
          <span className="absolute -right-1 -top-1 rounded-full bg-[#58cc02] px-1.5 text-[9px] font-bold text-white">
            {badge}
          </span>
        )}
      </div>
      <span className="max-w-[72px] text-center text-[10px] font-medium leading-tight text-white drop-shadow-sm line-clamp-2">
        {label}
      </span>
    </motion.div>
  );
}

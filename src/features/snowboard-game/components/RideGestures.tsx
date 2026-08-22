"use client";

import { useRef } from "react";
import {
  releaseManeuverFromUI,
  triggerManeuverFromUI,
} from "../maneuverBridge";

const SWIPE_Y = 58;
const TAP_MAX = 16;
const DOUBLE_MS = 280;

/**
 * Gestos na área de jogo: puxar para trás = freio; toque duplo = pulo (extra).
 * Pulo principal e rebolada ficam nos botões Esq/Dir (`ManeuverPad`).
 * Ignora botões `[data-maneuver]`.
 */
export function RideGestures() {
  const start = useRef<{ x: number; y: number } | null>(null);
  const braking = useRef(false);
  const moved = useRef(false);
  const lastTap = useRef(0);

  const ignore = (target: EventTarget | null) =>
    (target as HTMLElement | null)?.closest?.("[data-maneuver]");

  const endBrake = () => {
    if (!braking.current) return;
    braking.current = false;
    releaseManeuverFromUI("brake");
  };

  return (
    <div
      className="pointer-events-auto absolute inset-0 z-[15] touch-none"
      onPointerDown={(e) => {
        if (ignore(e.target)) return;
        start.current = { x: e.clientX, y: e.clientY };
        moved.current = false;
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const dx = e.clientX - start.current.x;
        const dy = e.clientY - start.current.y;
        if (Math.hypot(dx, dy) > TAP_MAX) moved.current = true;
        if (dy > SWIPE_Y && Math.abs(dy) > Math.abs(dx) * 1.2) {
          if (!braking.current) {
            braking.current = true;
            triggerManeuverFromUI("brake");
          }
        }
      }}
      onPointerUp={(e) => {
        if (ignore(e.target) && !braking.current) {
          start.current = null;
          return;
        }
        if (braking.current) {
          endBrake();
          start.current = null;
          lastTap.current = 0;
          return;
        }
        const origin = start.current;
        start.current = null;
        if (!origin) return;
        const dist = Math.hypot(e.clientX - origin.x, e.clientY - origin.y);
        if (moved.current || dist > TAP_MAX) return;
        const now = performance.now();
        if (now - lastTap.current < DOUBLE_MS) {
          triggerManeuverFromUI("jump_tap");
          lastTap.current = 0;
        } else {
          lastTap.current = now;
        }
      }}
      onPointerCancel={() => {
        endBrake();
        start.current = null;
      }}
      onPointerLeave={(e) => {
        if (e.buttons === 0) return;
        endBrake();
        start.current = null;
      }}
    />
  );
}

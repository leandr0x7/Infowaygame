"use client";

import { motion } from "framer-motion";
import { useMemo, type CSSProperties } from "react";

/** Paleta InfoPlay — verde, ouro, accent, ciano. */
const COLORS = [
  "#58cc02",
  "#46a302",
  "#f0c14a",
  "#ffd54a",
  "#9d8df1",
  "#7c6be0",
  "#5eead4",
  "#fbbf24",
] as const;

type PieceShape = "chip" | "diamond" | "spark" | "dot" | "bar";

interface ConfettiProps {
  count?: number;
  active?: boolean;
}

function pieceStyle(
  shape: PieceShape,
  size: number,
  color: string
): CSSProperties {
  const base: CSSProperties = {
    position: "absolute",
    backgroundColor: color,
    boxShadow: `0 0 8px ${color}55`,
  };

  switch (shape) {
    case "diamond":
      return {
        ...base,
        width: size,
        height: size,
        borderRadius: 2,
        transform: "rotate(45deg)",
      };
    case "spark":
      return {
        ...base,
        width: size * 0.35,
        height: size * 1.4,
        borderRadius: 999,
        clipPath:
          "polygon(50% 0%, 65% 35%, 100% 50%, 65% 65%, 50% 100%, 35% 65%, 0% 50%, 35% 35%)",
      };
    case "dot":
      return {
        ...base,
        width: size * 0.7,
        height: size * 0.7,
        borderRadius: "50%",
      };
    case "bar":
      return {
        ...base,
        width: size * 1.6,
        height: size * 0.35,
        borderRadius: 2,
      };
    default:
      return {
        ...base,
        width: size,
        height: size * 0.55,
        borderRadius: 3,
      };
  }
}

/**
 * Celebração estilo recompensa de jogo (queda com gravidade + sway),
 * não o burst radial genérico de confete de festa.
 */
export function Confetti({ count = 40, active = true }: ConfettiProps) {
  const pieces = useMemo(() => {
    const shapes: PieceShape[] = ["chip", "diamond", "spark", "dot", "bar"];
    return Array.from({ length: count }).map((_, i) => {
      const fromLeft = Math.random() < 0.5;
      return {
        id: i,
        startX: (Math.random() - 0.5) * 320,
        driftX: (Math.random() - 0.5) * 160 + (fromLeft ? 40 : -40),
        endY: 280 + Math.random() * 420,
        rotate: (Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 540),
        delay: Math.random() * 0.55,
        duration: 1.8 + Math.random() * 1.4,
        color: COLORS[i % COLORS.length],
        size: 7 + Math.random() * 9,
        shape: shapes[i % shapes.length],
        sway: 12 + Math.random() * 28,
      };
    });
  }, [count]);

  if (!active) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
    >
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{
            opacity: 0,
            x: p.startX,
            y: -40,
            rotate: 0,
            scale: 0.6,
          }}
          animate={{
            opacity: [0, 1, 1, 0],
            x: [
              p.startX,
              p.startX + p.driftX * 0.35,
              p.startX + p.driftX + p.sway,
              p.startX + p.driftX,
            ],
            y: [-40, p.endY * 0.35, p.endY * 0.75, p.endY],
            rotate: [0, p.rotate * 0.4, p.rotate],
            scale: [0.6, 1.05, 1, 0.85],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.22, 0.61, 0.36, 1],
            times: [0, 0.2, 0.7, 1],
          }}
          style={{
            ...pieceStyle(p.shape, p.size, p.color),
            left: "50%",
            top: 0,
            marginLeft: -p.size / 2,
          }}
        />
      ))}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";
import { Star } from "@/lib/icons/game";

interface SparkleBurstProps {
  active?: boolean;
}

export function SparkleBurst({ active = true }: SparkleBurstProps) {
  const particles = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        id: i,
        angle: (i / 12) * 360,
        distance: 40 + Math.random() * 30,
        delay: Math.random() * 0.1,
        size: 10 + Math.random() * 8,
      })),
    []
  );

  if (!active) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
    >
      {particles.map((p) => {
        const rad = (p.angle * Math.PI) / 180;
        const x = Math.cos(rad) * p.distance;
        const y = Math.sin(rad) * p.distance;

        return (
          <motion.div
            key={p.id}
            initial={{ opacity: 1, x: 0, y: 0, scale: 0 }}
            animate={{ opacity: 0, x, y, scale: 1.2, rotate: 180 }}
            transition={{ duration: 0.6, delay: p.delay, ease: "easeOut" }}
            className="absolute text-yellow-300"
            style={{ width: p.size, height: p.size }}
          >
            <Star size={p.size} fill="currentColor" />
          </motion.div>
        );
      })}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Rocket } from "@/lib/icons/game";
import { Card } from "@/components/ui/Card";

interface ModuleCardProps {
  subtitulo: string;
  titulo: string;
  progressPercent: number;
  moduloOrdem?: number;
}

export function ModuleCard({
  subtitulo,
  titulo,
  progressPercent,
  moduloOrdem,
}: ModuleCardProps) {
  const bannerLabel =
    moduloOrdem !== undefined ? `Módulo ${moduloOrdem + 1}` : subtitulo;

  const rocketLit = progressPercent >= 25;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <Card className="mb-6 bg-gradient-to-br from-accent/20 to-surface-elevated border-accent/30 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <motion.div
          className="absolute top-3 right-4 z-10"
          animate={
            rocketLit
              ? {
                  y: [0, -4, 0],
                  rotate: [0, -8, 4, 0],
                }
              : { opacity: 0.35 }
          }
          transition={
            rocketLit
              ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
              : undefined
          }
        >
          <Rocket
            size={28}
            className={
              rocketLit
                ? "text-orange-400"
                : "text-muted"
            }
            fill={rocketLit ? "rgba(251, 146, 60, 0.35)" : "none"}
            style={
              rocketLit
                ? {
                    filter:
                      "drop-shadow(0 0 6px rgba(251, 146, 60, 0.7))",
                  }
                : undefined
            }
          />
        </motion.div>
        <p className="text-xs text-accent font-bold uppercase tracking-widest mb-1">
          {bannerLabel}
        </p>
        <h2 className="text-lg font-bold text-foreground mb-3">{titulo}</h2>
        {moduloOrdem !== undefined && subtitulo && (
          <p className="text-xs text-muted -mt-2 mb-3">{subtitulo}</p>
        )}
        <div className="h-2.5 rounded-full bg-surface-border overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-accent to-accent-hover"
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          />
        </div>
        <p className="text-xs text-muted mt-1.5">{progressPercent}% concluído</p>
      </Card>
    </motion.div>
  );
}

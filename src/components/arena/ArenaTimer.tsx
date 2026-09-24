"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Timer } from "@/lib/icons/game";
import { safeArenaTempoMax } from "@/lib/gamification/arena-scoring";

interface ArenaTimerProps {
  maxSeg: number;
  running: boolean;
  onExpire: () => void;
  resetKey: number | string;
  elapsedAtStartMs?: number;
}

export function ArenaTimer({
  maxSeg,
  running,
  onExpire,
  resetKey,
  elapsedAtStartMs = 0,
}: ArenaTimerProps) {
  const limit = safeArenaTempoMax(maxSeg);
  const startElapsed = Math.max(0, elapsedAtStartMs);
  const [elapsed, setElapsed] = useState(startElapsed);
  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    setElapsed(startElapsed);
    expiredRef.current = false;
  }, [resetKey, startElapsed]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now() - startElapsed;
    const id = setInterval(() => {
      const ms = Date.now() - start;
      setElapsed(ms);
      if (ms >= limit * 1000 && !expiredRef.current) {
        expiredRef.current = true;
        clearInterval(id);
        onExpireRef.current();
      }
    }, 50);
    return () => clearInterval(id);
  }, [running, limit, resetKey, startElapsed]);

  const remaining = Math.max(0, limit - elapsed / 1000);
  const pct = limit > 0 ? (remaining / limit) * 100 : 0;
  const urgent = remaining <= 5;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className={`flex items-center gap-1 font-semibold ${urgent ? "text-red-400" : "text-muted"}`}>
          <Timer size={14} />
          {Math.ceil(remaining)}s
        </span>
        <span className="text-muted">máx {limit}s</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-border">
        <motion.div
          className={`h-full ${urgent ? "bg-red-500" : "bg-accent"}`}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.05 }}
        />
      </div>
    </div>
  );
}

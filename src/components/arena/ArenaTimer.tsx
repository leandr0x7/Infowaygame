"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Timer } from "@/lib/icons/game";

interface ArenaTimerProps {
  maxSeg: number;
  running: boolean;
  onExpire: () => void;
  resetKey: number;
}

export function ArenaTimer({ maxSeg, running, onExpire, resetKey }: ArenaTimerProps) {
  const [elapsed, setElapsed] = useState(0);
  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    setElapsed(0);
    expiredRef.current = false;
  }, [resetKey]);

  useEffect(() => {
    if (!running) return;
    const start = Date.now();
    const id = setInterval(() => {
      const ms = Date.now() - start;
      setElapsed(ms);
      if (ms >= maxSeg * 1000 && !expiredRef.current) {
        expiredRef.current = true;
        clearInterval(id);
        onExpireRef.current();
      }
    }, 50);
    return () => clearInterval(id);
  }, [running, maxSeg, resetKey]);

  const remaining = Math.max(0, maxSeg - elapsed / 1000);
  const pct = (remaining / maxSeg) * 100;
  const urgent = remaining <= 5;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className={`flex items-center gap-1 font-semibold ${urgent ? "text-red-400" : "text-muted"}`}>
          <Timer size={14} />
          {Math.ceil(remaining)}s
        </span>
        <span className="text-muted">máx {maxSeg}s</span>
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

"use client";



import { motion } from "framer-motion";

import { Flame } from "lucide-react";

import { streakFlameState } from "@/lib/gamification/streak";



interface StreakFlameProps {

  streak?: number;

  ultimoDiaAtivo?: string | null;

  size?: "sm" | "lg";

  className?: string;

  showMessage?: boolean;

}



function FlameIcon({

  color,

  fill,

  scale,

  iconSize,

  glow,

}: {

  color: string;

  fill: string;

  scale: number;

  iconSize: number;

  glow?: string;

}) {

  return (

    <motion.div

      animate={{ scale: [scale, scale * 1.08, scale] }}

      transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}

    >

      <Flame

        size={iconSize}

        className={color}

        fill={fill}

        style={glow ? { filter: glow } : undefined}

      />

    </motion.div>

  );

}



export function StreakFlame({

  streak = 0,

  ultimoDiaAtivo = null,

  size = "lg",

  className = "",

  showMessage = true,

}: StreakFlameProps) {

  const { state, blueScale, orangeScale, message } = streakFlameState(

    streak,

    ultimoDiaAtivo

  );

  const iconSize = size === "lg" ? 56 : 24;

  const smallIcon = size === "lg" ? 36 : 16;



  const blueActive = state !== "inactive";

  const orangeLit = state === "at_risk";



  return (

    <div className={`relative inline-flex flex-col items-center justify-center ${className}`}>

      <div className="relative inline-flex items-end justify-center gap-1">

        {blueActive && (

          <motion.div

            className="absolute inset-0 rounded-full bg-sky-500/25 blur-xl"

            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.45] }}

            transition={{ duration: 1.6, repeat: Infinity }}

          />

        )}

        {orangeLit && (

          <motion.div

            className="absolute inset-0 rounded-full bg-orange-500/30 blur-lg"

            animate={{ scale: [1, 1.3, 1.1], opacity: [0.5, 0.85, 0.55] }}

            transition={{ duration: 1.2, repeat: Infinity }}

          />

        )}



        <FlameIcon

          color={blueActive ? "text-sky-400" : "text-muted"}

          fill={blueActive ? "#38bdf8" : "none"}

          scale={blueScale}

          iconSize={Math.round(iconSize * blueScale)}

          glow={

            blueActive

              ? "drop-shadow(0 0 8px rgba(56, 189, 248, 0.85))"

              : undefined

          }

        />



        <FlameIcon

          color={orangeLit ? "text-orange-400" : "text-muted/60"}

          fill={orangeLit ? "#f97316" : "none"}

          scale={orangeScale}

          iconSize={Math.round(smallIcon * orangeScale)}

          glow={

            orangeLit

              ? "drop-shadow(0 0 6px rgba(251, 146, 60, 0.8))"

              : undefined

          }

        />

      </div>



      {streak > 0 && size === "lg" && (

        <motion.span

          initial={{ opacity: 0, y: 6 }}

          animate={{ opacity: 1, y: 0 }}

          className="mt-2 text-xs font-bold text-sky-300"

        >

          {streak} {streak === 1 ? "dia" : "dias"}

        </motion.span>

      )}



      {showMessage && size === "lg" && message && (

        <p className="mt-1 max-w-[220px] text-center text-[11px] text-muted leading-snug">

          {message}

        </p>

      )}

    </div>

  );

}



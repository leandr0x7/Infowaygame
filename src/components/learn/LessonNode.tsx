"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Lock, Star, RefreshCw, Trophy, Gift, Clock } from "@/lib/icons/game";
import {
  bounceIn,
  pulseCurrent,
  shake,
  squashStretch,
} from "@/lib/motion/presets";
import type { LicaoComProgresso, LicaoTipo } from "@/types/database";

interface LessonNodeProps {
  licao: LicaoComProgresso;
  isCurrent?: boolean;
  ringProgress?: number;
}

function nodeIcon(tipo: LicaoTipo, status: LicaoComProgresso["status"]) {
  if (status === "completed") return Check;
  switch (tipo) {
    case "boss":
      return Trophy;
    case "review":
      return RefreshCw;
    default:
      return Star;
  }
}

function nodeSize(tipo: LicaoTipo) {
  return tipo === "boss" ? "h-[4.5rem] w-[4.5rem]" : "h-16 w-16";
}

function ProgressRing({
  size,
  progress,
  isBoss,
}: {
  size: number;
  progress: number;
  isBoss: boolean;
}) {
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  return (
    <svg
      width={size}
      height={size}
      className="absolute inset-0 -m-1.5 pointer-events-none"
      aria-hidden
    >
      <defs>
        <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent)" />
          <stop offset="50%" stopColor="var(--jogo)" />
          <stop offset="100%" stopColor="#f1d18d" />
        </linearGradient>
        <linearGradient id="ring-gradient-boss" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
      </defs>
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--surface-border)"
        strokeWidth={stroke}
        opacity={0.4}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={isBoss ? "url(#ring-gradient-boss)" : "url(#ring-gradient)"}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

export function LessonNode({
  licao,
  isCurrent,
  ringProgress = 0.75,
}: LessonNodeProps) {
  const router = useRouter();
  const [shaking, setShaking] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tapping, setTapping] = useState(false);
  const { status, tipo } = licao;
  const isBoss = tipo === "boss";
  const comingSoon = Boolean(licao.comingSoon);
  const Icon = nodeIcon(tipo, status);
  const sizeClass = nodeSize(tipo);
  const ringSize = isBoss ? 92 : 76;

  const baseClass = `relative flex ${sizeClass} items-center justify-center rounded-full border-[3px]`;

  function handleLockedClick() {
    setShaking(true);
    setShowTooltip(true);
    setTimeout(() => setShaking(false), 500);
    setTimeout(() => setShowTooltip(false), 2500);
  }

  function handleAvailableClick(e: React.MouseEvent) {
    e.preventDefault();
    setTapping(true);
    setTimeout(() => {
      router.push(`/quiz/${licao.id}`);
    }, 180);
  }

  const nodeInner = () => {
    if (status === "completed") {
      return (
        <motion.div
          whileHover={{ scale: 1.08 }}
          {...squashStretch}
          className="relative"
        >
          <div
            className={`${baseClass} bg-gradient-to-br from-yellow-400 to-amber-500 border-yellow-300 shadow-lg shadow-yellow-400/30`}
          >
            <Check size={isBoss ? 32 : 28} className="text-white" strokeWidth={3} />
          </div>
          <span
            className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-background bg-sky-500 text-white shadow-md"
            title="Pode revisar"
            aria-hidden
          >
            <RefreshCw size={12} strokeWidth={2.5} />
          </span>
        </motion.div>
      );
    }

    if (status === "available") {
      const accentClass = isBoss
        ? "bg-gradient-to-br from-amber-500 to-orange-600 border-amber-300 shadow-lg shadow-amber-500/40"
        : "bg-accent border-accent shadow-lg shadow-accent/40";

      return (
        <div className="relative">
          {isCurrent && (
            <ProgressRing
              size={ringSize}
              progress={ringProgress}
              isBoss={isBoss}
            />
          )}
          <motion.div
            whileHover={{ scale: 1.08 }}
            {...squashStretch}
            animate={
              tapping
                ? { scaleX: 1.12, scaleY: 0.88 }
                : isCurrent
                  ? "pulse"
                  : undefined
            }
            variants={isCurrent ? pulseCurrent : undefined}
            className={`${baseClass} ${accentClass}`}
          >
            {isBoss ? (
              <Gift size={32} className="text-white" fill="white" fillOpacity={0.3} />
            ) : (
              <Icon
                size={28}
                className="text-white"
                fill={tipo === "lesson" ? "white" : undefined}
              />
            )}
          </motion.div>
        </div>
      );
    }

    return (
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        variants={shake}
        animate={shaking ? "shake" : undefined}
        onClick={handleLockedClick}
        className={`${baseClass} bg-surface-elevated border-surface-border ${
          comingSoon ? "border-dashed" : "opacity-60"
        } cursor-not-allowed`}
        aria-label={comingSoon ? "Disponível em breve" : "Lição bloqueada"}
      >
        {comingSoon ? (
          <Clock size={isBoss ? 26 : 22} className="text-muted" />
        ) : (
          <Lock size={isBoss ? 26 : 22} className="text-muted" />
        )}
      </motion.button>
    );
  };

  const content = (
    <motion.div
      variants={bounceIn}
      className="relative flex flex-col items-center gap-2"
    >
      {showTooltip && status === "locked" && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute -top-10 z-10 whitespace-nowrap rounded-lg bg-surface-elevated border border-surface-border px-3 py-1.5 text-xs shadow-lg"
        >
          {comingSoon ? "Disponível em breve" : "Complete a lição anterior"}
        </motion.div>
      )}
      <div
        className={`flex flex-col items-center gap-2 ${
          comingSoon ? "opacity-40" : ""
        }`}
      >
        {nodeInner()}
        <span
          className={`text-xs text-center max-w-[120px] line-clamp-2 ${
            comingSoon
              ? "text-muted"
              : status === "available"
                ? "text-foreground font-semibold"
                : status === "completed"
                  ? "text-yellow-400/90 font-medium"
                  : "text-muted"
          }`}
        >
          {licao.titulo}
        </span>
        {comingSoon && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">
            Disponível em breve
          </span>
        )}
        {isBoss && status !== "locked" && !comingSoon && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
            Desafio
          </span>
        )}
        {status === "completed" && !isBoss && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-400/90">
            Revisar
          </span>
        )}
      </div>
    </motion.div>
  );

  if (status === "available") {
    return (
      <a
        href={`/quiz/${licao.id}`}
        onClick={handleAvailableClick}
        className="block cursor-pointer py-1"
      >
        {content}
      </a>
    );
  }

  if (status === "completed") {
    return (
      <a href={`/quiz/${licao.id}`} className="block py-1">
        {content}
      </a>
    );
  }

  return <div className="py-1">{content}</div>;
}

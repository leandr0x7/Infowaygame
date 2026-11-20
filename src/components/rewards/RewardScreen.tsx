"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coins, Timer, Zap } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { Confetti } from "./Confetti";
import { TreasureChest } from "./TreasureChest";
import { StreakFlame } from "./StreakFlame";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { bounceIn } from "@/lib/motion/presets";
import {
  formatQuizTempo,
  getSpeedMessage,
  type SpeedMessage,
} from "@/lib/quiz/speed-messages";

interface RewardScreenProps {
  acertos: number;
  total: number;
  xpGanho: number;
  /** Moedas ganhas na lição (20 na 1ª conclusão). */
  moedasGanhas?: number;
  onContinue: () => void;
  continueLabel?: string;
  streak?: number;
  /** Só na 1ª jogada do dia que contou ofensiva */
  showFlame?: boolean;
  revisao?: boolean;
  /** Duração da sessão em ms (trilha). */
  tempoMs?: number;
}

function mensagem(
  percent: number,
  revisao: boolean
): { titulo: string; sub: string; tone: "perfect" | "good" | "ok" | "low" | "review" } {
  if (revisao) {
    return {
      titulo: "Revisão concluída",
      sub: "Bom reforçar a memória — desta vez sem XP novo.",
      tone: "review",
    };
  }
  if (percent === 100)
    return {
      titulo: "Gabaritou!",
      sub: "Todas as respostas certas. Trilha dominada.",
      tone: "perfect",
    };
  if (percent >= 70)
    return {
      titulo: "Mandou bem",
      sub: "Você está dominando o conteúdo.",
      tone: "good",
    };
  if (percent >= 40)
    return {
      titulo: "Bom esforço",
      sub: "Continue praticando para melhorar.",
      tone: "ok",
    };
  return {
    titulo: "Quase lá",
    sub: "Revise e tente de novo — você consegue.",
    tone: "low",
  };
}

/** Estrelas da lição: 1 (≥40%), 2 (≥70%), 3 (gabarito). */
function estrelasDaLicao(percent: number): number {
  return percent === 100 ? 3 : percent >= 70 ? 2 : percent >= 40 ? 1 : 0;
}

const ESTRELA = "M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z";

function Estrela({ ganha, i }: { ganha: boolean; i: number }) {
  const centro = i === 1;
  const tam = centro ? 76 : 58;
  const atraso = 0.35 + i * 0.32;
  return (
    <div className={`relative ${centro ? "-mt-4" : "mt-2"}`} style={{ width: tam, height: tam }}>
      {/* encaixe vazio */}
      <svg viewBox="0 0 24 24" className="absolute inset-0" aria-hidden>
        <path d={ESTRELA} fill="#1e293b" stroke="#334155" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
      {ganha && (
        <>
          <motion.svg
            viewBox="0 0 24 24"
            className="absolute inset-0 drop-shadow-[0_4px_10px_rgba(250,204,21,0.55)]"
            initial={{ scale: 2.6, rotate: -40, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ delay: atraso, type: "spring", stiffness: 420, damping: 16 }}
            aria-hidden
          >
            <path d={ESTRELA} fill="#facc15" stroke="#a16207" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M12 5.5l1.8 3.8 3.6.5" fill="none" stroke="#fef9c3" strokeWidth="1.3" strokeLinecap="round" />
          </motion.svg>
          {/* anel de impacto do carimbo */}
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-yellow-300"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1.7, opacity: [0, 0.9, 0] }}
            transition={{ delay: atraso + 0.08, duration: 0.5 }}
          />
        </>
      )}
    </div>
  );
}

/** Faixa "Lição concluída" + estrelas carimbando uma a uma. */
function ResultSeal({ percent, revisao }: { percent: number; revisao: boolean }) {
  const n = estrelasDaLicao(percent);
  return (
    <div className="flex flex-col items-center gap-4">
      <motion.div
        initial={{ y: -40, scaleX: 0.2, opacity: 0 }}
        animate={{ y: 0, scaleX: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        className="relative"
      >
        <svg viewBox="0 0 260 44" className="h-11 w-[260px]" aria-hidden>
          <path d="M0 10 H22 V40 H0 L10 25 Z" fill={revisao ? "#334155" : "#3f6212"} />
          <path d="M260 10 H238 V40 H260 L250 25 Z" fill={revisao ? "#334155" : "#3f6212"} />
          <rect x="16" y="2" width="228" height="34" rx="4" fill={revisao ? "#475569" : "var(--jogo)"} stroke={revisao ? "#334155" : "var(--jogo-escuro)"} strokeWidth="2" />
          <rect x="22" y="6" width="216" height="4" rx="2" fill="#fff" opacity="0.25" />
        </svg>
        <span className="absolute inset-x-0 top-[7px] text-center font-game text-lg uppercase leading-none tracking-wide text-white drop-shadow">
          {revisao ? "Revisão feita" : "Lição concluída"}
        </span>
      </motion.div>
      {!revisao && (
        <div className="flex items-start justify-center gap-2" aria-label={`${n} de 3 estrelas`}>
          {[0, 1, 2].map((i) => (
            <Estrela key={i} i={i} ganha={i < n} />
          ))}
        </div>
      )}
    </div>
  );
}

function SpeedBanner({ speed }: { speed: SpeedMessage }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -28, scale: 0.7, rotate: -6 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 16, delay: 1.9 }}
        className={`relative flex w-full max-w-xs flex-col items-center gap-0.5 overflow-hidden rounded-2xl border px-4 py-3 ${speed.accentClass}`}
      >
        <motion.span
          aria-hidden
          initial={{ x: "-120%" }}
          animate={{ x: "120%" }}
          transition={{ duration: 0.7, delay: 2.05, ease: "easeOut" }}
          className="pointer-events-none absolute inset-y-0 w-1/3 skew-x-[-20deg] bg-white/15"
        />
        <div className="flex items-center gap-1.5">
          <Zap size={16} className="shrink-0" />
          <span className="text-sm font-black uppercase tracking-wide">
            {speed.label}
          </span>
        </div>
        <p className="text-xs font-medium opacity-90">{speed.frase}</p>
      </motion.div>
    </AnimatePresence>
  );
}

export function RewardScreen({
  acertos,
  total,
  xpGanho,
  moedasGanhas = 0,
  onContinue,
  continueLabel = "Continuar",
  streak,
  showFlame = false,
  revisao = false,
  tempoMs,
}: RewardScreenProps) {
  const [chestOpened, setChestOpened] = useState(false);
  const percent = total > 0 ? Math.round((acertos / total) * 100) : 0;
  const tempo = tempoMs != null && tempoMs > 0 ? tempoMs : null;
  const speed =
    !revisao && tempo != null
      ? getSpeedMessage(tempo, total, percent)
      : null;

  const msg = mensagem(percent, revisao);
  const showConfetti = !revisao && percent >= 70;
  const celebrateStreak = showFlame && streak !== undefined && streak > 0;

  if (!chestOpened) {
    return (
      <div className="relative flex flex-col items-center">
        {showConfetti && <Confetti count={52} />}
        <TreasureChest
          xpGanho={xpGanho}
          moedasGanhas={moedasGanhas}
          acertos={acertos}
          total={total}
          perfect={percent === 100 && !revisao}
          onOpenComplete={() => setChestOpened(true)}
        />
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center gap-6 py-8 text-center">
      {showConfetti && <Confetti count={36} />}

      {celebrateStreak ? (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className="mb-2"
        >
          <StreakFlame streak={streak} size="lg" />
        </motion.div>
      ) : null}

      <ResultSeal percent={percent} revisao={revisao} />

      <div>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, type: "spring" }}
          className="mb-1 font-game text-2xl uppercase"
        >
          {msg.titulo}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="text-muted"
        >
          {msg.sub}
        </motion.p>
      </div>

      {speed ? <SpeedBanner speed={speed} /> : null}

      <motion.div
        variants={{ hidden: {}, visible: { transition: { delayChildren: 1.4, staggerChildren: 0.14 } } }}
        initial="hidden"
        animate="visible"
        className="flex w-full max-w-sm flex-wrap justify-center gap-2 [&>*]:min-w-[4.6rem]"
      >
        <motion.div
          variants={bounceIn}
          className="flex-1 rounded-2xl border border-surface-border border-t-[3px] border-t-amber-400 bg-[var(--fundo-card)] py-4"
        >
          <Zap size={20} className="mx-auto mb-1 text-amber-300" />
          <div className="text-xl font-black text-accent">
            {xpGanho > 0 ? (
              <>
                +<AnimatedCounter value={xpGanho} pulseOnChange />
              </>
            ) : (
              <span className="text-muted">0</span>
            )}
          </div>
          <div className="text-[10px] uppercase text-muted">
            {revisao ? "Sem XP" : "XP"}
          </div>
        </motion.div>
        <motion.div
          variants={bounceIn}
          className="flex-1 rounded-2xl border border-surface-border border-t-[3px] border-t-[var(--jogo)] bg-[var(--fundo-card)] py-4"
        >
          <div className="text-xl font-black tabular-nums">{percent}%</div>
          <div className="text-[10px] uppercase text-muted">Acertos</div>
        </motion.div>
        {moedasGanhas > 0 ? (
          <motion.div
            variants={bounceIn}
            className="flex-1 rounded-2xl border border-surface-border border-t-[3px] border-t-yellow-400 bg-[var(--fundo-card)] py-4"
          >
            <Coins size={20} className="mx-auto mb-1" />
            <div className="text-xl font-black tabular-nums text-yellow-300">+{moedasGanhas}</div>
            <div className="text-[10px] uppercase text-muted">Moedas</div>
          </motion.div>
        ) : null}
        {tempo != null ? (
          <motion.div
            variants={bounceIn}
            className="flex-1 rounded-2xl border border-surface-border border-t-[3px] border-t-sky-400 bg-[var(--fundo-card)] py-4"
          >
            <Timer size={20} className="mx-auto mb-1 text-sky-300" />
            <div className="text-xl font-black tabular-nums">
              {formatQuizTempo(tempo)}
            </div>
            <div className="text-[10px] uppercase text-muted">Tempo</div>
          </motion.div>
        ) : null}
        {celebrateStreak ? (
          <motion.div
            variants={bounceIn}
            className="flex-1 rounded-2xl border border-surface-border border-t-[3px] border-t-orange-500 bg-[var(--fundo-card)] py-4"
          >
            <div className="mb-1 flex justify-center">
              <StreakFlame streak={streak} size="sm" showMessage={false} />
            </div>
            <div className="text-[10px] uppercase text-muted">Ofensiva</div>
          </motion.div>
        ) : null}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2 }}
        className="w-full"
      >
        <Button variant="duolingo" size="lg" fullWidth onClick={onContinue}>
          {continueLabel}
        </Button>
      </motion.div>
    </div>
  );
}

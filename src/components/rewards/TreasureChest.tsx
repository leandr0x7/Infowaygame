"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, MotionConfig, useAnimationControls } from "framer-motion";
import { useSounds } from "@/contexts/SoundsContext";
import { Coins, Zap, Trophy } from "@/lib/icons/game";

interface TreasureChestProps {
  xpGanho: number;
  moedasGanhas?: number;
  acertos: number;
  total: number;
  /** Toca o som de gabarito ao abrir */
  perfect?: boolean;
  onOpenComplete: () => void;
}

/** Toques para arrombar o cadeado (o último abre). */
const TOQUES = 3;

type Phase = "queda" | "fechado" | "aberto";

/** Moedas que saltam do baú: ângulo, força e giro fixos (sem Math.random no render). */
const MOEDAS = Array.from({ length: 16 }, (_, i) => {
  const lado = i % 2 ? 1 : -1;
  const abre = 20 + ((i * 37) % 110);
  return {
    x: lado * abre,
    pico: 110 + ((i * 53) % 90),
    cai: 40 + ((i * 29) % 60),
    giro: lado * (360 + ((i * 71) % 360)),
    atraso: 0.04 * i,
    tam: 14 + (i % 3) * 3,
  };
});

function Moeda({ tam }: { tam: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 20 20" aria-hidden>
      <circle cx="10" cy="10" r="9" fill="#f5b70a" stroke="#a16207" strokeWidth="1.5" />
      <circle cx="10" cy="10" r="5.5" fill="none" stroke="#fde68a" strokeWidth="1.5" />
      <path d="M6 6 L8 4" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

/** Corpo do baú (madeira, cintas de metal, rebites). */
function CorpoBau({ brilho }: { brilho: number }) {
  return (
    <svg viewBox="0 0 160 76" className="absolute bottom-0 left-0 h-[76px] w-[160px]" aria-hidden>
      <defs>
        <linearGradient id="bau-madeira" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8691f" />
          <stop offset="1" stopColor="#6e3a0e" />
        </linearGradient>
        <linearGradient id="bau-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#a67c00" />
          <stop offset="0.5" stopColor="#fde68a" />
          <stop offset="1" stopColor="#a67c00" />
        </linearGradient>
      </defs>
      <rect x="4" y="2" width="152" height="70" rx="8" fill="url(#bau-madeira)" stroke="#4a2608" strokeWidth="3" />
      {[22, 40, 58].map((y) => (
        <line key={y} x1="10" y1={y} x2="150" y2={y} stroke="#4a2608" strokeOpacity="0.45" strokeWidth="2" />
      ))}
      {/* cintas verticais */}
      {[24, 124].map((x) => (
        <g key={x}>
          <rect x={x} y="2" width="12" height="70" fill="url(#bau-metal)" stroke="#6b4a00" strokeWidth="1.5" />
          {[12, 36, 60].map((y) => (
            <circle key={y} cx={x + 6} cy={y} r="2" fill="#6b4a00" />
          ))}
        </g>
      ))}
      {/* borda de cima (onde a luz vaza) */}
      <rect x="4" y="0" width="152" height="6" rx="3" fill="url(#bau-metal)" stroke="#6b4a00" strokeWidth="1.5" />
      <rect x="12" y="0" width="136" height="2" rx="1" fill="#fff7cc" opacity={brilho} />
      {/* sombra no chão */}
      <ellipse cx="80" cy="75" rx="70" ry="2" fill="#000" opacity="0.25" />
    </svg>
  );
}

/** Tampa abaulada — gira pela dobradiça (borda de baixo). */
function TampaBau() {
  return (
    <svg viewBox="0 0 160 58" className="h-[58px] w-[160px]" aria-hidden>
      <defs>
        <linearGradient id="bau-tampa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9862e" />
          <stop offset="1" stopColor="#8a4a12" />
        </linearGradient>
      </defs>
      <path d="M4 56 L4 26 Q4 4 40 4 L120 4 Q156 4 156 26 L156 56 Z" fill="url(#bau-tampa)" stroke="#4a2608" strokeWidth="3" />
      <path d="M14 20 Q20 10 44 10 L116 10" fill="none" stroke="#ffd59a" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      {[24, 124].map((x) => (
        <rect key={x} x={x} y="4" width="12" height="52" fill="url(#bau-metal)" stroke="#6b4a00" strokeWidth="1.5" />
      ))}
      <rect x="4" y="48" width="152" height="8" fill="url(#bau-metal)" stroke="#6b4a00" strokeWidth="1.5" />
    </svg>
  );
}

function Cadeado() {
  return (
    <svg viewBox="0 0 28 34" className="h-[34px] w-[28px]" aria-hidden>
      <path d="M7 15 V10 a7 7 0 0 1 14 0 V15" fill="none" stroke="#6b4a00" strokeWidth="4" />
      <rect x="2" y="14" width="24" height="19" rx="4" fill="#facc15" stroke="#6b4a00" strokeWidth="2" />
      <circle cx="14" cy="22" r="3" fill="#6b4a00" />
      <rect x="12.6" y="23" width="2.8" height="6" rx="1" fill="#6b4a00" />
    </svg>
  );
}

export function TreasureChest({ xpGanho, moedasGanhas = 0, acertos, total, perfect = false, onOpenComplete }: TreasureChestProps) {
  const { playTap, playComplete } = useSounds();
  const [phase, setPhase] = useState<Phase>("queda");
  const [toques, setToques] = useState(0);
  const bau = useAnimationControls();

  // Entrada: cai do alto, amassa ao bater no chão e volta
  useEffect(() => {
    let vivo = true;
    void (async () => {
      await bau.start({ y: [-260, 0], rotate: [-8, 0], transition: { duration: 0.45, ease: "easeIn" } });
      await bau.start({ scaleY: [1, 0.78, 1.08, 1], scaleX: [1, 1.16, 0.95, 1], transition: { duration: 0.45 } });
      if (vivo) setPhase("fechado");
    })();
    return () => {
      vivo = false;
    };
  }, [bau]);

  // Enquanto fechado, o baú dá pulinhos de tempos em tempos
  useEffect(() => {
    if (phase !== "fechado") return;
    const id = window.setInterval(() => {
      void bau.start({ y: [0, -10, 0, -4, 0], rotate: [0, -3, 3, -1, 0], transition: { duration: 0.6 } });
    }, 2600);
    return () => window.clearInterval(id);
  }, [phase, bau]);

  function tocar() {
    if (phase !== "fechado") return;
    const n = toques + 1;
    setToques(n);
    if (n < TOQUES) {
      playTap();
      const forca = 4 + n * 4;
      void bau.start({
        x: [0, -forca, forca, -forca * 0.6, forca * 0.6, 0],
        rotate: [0, -forca * 0.6, forca * 0.6, 0],
        scaleY: [1, 0.9, 1.04, 1],
        transition: { duration: 0.35 },
      });
      return;
    }
    setPhase("aberto");
    playComplete(perfect);
    void bau.start({ scaleY: [0.82, 1.1, 1], scaleX: [1.12, 0.96, 1], y: [6, -8, 0], transition: { duration: 0.45 } });
    window.setTimeout(onOpenComplete, 2300);
  }

  const aberto = phase === "aberto";
  // A luz pela fresta cresce a cada toque
  const fresta = aberto ? 1 : 0.35 + (toques / TOQUES) * 0.65;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[360px] w-full flex-col items-center justify-end gap-6 overflow-hidden pb-6 pt-16">
        {/* Halo de fundo */}
        <motion.div
          aria-hidden
          animate={{ opacity: aberto ? 0.9 : 0.25 + toques * 0.12, scale: aberto ? 1.6 : 1 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute bottom-24 h-48 w-48 rounded-full bg-amber-400/30 blur-3xl"
        />

        {/* Feixe de luz subindo do baú */}
        <AnimatePresence>
          {aberto && (
            <motion.div
              aria-hidden
              initial={{ scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: [0, 1, 0.55] }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              style={{ originY: 1 }}
              className="pointer-events-none absolute bottom-[110px] h-[340px] w-28 bg-gradient-to-t from-amber-200/90 via-yellow-100/30 to-transparent blur-md"
            />
          )}
        </AnimatePresence>

        {/* Onda de choque */}
        <AnimatePresence>
          {aberto && (
            <motion.div
              aria-hidden
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 3, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="pointer-events-none absolute bottom-[86px] h-24 w-24 rounded-full border-4 border-amber-200"
            />
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={tocar}
          disabled={phase !== "fechado"}
          aria-label={`Abrir baú de recompensas (${TOQUES - toques} toques)`}
          className="relative z-10 cursor-pointer disabled:cursor-default"
        >
          <motion.div animate={bau} style={{ originY: 1 }} className="relative h-[130px] w-[160px]" >
            {/* Brilho de dentro (aparece com a tampa aberta) */}
            <motion.div
              aria-hidden
              initial={false}
              animate={{ opacity: aberto ? 1 : 0 }}
              className="absolute left-3 right-3 top-[44px] h-8 rounded-full bg-yellow-100 blur-md"
            />
            <CorpoBau brilho={fresta} />

            {/* Raios escapando pela fresta enquanto fechado */}
            {!aberto && (
              <motion.div
                aria-hidden
                animate={{ opacity: [fresta * 0.4, fresta, fresta * 0.4] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="pointer-events-none absolute left-4 right-4 top-[46px] h-3 rounded-full bg-yellow-200 blur-[6px]"
              />
            )}

            {/* Tampa: salta para cima e tomba para trás na dobradiça da esquerda */}
            <motion.div
              initial={false}
              animate={aberto ? { y: [0, -46, -4], x: [0, -4, -6], rotate: [0, -48, -34] } : { y: 0, x: 0, rotate: 0 }}
              transition={{ duration: 0.6, times: [0, 0.5, 1], ease: "easeOut" }}
              style={{ originX: 0.05, originY: 1 }}
              className="absolute left-0 top-0"
            >
              <TampaBau />
            </motion.div>

            {/* Cadeado: treme a cada toque e voa longe ao abrir */}
            <AnimatePresence>
              {!aberto && (
                <motion.div
                  key={`cadeado-${toques}`}
                  initial={toques ? { rotate: -18 } : false}
                  animate={{ rotate: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 8 }}
                  exit={{ x: 90, y: [-40, -70, 120], rotate: 540, opacity: [1, 1, 0], transition: { duration: 0.8, ease: "easeOut" } }}
                  className="absolute left-1/2 top-[40px] z-20 -ml-[14px]"
                  style={{ originY: 0 }}
                >
                  <Cadeado />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Moedas saltando com gravidade */}
            {aberto &&
              MOEDAS.map((m, i) => (
                <motion.div
                  key={i}
                  aria-hidden
                  initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
                  animate={{
                    x: [0, m.x * 0.55, m.x],
                    y: [0, -m.pico, -m.pico + m.cai + 150],
                    rotate: m.giro,
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 1.2, delay: 0.1 + m.atraso, ease: "linear", times: [0, 0.45, 1] }}
                  className="pointer-events-none absolute left-[72px] top-[48px] z-30"
                >
                  <Moeda tam={m.tam} />
                </motion.div>
              ))}
          </motion.div>
        </motion.button>

        {/* Recompensas saem do baú e ficam na tela */}
        <div className="flex h-12 items-center gap-3">
          {aberto ? (
            [
              { k: "xp", icone: <Zap size={16} />, txt: `+${xpGanho} XP`, cls: "border-amber-400/50 text-amber-300" },
              { k: "ac", icone: <Trophy size={16} />, txt: `${acertos}/${total}`, cls: "border-[#58cc02]/50 text-[#7ee03a]" },
              ...(moedasGanhas > 0
                ? [{ k: "mo", icone: <Coins size={16} />, txt: `+${moedasGanhas}`, cls: "border-yellow-400/50 text-yellow-300" }]
                : []),
            ].map((r, i) => (
              <motion.div
                key={r.k}
                initial={{ y: -110, scale: 0.3, opacity: 0 }}
                animate={{ y: 0, scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.55 + i * 0.18 }}
                className={`flex items-center gap-1.5 rounded-xl border-2 bg-[var(--fundo-card)] px-4 py-2 text-base font-black shadow-lg ${r.cls}`}
              >
                {r.icone}
                {r.txt}
              </motion.div>
            ))
          ) : phase === "fechado" ? (
            <div className="flex flex-col items-center gap-2">
              <motion.p
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.6, repeat: Infinity }}
                className="text-sm font-black uppercase tracking-widest text-amber-300"
              >
                {toques === 0 ? "Toque para abrir" : "Mais um pouco!"}
              </motion.p>
              <div className="flex gap-1.5" aria-hidden>
                {Array.from({ length: TOQUES }, (_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-6 rounded-full transition-colors ${i < toques ? "bg-amber-300" : "bg-white/15"}`}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </MotionConfig>
  );
}

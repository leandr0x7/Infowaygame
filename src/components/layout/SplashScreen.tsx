"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const SPLASH_SESSION_KEY = "infoplay-entry-splash-seen";
/** Cursos de fundo claro pintam o splash com a cor do curso (logo é branca). */
const APP_BG = "var(--fundo-logo, var(--background, #12122b))";

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"
      style={{ backgroundColor: APP_BG }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      <motion.img
        src="/logo-infoplay.png"
        alt="InfoPlay"
        className="h-32 w-32 object-contain md:h-48 md:w-48"
        // Direto na animação — sem pausa com logo estática no centro
        initial={{ scale: 0.4, opacity: 0.9, rotate: -50 }}
        animate={{
          scale: [0.4, 1.1, 1.25, 14],
          rotate: [-50, 220, 360, 360],
          opacity: [0.9, 1, 1, 0],
        }}
        transition={{
          duration: 1.75,
          times: [0, 0.32, 0.52, 1],
          ease: ["easeOut", "easeInOut", "easeIn"],
        }}
        onAnimationComplete={onAnimationComplete}
      />
    </motion.div>
  );
}

/** Splash de entrada do jogo — uma vez por aba/sessão do navegador. */
export function EntrySplash() {
  const [visible, setVisible] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(SPLASH_SESSION_KEY) === "1";
      setVisible(!seen);
    } catch {
      setVisible(true);
    }
  }, []);

  function finish() {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  // Enquanto lê a sessão: só o azul do app (sem logo parada).
  if (visible === null) {
    return (
      <div
        className="fixed inset-0 z-[100]"
        style={{ backgroundColor: APP_BG }}
        aria-hidden
      />
    );
  }

  return (
    <AnimatePresence>
      {visible ? <SplashScreen onAnimationComplete={finish} /> : null}
    </AnimatePresence>
  );
}

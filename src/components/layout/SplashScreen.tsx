"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const SPLASH_SESSION_KEY = "infoplay-entry-splash-seen";

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-background"
      style={{ backgroundColor: "#12122b" }}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: "easeInOut" }}
    >
      <motion.img
        src="/logo-infoplay.png"
        alt="InfoPlay"
        className="h-32 w-32 object-contain md:h-48 md:w-48"
        initial={{ scale: 0, opacity: 0, rotate: 0 }}
        animate={{
          scale: [0, 1, 1, 1, 15],
          rotate: [0, 0, 360, 360, 360],
          opacity: [0, 1, 1, 1, 0],
        }}
        transition={{
          duration: 3,
          times: [0, 0.3, 0.6, 0.8, 1],
          ease: "easeInOut",
        }}
        onAnimationComplete={onAnimationComplete}
      />
    </motion.div>
  );
}

/** Splash de entrada do jogo — uma vez por aba/sessão do navegador. */
export function EntrySplash() {
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const seen = sessionStorage.getItem(SPLASH_SESSION_KEY) === "1";
      setVisible(!seen);
    } catch {
      setVisible(true);
    }
    setReady(true);
  }, []);

  function finish() {
    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      /* ignore */
    }
    setVisible(false);
  }

  if (!ready) return null;

  return (
    <AnimatePresence>
      {visible ? <SplashScreen onAnimationComplete={finish} /> : null}
    </AnimatePresence>
  );
}

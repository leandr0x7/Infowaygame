import type { Variants, Transition } from "framer-motion";

export const springBounce: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 15,
};

export const feedbackSpring: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 20,
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

export const bounceIn: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: springBounce,
  },
};

export const elasticPopIn: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { type: "spring", stiffness: 500, damping: 15 },
  },
};

export const shake: Variants = {
  shake: {
    x: [0, -8, 8, -6, 6, -3, 3, 0],
    transition: { duration: 0.45 },
  },
};

/** 3 horizontal shakes in 0.2s — quiz wrong answer */
export const shakeError: Variants = {
  shake: {
    x: [0, -10, 10, -10, 10, -10, 0],
    transition: { duration: 0.2 },
  },
};

export const pulseRing: Variants = {
  pulse: {
    scale: [1, 1.08, 1],
    boxShadow: [
      "0 0 0 0 rgba(157, 141, 241, 0.5)",
      "0 0 0 12px rgba(157, 141, 241, 0)",
      "0 0 0 0 rgba(157, 141, 241, 0)",
    ],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

/** Current lesson node — scale 1.0 → 1.05 loop */
export const pulseCurrent: Variants = {
  pulse: {
    scale: [1, 1.05, 1],
    transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
  },
};

export const squashStretch = {
  whileTap: { scaleX: 1.1, scaleY: 0.88, transition: { duration: 0.1 } },
};

export const chestWiggle: Variants = {
  wiggle: {
    rotate: [-3, 3, -4, 4, -2, 2, 0],
    y: [0, -3, 0, -2, 0],
    transition: {
      duration: 1.1,
      repeat: Infinity,
      repeatDelay: 1.1,
      ease: "easeInOut",
    },
  },
};

export const slideInOut: Variants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 80 : -80,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({
    x: dir > 0 ? -80 : 80,
    opacity: 0,
  }),
};

export const scaleTap = {
  whileTap: { scale: 0.92 },
  whileHover: { scale: 1.05 },
};

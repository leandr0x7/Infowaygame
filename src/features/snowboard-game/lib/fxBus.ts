/**
 * Barramento de efeitos: quem pontua emite, um único componente desenha.
 * Fila curta pré-alocada — sem alocação por frame.
 */

export type Burst = { x: number; y: number; z: number; good: boolean; big: boolean };

const queue: Burst[] = [];

export function emitBurst(x: number, y: number, z: number, good: boolean, big = false) {
  if (queue.length < 16) queue.push({ x, y, z, good, big });
}

export function drainBursts(fn: (b: Burst) => void) {
  while (queue.length) fn(queue.shift()!);
}

let audio: AudioContext | null = null;

function tone(freqs: number[], type: OscillatorType, vol: number, step = 0.07) {
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    freqs.forEach((f, i) => {
      const osc = audio!.createOscillator();
      const g = audio!.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f, t + i * step);
      g.gain.setValueAtTime(vol, t + i * step);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18 + i * step);
      osc.connect(g).connect(audio!.destination);
      osc.start(t + i * step);
      osc.stop(t + 0.2 + i * step);
    });
  } catch {
    /* sem áudio: segue o jogo */
  }
}

export const sfx = {
  certo: () => tone([880, 1320], "triangle", 0.08),
  errado: () => tone([180, 95], "sawtooth", 0.06),
  fase: () => tone([660, 880, 1100, 1320], "triangle", 0.07, 0.09),
  salto: () => tone([300, 520], "sine", 0.05, 0.05),
  manobra: () => tone([523, 659, 784], "triangle", 0.05, 0.06),
};

/** Manobra: "live" enquanto está no ar; nota do pouso quando aterrissa. */
export type TrickEvent = {
  name: string;
  points: number;
  grade: "live" | "clean" | "shaky" | "slam";
};

let trickListener: ((t: TrickEvent) => void) | null = null;

export function emitTrick(t: TrickEvent) {
  trickListener?.(t);
}

export function onTrick(fn: ((t: TrickEvent) => void) | null) {
  trickListener = fn;
}

let splashListener: ((strength: number) => void) | null = null;

/** Respingo de neve na tela (pouso forte, queda, freio de lado). 0..1 */
export function emitSplash(strength: number) {
  splashListener?.(Math.max(0, Math.min(1, strength)));
}

export function onSplash(fn: ((strength: number) => void) | null) {
  splashListener = fn;
}

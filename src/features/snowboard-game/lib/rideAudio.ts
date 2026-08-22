/**
 * Áudio de ride — GMA Wonderlands `audio.yaml`
 */

export const AUDIO_MASTER = { all: 0.9, music: 0.65, sfx: 1 } as const;

export const SFX_INTERVAL = {
  loopWind: [0.0, 1.0, 0.1, 0.5] as const,
  loopSkiingFlying: [0.0, 0.5, 0.0, 0.0] as const,
  loopSkiingPist: [0.3, 0.5, 0.0, 0.9] as const,
  loopSkiingPowder: [0.3, 0.5, 0.0, 0.9] as const,
  loopTurning: [0.0, 0.5, 0.0, 0.5] as const,
  loopTurningBoost: [0.0, 0.5, 0.0, 0.1] as const,
  loopTurningDrift: [0.0, 0.5, 0.0, 0.2] as const,
  loopBreaking: [0, 1, 0, 1] as const,
} as const;

export const SFX_VOLUME = {
  windSpeed0: 0.15,
  windSpeed1: 0.15,
  windSpeed2: 0.25,
  landingSnowSuperSoft: 1.0,
  landingSnowSoft: 1.0,
  landingSnowMedium: 0.7,
  landingSnowHard: 0.7,
  landingPowderSoft: 0.5,
  landingPowderHard: 0.5,
  trick: 0.25,
} as const;

function clamp01(n: number) {
  return Math.max(0, Math.min(1, n));
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function sfxScale(n: number) {
  return n * AUDIO_MASTER.sfx * AUDIO_MASTER.all;
}

export function windVolume(speed01: number) {
  const lo = SFX_INTERVAL.loopWind[2];
  const hi = SFX_INTERVAL.loopWind[3];
  const base = lerp(lo, hi, clamp01(speed01));
  const tier =
    speed01 < 0.35
      ? SFX_VOLUME.windSpeed0
      : speed01 < 0.65
        ? SFX_VOLUME.windSpeed1
        : SFX_VOLUME.windSpeed2;
  return sfxScale(base * tier);
}

export function skiLoopVolume(speed01: number, airborne: boolean, powder: boolean) {
  if (airborne) {
    return sfxScale(
      lerp(SFX_INTERVAL.loopSkiingFlying[0], SFX_INTERVAL.loopSkiingFlying[1], clamp01(speed01)) *
        0.4
    );
  }
  const iv = powder ? SFX_INTERVAL.loopSkiingPowder : SFX_INTERVAL.loopSkiingPist;
  return sfxScale(lerp(iv[2], iv[3], clamp01((speed01 - iv[0]) / 0.45)) * clamp01(speed01 * 1.2));
}

export function turnLoopVolume(lean01: number, slip01: number, boost: boolean) {
  const iv = boost
    ? SFX_INTERVAL.loopTurningBoost
    : slip01 > 0.45
      ? SFX_INTERVAL.loopTurningDrift
      : SFX_INTERVAL.loopTurning;
  return sfxScale(lerp(iv[2], iv[3], clamp01(Math.max(lean01, slip01 * 0.85))));
}

export function brakeLoopVolume(brake01: number) {
  return sfxScale(lerp(SFX_INTERVAL.loopBreaking[2], SFX_INTERVAL.loopBreaking[3], clamp01(brake01)));
}

export type LandingGrade =
  | "super_soft"
  | "soft"
  | "medium"
  | "hard"
  | "powder_soft"
  | "powder_hard";

export function landingVolume(grade: LandingGrade) {
  const table: Record<LandingGrade, number> = {
    super_soft: SFX_VOLUME.landingSnowSuperSoft,
    soft: SFX_VOLUME.landingSnowSoft,
    medium: SFX_VOLUME.landingSnowMedium,
    hard: SFX_VOLUME.landingSnowHard,
    powder_soft: SFX_VOLUME.landingPowderSoft,
    powder_hard: SFX_VOLUME.landingPowderHard,
  };
  return sfxScale(table[grade]);
}

export function classifyLanding(impact01: number, powder: boolean): LandingGrade {
  if (powder) return impact01 > 0.55 ? "powder_hard" : "powder_soft";
  if (impact01 < 0.2) return "super_soft";
  if (impact01 < 0.4) return "soft";
  if (impact01 < 0.7) return "medium";
  return "hard";
}

type LoopSlot = {
  gain: GainNode;
  filter: BiquadFilterNode;
  source: AudioBufferSourceNode;
};

function makeNoiseBuffer(ctx: AudioContext) {
  const len = Math.floor(ctx.sampleRate * 2);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function startLoop(
  ctx: AudioContext,
  master: GainNode,
  buffer: AudioBuffer,
  type: BiquadFilterType,
  freq: number,
  q: number
): LoopSlot {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start();
  return { gain, filter, source };
}

export class RideAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private wind: LoopSlot | null = null;
  private ski: LoopSlot | null = null;
  private turn: LoopSlot | null = null;
  private brake: LoopSlot | null = null;
  private muted = false;
  private ready = false;

  async ensure() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.noise = makeNoiseBuffer(this.ctx);
    }
    if (this.ctx.state === "suspended") await this.ctx.resume();
    if (!this.ready && this.ctx && this.master && this.noise) {
      this.wind = startLoop(this.ctx, this.master, this.noise, "lowpass", 420, 0.5);
      this.ski = startLoop(this.ctx, this.master, this.noise, "bandpass", 900, 1.2);
      this.turn = startLoop(this.ctx, this.master, this.noise, "bandpass", 1400, 1.6);
      this.brake = startLoop(this.ctx, this.master, this.noise, "highpass", 1800, 0.8);
      this.ready = true;
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 1;
  }

  private setGain(slot: LoopSlot | null, target: number, dt: number) {
    if (!slot || !this.ctx) return;
    const cur = slot.gain.gain.value;
    const next = cur + (target - cur) * Math.min(1, dt * 8);
    slot.gain.gain.setTargetAtTime(Math.max(0, next), this.ctx.currentTime, 0.04);
  }

  tick(o: {
    speed01: number;
    lean01: number;
    slip01: number;
    brake01: number;
    airborne: boolean;
    powder: boolean;
    dt: number;
  }) {
    if (!this.ready || this.muted) return;
    this.setGain(this.wind, windVolume(o.speed01) * (o.airborne ? 1.35 : 1) * 0.55, o.dt);
    this.setGain(this.ski, skiLoopVolume(o.speed01, o.airborne, o.powder) * 0.4, o.dt);
    this.setGain(
      this.turn,
      o.airborne
        ? 0
        : turnLoopVolume(o.lean01, o.slip01, o.speed01 > 0.7 && o.lean01 > 0.4) * 0.5,
      o.dt
    );
    this.setGain(
      this.brake,
      o.airborne ? 0 : brakeLoopVolume(o.brake01) * 0.35,
      o.dt
    );
    if (this.wind && this.ctx) {
      this.wind.filter.frequency.setTargetAtTime(280 + o.speed01 * 520, this.ctx.currentTime, 0.08);
    }
    if (this.ski && this.ctx) {
      this.ski.filter.frequency.setTargetAtTime(o.powder ? 650 : 1100, this.ctx.currentTime, 0.1);
    }
  }

  playJump() {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.18);
    g.gain.setValueAtTime(sfxScale(0.12), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.22);
    this.burst(sfxScale(0.08), 0.12, 600);
  }

  playLanding(grade: LandingGrade) {
    if (!this.ctx || !this.master || this.muted) return;
    const vol = landingVolume(grade);
    const hard = grade === "hard" || grade === "powder_hard";
    this.burst(vol * (hard ? 0.22 : 0.12), hard ? 0.22 : 0.14, hard ? 400 : 700);
    if (!hard) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.15);
    g.gain.setValueAtTime(vol * 0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  playTrick() {
    if (!this.ctx || !this.master || this.muted) return;
    const t = this.ctx.currentTime;
    const vol = sfxScale(SFX_VOLUME.trick);
    [660, 880].forEach((f, i) => {
      const osc = this.ctx!.createOscillator();
      const g = this.ctx!.createGain();
      osc.type = "triangle";
      osc.frequency.value = f;
      g.gain.setValueAtTime(vol * 0.15, t + i * 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.2 + i * 0.05);
      osc.connect(g);
      g.connect(this.master!);
      osc.start(t + i * 0.05);
      osc.stop(t + 0.25 + i * 0.05);
    });
  }

  private burst(volume: number, duration: number, cutoff: number) {
    if (!this.ctx || !this.master || !this.noise) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cutoff;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.001, volume), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + duration + 0.02);
  }

  silenceLoops() {
    for (const slot of [this.wind, this.ski, this.turn, this.brake]) {
      if (slot && this.ctx) slot.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
  }

  dispose() {
    for (const slot of [this.wind, this.ski, this.turn, this.brake]) {
      try {
        slot?.source.stop();
      } catch {
        /* ok */
      }
    }
    this.ready = false;
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }
}

export const rideAudio = new RideAudioEngine();

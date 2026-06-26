let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

export async function resumeAudioContext(): Promise<void> {
  const ctx = getAudioContext();
  if (ctx?.state === "suspended") {
    await ctx.resume();
  }
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.25
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function playNoiseClick(ctx: AudioContext, startTime: number, volume = 0.08) {
  const bufferSize = Math.floor(ctx.sampleRate * 0.02);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 2000;
  source.buffer = buffer;
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.02);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(startTime);
  source.stop(startTime + 0.02);
}

async function withContext(fn: (ctx: AudioContext) => void): Promise<void> {
  await resumeAudioContext();
  const ctx = getAudioContext();
  if (!ctx) return;
  fn(ctx);
}

export async function playCorrectSound(): Promise<void> {
  await withContext((ctx) => {
    const t = ctx.currentTime;
    playTone(ctx, 523.25, t, 0.12, "sine", 0.22);
    playTone(ctx, 659.25, t + 0.1, 0.18, "sine", 0.22);
    playTone(ctx, 783.99, t + 0.2, 0.25, "sine", 0.2);
  });
}

export async function playIncorrectSound(): Promise<void> {
  await withContext((ctx) => {
    const t = ctx.currentTime;
    playTone(ctx, 180, t, 0.15, "sawtooth", 0.12);
    playTone(ctx, 140, t + 0.08, 0.25, "square", 0.1);
  });
}

export async function playTapSound(): Promise<void> {
  await withContext((ctx) => {
    playNoiseClick(ctx, ctx.currentTime);
    playTone(ctx, 800, ctx.currentTime, 0.03, "sine", 0.06);
  });
}

export async function playCompleteSound(perfect = false): Promise<void> {
  await withContext((ctx) => {
    const t = ctx.currentTime;
    const notes = perfect
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
      : [392, 523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      playTone(ctx, freq, t + i * 0.12, 0.2, "sine", perfect ? 0.2 : 0.18);
    });
    if (perfect) {
      playTone(ctx, 1567.98, t + 0.6, 0.35, "sine", 0.15);
    }
  });
}

export async function playStreakSound(): Promise<void> {
  await withContext((ctx) => {
    const t = ctx.currentTime;
    const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    arpeggio.forEach((freq, i) => {
      playTone(ctx, freq, t + i * 0.08, 0.15, "triangle", 0.18);
    });
    playTone(ctx, 2093, t + 0.55, 0.3, "sine", 0.12);
  });
}

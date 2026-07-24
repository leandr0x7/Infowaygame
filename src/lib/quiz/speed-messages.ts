/**
 * Mensagens de velocidade para sessões de trilha (padrão: 5 perguntas).
 * Limiares usam média por pergunta para funcionar se o total variar.
 */

export type SpeedTier = "relampago" | "raio" | "veloz" | "rapido";

export interface SpeedMessage {
  tier: SpeedTier;
  /** Título curto (ex.: Relâmpago) */
  label: string;
  /** Frase de impacto */
  frase: string;
  /** Cor Tailwind / estilo */
  accentClass: string;
}

/** Média máxima por pergunta (ms) para cada faixa — sessão de 5 ≈ 5× este valor. */
const AVG_MS: Record<SpeedTier, number> = {
  relampago: 6_000, // ≤ ~30s em 5 perguntas
  raio: 9_000, // ≤ ~45s
  veloz: 12_000, // ≤ ~60s
  rapido: 18_000, // ≤ ~90s
};

/** Mínimo de acerto (%) para soltar mensagem de velocidade (evita “rush” sem acerto). */
const MIN_PERCENT_FOR_SPEED = 60;

export function formatQuizTempo(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m <= 0) return `${s}s`;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Escolhe a mensagem de velocidade com base no tempo total e no nº de perguntas.
 * Retorna null se não for rápido o bastante ou se o aproveitamento for baixo.
 */
export function getSpeedMessage(
  tempoMs: number,
  totalQuestoes: number,
  percentAcertos: number
): SpeedMessage | null {
  if (tempoMs <= 0 || totalQuestoes <= 0) return null;
  if (percentAcertos < MIN_PERCENT_FOR_SPEED) return null;

  const avg = tempoMs / totalQuestoes;

  if (avg <= AVG_MS.relampago) {
    return {
      tier: "relampago",
      label: "Relâmpago",
      frase: "Que relâmpago! Velocidade absurda.",
      accentClass: "text-amber-300 border-amber-400/45 bg-amber-400/10",
    };
  }
  if (avg <= AVG_MS.raio) {
    return {
      tier: "raio",
      label: "Raio",
      frase: "Raio! Você voou nessa sessão.",
      accentClass: "text-sky-300 border-sky-400/45 bg-sky-400/10",
    };
  }
  if (avg <= AVG_MS.veloz) {
    return {
      tier: "veloz",
      label: "Que veloz!",
      frase: "Que veloz — ritmo de quem manda bem.",
      accentClass: "text-[#b8f06a] border-[#58cc02]/45 bg-[#58cc02]/10",
    };
  }
  if (avg <= AVG_MS.rapido) {
    return {
      tier: "rapido",
      label: "Rápido",
      frase: "Bom ritmo. Continua assim.",
      accentClass: "text-cyan-300 border-cyan-400/40 bg-cyan-400/10",
    };
  }
  return null;
}

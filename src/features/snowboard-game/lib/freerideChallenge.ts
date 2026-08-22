/**
 * Desafio freeride — GMA Wonderlands `freeride_challenge.yaml`
 * (assets/config/_decoded/freeride_challenge.yaml).
 *
 * Formato típico dos params:
 *   weight min max   → critério contínuo normalizado
 *   weight threshold → critério por razão/contagem (landings)
 */

export type ChallengeParam3 = {
  weight: number;
  min: number;
  max: number;
};

export type ChallengeParam2 = {
  weight: number;
  threshold: number;
};

/** base criterias */
export const FR_SPEED: ChallengeParam3 = { weight: 0.33, min: 15, max: 30 };
export const FR_SCORE_TOTAL: ChallengeParam3 = {
  weight: 0.33,
  min: 0,
  max: 450,
};
export const FR_DROP_TOTAL: ChallengeParam3 = { weight: 0.33, min: 0, max: 4 };

/** bonus criterias */
export const FR_BEST_SCORE: ChallengeParam3 = {
  weight: 0.1,
  min: 0,
  max: 4500,
};
export const FR_BEST_DROP: ChallengeParam3 = { weight: 0.1, min: 0, max: 90 };
export const FR_PERFECT_LANDINGS: ChallengeParam2 = {
  weight: 0.15,
  threshold: 0.2,
};
export const FR_GOOD_LANDINGS: ChallengeParam2 = {
  weight: 0.07,
  threshold: 0.2,
};
export const FR_POWER_TURNS: ChallengeParam3 = {
  weight: 0.1,
  min: 0,
  max: 0.2,
};
export const FR_BURSTS: ChallengeParam3 = { weight: 0.1, min: 0, max: 0.2 };

/** penalty criterias */
export const FR_HEAVY_LANDINGS: ChallengeParam2 = {
  weight: -0.15,
  threshold: 0.3,
};
export const FR_TERRIBLE_LANDINGS: ChallengeParam2 = {
  weight: -0.2,
  threshold: 0.3,
};
export const FR_BAD_LANDINGS: ChallengeParam2 = {
  weight: -0.05,
  threshold: 0.3,
};
export const FR_BAD_TRICKS: ChallengeParam2 = {
  weight: -0.2,
  threshold: 0.3,
};
export const FR_HALTS: ChallengeParam3 = {
  weight: -0.1,
  min: 0.2,
  max: 0.4,
};
export const FR_TOO_FEW_TURNS: ChallengeParam3 = {
  weight: -0.1,
  min: 0.1,
  max: 0,
};
export const FR_TOO_MANY_TURNS: ChallengeParam3 = {
  weight: -0.1,
  min: 2,
  max: 3,
};

/** Metas expostas na UI / hook */
export const CHALLENGE_GOALS = {
  /** Pontuação total alvo (scoretotal max) */
  scoreTarget: FR_SCORE_TOTAL.max,
  /** Melhor manobra alvo (bestscore max) */
  bestTrickTarget: FR_BEST_SCORE.max,
  /** Faixa de velocidade média (unidades GMA) */
  speedMin: FR_SPEED.min,
  speedMax: FR_SPEED.max,
  /** Nº de drops / big airs alvo */
  dropCountTarget: FR_DROP_TOTAL.max,
  /** Melhor drop alvo */
  bestDropTarget: FR_BEST_DROP.max,
  /** Razão mínima de pousos perfect/good para bônus cheio */
  perfectLandingRatio: FR_PERFECT_LANDINGS.threshold,
  goodLandingRatio: FR_GOOD_LANDINGS.threshold,
} as const;

export type FreerideChallengeStats = {
  /** Pontos totais da run (store score) */
  scoreTotal: number;
  /** Melhor raw de uma manobra (antes do mult de combo do store) */
  bestTrickScore: number;
  /** Velocidade média amostrada */
  avgSpeed: number;
  /** Amostras de velocidade */
  speedSamples: number;
  /** Somatório de speed (para média) */
  speedSum: number;
  /** Contagem de big airs (fly ≥ 1.5s) */
  dropTotal: number;
  /** Melhor “drop” (flyTime * 20, escala do yaml até 90) */
  bestDrop: number;
  landings: number;
  perfectLandings: number;
  goodLandings: number;
  heavyLandings: number;
  terribleLandings: number;
  badLandings: number;
  badTricks: number;
  /** Tempo parado / quase parado (s) */
  haltSec: number;
  /** Tempo total da run (s) */
  runSec: number;
  /** Fração de tempo em power-turn (steer alto) */
  powerTurnSec: number;
  /** Fração de tempo em burst (tuck/speed alta) */
  burstSec: number;
  /** Contagem de viradas significativas */
  turnCount: number;
};

export function blankChallengeStats(): FreerideChallengeStats {
  return {
    scoreTotal: 0,
    bestTrickScore: 0,
    avgSpeed: 0,
    speedSamples: 0,
    speedSum: 0,
    dropTotal: 0,
    bestDrop: 0,
    landings: 0,
    perfectLandings: 0,
    goodLandings: 0,
    heavyLandings: 0,
    terribleLandings: 0,
    badLandings: 0,
    badTricks: 0,
    haltSec: 0,
    runSec: 0,
    powerTurnSec: 0,
    burstSec: 0,
    turnCount: 0,
  };
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

/** Normaliza valor em [min,max] → 0…1 */
export function normRange(value: number, min: number, max: number) {
  if (max === min) return value >= max ? 1 : 0;
  if (max < min) {
    // intervalo invertido (ex.: toofewturns)
    return clamp01((min - value) / (min - max || 1));
  }
  return clamp01((value - min) / (max - min));
}

export function scoreParam3(p: ChallengeParam3, value: number) {
  return p.weight * normRange(value, p.min, p.max);
}

/** Razão / contagem: atinge weight cheio quando ratio ≥ threshold */
export function scoreParam2(p: ChallengeParam2, ratio: number) {
  if (p.threshold <= 0) return 0;
  return p.weight * clamp01(ratio / p.threshold);
}

export type ChallengeBreakdown = {
  speed: number;
  scoreTotal: number;
  dropTotal: number;
  bestScore: number;
  bestDrop: number;
  perfectLandings: number;
  goodLandings: number;
  powerTurns: number;
  bursts: number;
  heavyLandings: number;
  terribleLandings: number;
  badLandings: number;
  badTricks: number;
  halts: number;
  tooFewTurns: number;
  tooManyTurns: number;
};

export type ChallengeResult = {
  /** Soma ponderada (pode ser >1 com bônus; tipicamente ~0…1.5) */
  total: number;
  /** 0…1 clampado para UI */
  score01: number;
  /** 0–3 estrelas */
  stars: 0 | 1 | 2 | 3;
  grade: "S" | "A" | "B" | "C" | "D";
  breakdown: ChallengeBreakdown;
  goals: typeof CHALLENGE_GOALS;
};

export function evaluateFreerideChallenge(
  stats: FreerideChallengeStats
): ChallengeResult {
  const landings = Math.max(1, stats.landings);
  const perfectRatio = stats.perfectLandings / landings;
  const goodRatio = stats.goodLandings / landings;
  const heavyRatio = stats.heavyLandings / landings;
  const terribleRatio = stats.terribleLandings / landings;
  const badRatio = stats.badLandings / landings;
  const badTrickRatio = stats.badTricks / landings;

  const haltRatio =
    stats.runSec > 0.5 ? stats.haltSec / stats.runSec : 0;
  const powerTurnRatio =
    stats.runSec > 0.5 ? stats.powerTurnSec / stats.runSec : 0;
  const burstRatio =
    stats.runSec > 0.5 ? stats.burstSec / stats.runSec : 0;
  const turnsPerSec =
    stats.runSec > 0.5 ? stats.turnCount / stats.runSec : 0;

  const avgSpeed =
    stats.speedSamples > 0
      ? stats.speedSum / stats.speedSamples
      : stats.avgSpeed;

  const breakdown: ChallengeBreakdown = {
    speed: scoreParam3(FR_SPEED, avgSpeed),
    scoreTotal: scoreParam3(FR_SCORE_TOTAL, stats.scoreTotal),
    dropTotal: scoreParam3(FR_DROP_TOTAL, stats.dropTotal),
    bestScore: scoreParam3(FR_BEST_SCORE, stats.bestTrickScore),
    bestDrop: scoreParam3(FR_BEST_DROP, stats.bestDrop),
    perfectLandings: scoreParam2(FR_PERFECT_LANDINGS, perfectRatio),
    goodLandings: scoreParam2(FR_GOOD_LANDINGS, goodRatio),
    powerTurns: scoreParam3(FR_POWER_TURNS, powerTurnRatio),
    bursts: scoreParam3(FR_BURSTS, burstRatio),
    heavyLandings: scoreParam2(FR_HEAVY_LANDINGS, heavyRatio),
    terribleLandings: scoreParam2(FR_TERRIBLE_LANDINGS, terribleRatio),
    badLandings: scoreParam2(FR_BAD_LANDINGS, badRatio),
    badTricks: scoreParam2(FR_BAD_TRICKS, badTrickRatio),
    halts: scoreParam3(FR_HALTS, haltRatio),
    tooFewTurns: scoreParam3(FR_TOO_FEW_TURNS, turnsPerSec),
    tooManyTurns: scoreParam3(FR_TOO_MANY_TURNS, turnsPerSec),
  };

  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  const score01 = clamp01(total);

  let stars: 0 | 1 | 2 | 3 = 0;
  if (score01 >= 0.85) stars = 3;
  else if (score01 >= 0.65) stars = 2;
  else if (score01 >= 0.4) stars = 1;

  let grade: ChallengeResult["grade"] = "D";
  if (score01 >= 0.9) grade = "S";
  else if (score01 >= 0.75) grade = "A";
  else if (score01 >= 0.55) grade = "B";
  else if (score01 >= 0.35) grade = "C";

  return {
    total,
    score01,
    stars,
    grade,
    breakdown,
    goals: CHALLENGE_GOALS,
  };
}

/** Drop metric GMA-ish: flyTime(s) * 20 → escala até ~90 no yaml */
export function dropMetricFromFly(flyTime: number) {
  return Math.max(0, flyTime) * 20;
}

/** Estado mutável compartilhado (física + hook + HUD). */
let liveStats: FreerideChallengeStats = blankChallengeStats();
let lastEval: ChallengeResult | null = null;

export const challengeTracker = {
  reset() {
    liveStats = blankChallengeStats();
    lastEval = null;
  },
  getStats(): FreerideChallengeStats {
    return liveStats;
  },
  getLastResult(): ChallengeResult | null {
    return lastEval;
  },
  syncScore(score: number) {
    liveStats.scoreTotal = score;
  },
  recordSpeed(speed: number) {
    liveStats.speedSum += Math.max(0, speed);
    liveStats.speedSamples += 1;
    liveStats.avgSpeed = liveStats.speedSum / liveStats.speedSamples;
  },
  recordTick(
    dt: number,
    opts?: { speed?: number; steer?: number; tuck?: boolean }
  ) {
    liveStats.runSec += dt;
    const speed = opts?.speed ?? 0;
    if (speed < 1.2) liveStats.haltSec += dt;
    if (Math.abs(opts?.steer ?? 0) > 0.55) liveStats.powerTurnSec += dt;
    if (opts?.tuck || speed > 22) liveStats.burstSec += dt;
    const steer = Math.abs(opts?.steer ?? 0);
    if (steer > 0.35) liveStats.turnCount += dt * steer;
    if (opts?.speed !== undefined) this.recordSpeed(opts.speed);
  },
  noteLanding(opts: {
    quality: "perfect" | "good" | "bail";
    impact01: number;
    flyTime: number;
    rawPoints: number;
  }) {
    liveStats.landings += 1;
    const drop = dropMetricFromFly(opts.flyTime);
    if (opts.flyTime >= 1.5) liveStats.dropTotal += 1;
    if (drop > liveStats.bestDrop) liveStats.bestDrop = drop;
    if (opts.rawPoints > liveStats.bestTrickScore) {
      liveStats.bestTrickScore = opts.rawPoints;
    }
    if (opts.quality === "perfect") liveStats.perfectLandings += 1;
    else if (opts.quality === "good") liveStats.goodLandings += 1;
    else {
      if (opts.impact01 >= 0.85) liveStats.terribleLandings += 1;
      else if (opts.impact01 >= 0.65) liveStats.heavyLandings += 1;
      else liveStats.badLandings += 1;
      liveStats.badTricks += 1;
    }
  },
  noteTrickRaw(raw: number) {
    if (raw > liveStats.bestTrickScore) liveStats.bestTrickScore = raw;
  },
  noteBonk() {
    liveStats.landings += 1;
    liveStats.badLandings += 1;
    liveStats.badTricks += 1;
  },
  evaluate(scoreTotal?: number): ChallengeResult {
    if (scoreTotal !== undefined) liveStats.scoreTotal = scoreTotal;
    lastEval = evaluateFreerideChallenge(liveStats);
    return lastEval;
  },
  progress(score: number) {
    const s = liveStats;
    return {
      goals: CHALLENGE_GOALS,
      scoreTotal: score,
      scoreProgress: Math.min(1, score / CHALLENGE_GOALS.scoreTarget),
      bestTrick: s.bestTrickScore,
      bestTrickProgress: Math.min(
        1,
        s.bestTrickScore / CHALLENGE_GOALS.bestTrickTarget
      ),
      avgSpeed: s.avgSpeed,
      speedInBand:
        s.avgSpeed >= CHALLENGE_GOALS.speedMin &&
        s.avgSpeed <= CHALLENGE_GOALS.speedMax,
      dropTotal: s.dropTotal,
      dropProgress: Math.min(1, s.dropTotal / CHALLENGE_GOALS.dropCountTarget),
      perfectRatio: s.landings > 0 ? s.perfectLandings / s.landings : 0,
      goodRatio: s.landings > 0 ? s.goodLandings / s.landings : 0,
    };
  },
};

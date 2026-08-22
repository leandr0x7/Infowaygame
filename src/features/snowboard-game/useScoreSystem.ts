"use client";

import { useCallback, useRef } from "react";
import {
  CHALLENGE_GOALS,
  challengeTracker,
  type ChallengeResult,
  type FreerideChallengeStats,
} from "./lib/freerideChallenge";
import {
  BONK_SCORE,
  computeAirTrickScore,
  impactTo01,
  pressPoints,
  railPoints,
  wrapPi,
  type AirTrickInput,
  type LandingQuality,
  type TrickScoreBreakdown,
} from "./lib/trickScore";
import {
  comboMultiplier,
  totalScoreMultiplier,
  useSnowboardState,
} from "./useSnowboardState";

export type ScoreAirResult = TrickScoreBreakdown & {
  awarded: number;
  comboMult: number;
};

/**
 * Pontuação GMA (`trick_score.yaml`) + desafio freeride (`freeride_challenge.yaml`).
 */
export function useScoreSystem() {
  const grantBonus = useSnowboardState((s) => s.grantBonus);
  const breakCombo = useSnowboardState((s) => s.breakCombo);
  const lastLabel = useRef<string | null>(null);

  const resetChallenge = useCallback(() => {
    challengeTracker.reset();
    lastLabel.current = null;
  }, []);

  const scoreAirTrick = useCallback(
    (input: AirTrickInput): ScoreAirResult => {
      const breakdown = computeAirTrickScore(input);
      lastLabel.current = breakdown.label;

      challengeTracker.noteLanding({
        quality: breakdown.quality,
        impact01: input.impact01,
        flyTime: input.flyTime,
        rawPoints: breakdown.raw,
      });

      if (breakdown.quality === "bail") {
        breakCombo();
        challengeTracker.syncScore(useSnowboardState.getState().score);
        return { ...breakdown, awarded: 0, comboMult: 1 };
      }

      if (breakdown.points <= 0) {
        challengeTracker.syncScore(useSnowboardState.getState().score);
        return { ...breakdown, awarded: 0, comboMult: 1 };
      }

      const st = useSnowboardState.getState();
      const comboMult = comboMultiplier(
        st.combo + (breakdown.quality === "perfect" ? 1 : 0)
      );
      const awarded = grantBonus(breakdown.points, {
        buildCombo: breakdown.quality === "perfect",
        keepHeat: breakdown.quality === "good",
      });

      challengeTracker.syncScore(useSnowboardState.getState().score);
      return {
        ...breakdown,
        awarded: awarded ?? breakdown.points,
        comboMult,
      };
    },
    [breakCombo, grantBonus]
  );

  const scoreLandingFromPhysics = useCallback(
    (opts: {
      spin: number;
      flip: number;
      cork: number;
      flyTime: number;
      impactVel: number;
      travelLength?: number;
    }): ScoreAirResult => {
      const levelDeg = (Math.abs(wrapPi(opts.flip)) * 180) / Math.PI;
      const thetaDeg = (Math.abs(wrapPi(opts.cork)) * 180) / Math.PI;
      return scoreAirTrick({
        spinRad: opts.spin,
        flipRad: opts.flip,
        rollRad: opts.cork,
        flyTime: opts.flyTime,
        impact01: impactTo01(opts.impactVel),
        levelDeg,
        thetaDeg,
        travelLength: opts.travelLength,
      });
    },
    [scoreAirTrick]
  );

  const scoreRail = useCallback(
    (length: number) => {
      const raw = Math.round(railPoints(length));
      if (raw <= 0) return 0;
      challengeTracker.noteTrickRaw(raw);
      const awarded = grantBonus(raw, { buildCombo: true }) ?? raw;
      challengeTracker.syncScore(useSnowboardState.getState().score);
      return awarded;
    },
    [grantBonus]
  );

  const scorePress = useCallback(
    (length: number) => {
      const raw = Math.round(pressPoints(length));
      if (raw <= 0) return 0;
      challengeTracker.noteTrickRaw(raw);
      const awarded = grantBonus(raw, { buildCombo: true }) ?? raw;
      challengeTracker.syncScore(useSnowboardState.getState().score);
      return awarded;
    },
    [grantBonus]
  );

  const scoreBonk = useCallback(() => {
    lastLabel.current = "Bonk!";
    challengeTracker.noteBonk();
    const awarded =
      grantBonus(BONK_SCORE, { buildCombo: false, breakCombo: true }) ?? 0;
    challengeTracker.syncScore(useSnowboardState.getState().score);
    return awarded;
  }, [grantBonus]);

  const evaluateChallenge = useCallback((): ChallengeResult => {
    return challengeTracker.evaluate(useSnowboardState.getState().score);
  }, []);

  const getChallengeProgress = useCallback(() => {
    return challengeTracker.progress(useSnowboardState.getState().score);
  }, []);

  const peekComboMult = useCallback(() => {
    const st = useSnowboardState.getState();
    return totalScoreMultiplier(st.flow, st.combo);
  }, []);

  return {
    scoreAirTrick,
    scoreLandingFromPhysics,
    scoreRail,
    scorePress,
    scoreBonk,
    lastLabel,
    peekComboMult,
    resetChallenge,
    recordSpeedSample: challengeTracker.recordSpeed.bind(challengeTracker),
    recordRunTick: challengeTracker.recordTick.bind(challengeTracker),
    evaluateChallenge,
    getChallengeProgress,
    getGoals: () => CHALLENGE_GOALS,
    getStats: (): FreerideChallengeStats => challengeTracker.getStats(),
    getLastChallengeResult: () => challengeTracker.getLastResult(),
  };
}

export type { AirTrickInput, LandingQuality, TrickScoreBreakdown };
export type { ChallengeResult, FreerideChallengeStats };
export { CHALLENGE_GOALS, challengeTracker };

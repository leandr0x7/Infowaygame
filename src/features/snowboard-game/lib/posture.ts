/**
 * Poses do rider — GMA Wonderlands
 * `posture_snowboard.yaml` (primário) + `posture_ski.yaml` (torso/pernas).
 */

export function deg(d: number) {
  return (d * Math.PI) / 180;
}

export type JointPose = {
  upperbodySide: number;
  upperbodyFront: number;
  upperbodyFrw: number;
  headFrw: number;
  headSide: number;
  boardUp: number;
  edgeUp: number;
  hip: [number, number, number];
  footFront: [number, number, number];
  footBack: [number, number, number];
  handFront: [number, number, number];
  handBack: [number, number, number];
  crouch: number;
};

const Z: [number, number, number] = [0, 0, 0];

/** boarder.constraint.* */
export const BOARDER_CONSTRAINTS = {
  boardRot: deg(80),
  upperbodyFrw: deg(80),
  groundUpperbodyFrw: deg(60),
  flyingUpperbodyFrw: deg(90),
  groundUpperbodySide: deg(45),
  flyingUpperbodySide: deg(70),
  lowerbodySide: deg(20),
  lowerbodyFrw: deg(90),
  headFrw: deg(80),
  headSide: deg(30),
  edgeUp: deg(60),
  feetStance: 1.2,
} as const;

/** Alias legado (imports antigos / cache Turbopack). */
export const BOARDER_LIMITS = BOARDER_CONSTRAINTS;

/** skier.basic.upperbody_frw — torso inclinado pra frente (estilo ski) */
const SKI_TORSO = deg(-28);

export const POSE_BASIC_GROUND: JointPose = {
  upperbodySide: 0,
  /** Coluna inclinada — postura de equilíbrio no snowboard */
  upperbodyFront: deg(-38) * 0.55 + SKI_TORSO * 0.45,
  upperbodyFrw: deg(6),
  headFrw: deg(-12),
  headSide: 0,
  boardUp: 0,
  edgeUp: 0,
  hip: [0, 0, 0.08],
  footFront: Z,
  footBack: Z,
  /** Braços abertos para equilíbrio */
  handFront: [0.22, -0.28, 0.06],
  handBack: [0.22, 0.28, 0.06],
  crouch: 0.18,
};

export const POSE_BASIC_AIR: JointPose = {
  upperbodySide: 0,
  upperbodyFront: deg(-18),
  upperbodyFrw: deg(4),
  headFrw: deg(-5),
  headSide: 0,
  boardUp: 0,
  edgeUp: 0,
  hip: [0, 0, 0.03],
  footFront: [0, 0.016, 0.008],
  footBack: [0, 0.016, 0.008],
  handFront: [0.18, -0.42, -0.02],
  handBack: [0.18, 0.42, -0.02],
  crouch: 0.08,
};

export const POSE_JUMPING: JointPose = {
  upperbodySide: 0,
  upperbodyFront: deg(-8),
  upperbodyFrw: deg(-6),
  headFrw: deg(8),
  headSide: 0,
  boardUp: 0,
  edgeUp: 0,
  hip: [0, 0, -0.024],
  footFront: [0, -0.008, 0.024],
  footBack: [0, 0.008, 0.016],
  handFront: [0.12, -0.38, 0.1],
  handBack: [0.12, 0.38, 0.08],
  crouch: 0.1,
};

export const POSE_BRAKING: JointPose = {
  upperbodySide: 0,
  upperbodyFront: deg(18),
  upperbodyFrw: deg(4),
  headFrw: deg(-8),
  headSide: 0,
  boardUp: deg(-60),
  edgeUp: 0,
  hip: [0, 0, -0.024],
  footFront: [-0.016, 0.056, 0],
  footBack: [0.016, 0.056, 0],
  handFront: [0.16, -0.22, 0.04],
  handBack: [0.16, 0.22, 0.04],
  crouch: 0.38,
};

export const POSE_TURN_FRW: JointPose = {
  upperbodySide: deg(28),
  upperbodyFront: deg(-22),
  upperbodyFrw: deg(8),
  headFrw: deg(-6),
  headSide: deg(8),
  boardUp: 0,
  edgeUp: deg(-28),
  hip: [0, 0, 0.04],
  footFront: [0.016, 0.06, 0],
  footBack: [0.016, 0.06, 0],
  /** Braço de fora sobe / abre no carve */
  handFront: [0.2, -0.45, 0.04],
  handBack: [0.26, 0.38, 0.08],
  crouch: 0.26,
};

export const POSE_TURN_BKW: JointPose = {
  upperbodySide: deg(-28),
  upperbodyFront: deg(-8),
  upperbodyFrw: deg(8),
  headFrw: deg(-6),
  headSide: deg(-8),
  boardUp: 0,
  edgeUp: deg(28),
  hip: [0, 0, 0.04],
  footFront: [0.016, -0.06, 0],
  footBack: [0.016, -0.06, 0],
  handFront: [0.26, -0.38, 0.08],
  handBack: [0.2, 0.45, 0.04],
  crouch: 0.26,
};

export const POSE_SHARP_TURN: JointPose = {
  upperbodySide: 0,
  upperbodyFront: 0,
  upperbodyFrw: 0,
  headFrw: 0,
  headSide: 0,
  boardUp: 0,
  edgeUp: 0,
  hip: [0, 0, -0.12],
  footFront: [0, -0.032, 0],
  footBack: [0, -0.024, 0],
  handFront: [0.144, 0, 0],
  handBack: [-0.168, 0, 0],
  crouch: 0.4,
};

export const POSE_SLIDE_TURN: JointPose = {
  upperbodySide: 0,
  upperbodyFront: 0,
  upperbodyFrw: 0,
  headFrw: 0,
  headSide: 0,
  boardUp: 0,
  edgeUp: 0,
  hip: Z,
  footFront: [0, -0.032, 0],
  footBack: [0, -0.024, 0],
  handFront: [0.024, 0, 0],
  handBack: [-0.048, 0, 0],
  crouch: 0.28,
};

export const POSE_RAILING: JointPose = {
  upperbodySide: 0,
  upperbodyFront: deg(-60),
  upperbodyFrw: 0,
  headFrw: 0,
  headSide: 0,
  boardUp: deg(-70),
  edgeUp: 0,
  hip: Z,
  footFront: [-0.008, 0, 0],
  footBack: [-0.024, 0, 0.018],
  handFront: [-0.036, 0, 0.04],
  handBack: [0.036, -0.12, -0.12],
  crouch: 0.25,
};

export function lerpPose(a: JointPose, b: JointPose, t: number): JointPose {
  const u = Math.max(0, Math.min(1, t));
  const lv = (x: number, y: number) => x + (y - x) * u;
  const la = (
    x: [number, number, number],
    y: [number, number, number]
  ): [number, number, number] => [lv(x[0], y[0]), lv(x[1], y[1]), lv(x[2], y[2])];
  return {
    upperbodySide: lv(a.upperbodySide, b.upperbodySide),
    upperbodyFront: lv(a.upperbodyFront, b.upperbodyFront),
    upperbodyFrw: lv(a.upperbodyFrw, b.upperbodyFrw),
    headFrw: lv(a.headFrw, b.headFrw),
    headSide: lv(a.headSide, b.headSide),
    boardUp: lv(a.boardUp, b.boardUp),
    edgeUp: lv(a.edgeUp, b.edgeUp),
    hip: la(a.hip, b.hip),
    footFront: la(a.footFront, b.footFront),
    footBack: la(a.footBack, b.footBack),
    handFront: la(a.handFront, b.handFront),
    handBack: la(a.handBack, b.handBack),
    crouch: lv(a.crouch, b.crouch),
  };
}

export function poseFromPhysics(p: {
  airborne: boolean;
  airHeight?: number;
  lean: number;
  slip: number;
  brake: number;
  grinding: boolean;
  justJumped?: boolean;
  compression?: number;
  /** 0…1 velocidade normalizada — abre mais os braços em alta */
  speed01?: number;
}): JointPose {
  if (p.grinding) return POSE_RAILING;
  if (p.airborne) {
    if ((p.airHeight ?? 1) < 0.35 || p.justJumped) return POSE_JUMPING;
    return POSE_BASIC_AIR;
  }

  let base = POSE_BASIC_GROUND;
  const spd = Math.max(0, Math.min(1, p.speed01 ?? 0.35));
  // Em movimento: braços um pouco mais abertos (equilíbrio)
  base = {
    ...base,
    handFront: [
      base.handFront[0] + spd * 0.06,
      base.handFront[1] - spd * 0.12,
      base.handFront[2],
    ],
    handBack: [
      base.handBack[0] + spd * 0.06,
      base.handBack[1] + spd * 0.12,
      base.handBack[2],
    ],
    upperbodyFront: base.upperbodyFront - spd * deg(6),
  };

  if (p.brake > 0.55) {
    return lerpPose(base, POSE_BRAKING, Math.min(1, p.brake));
  }

  const leanAbs = Math.abs(p.lean);
  if (leanAbs < 0.12 && p.slip < 0.2) {
    const crouch = Math.min(0.45, (p.compression ?? 0) * 0.5);
    return { ...base, crouch: Math.max(base.crouch, crouch) };
  }

  const turnPose = p.lean >= 0 ? POSE_TURN_FRW : POSE_TURN_BKW;
  let posed = lerpPose(base, turnPose, Math.min(1, leanAbs / 0.85));

  if (p.slip > 0.35) {
    posed = lerpPose(posed, POSE_SLIDE_TURN, Math.min(1, (p.slip - 0.35) / 0.45));
  }
  if (leanAbs > 0.75 && p.slip > 0.25) {
    posed = lerpPose(posed, POSE_SHARP_TURN, Math.min(1, (leanAbs - 0.75) / 0.4));
  }

  return {
    ...posed,
    crouch: Math.min(0.5, posed.crouch + (p.compression ?? 0) * 0.35),
  };
}

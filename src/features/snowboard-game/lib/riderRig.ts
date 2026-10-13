import * as THREE from "three";

/**
 * Animação procedural dos riders "infoplay" (scripts/gen_riders_blender.py).
 *
 * Os ângulos são definidos no espaço do MODELO (glTF: rosto para +Z,
 * esquerda +X, cima +Y) e convertidos para o eixo local de cada osso na pose
 * de bind — vale para qualquer esqueleto, sem depender do "roll" dos ossos.
 *
 * Convenções (rad): pitch + = dobra pra frente · twist + = gira pra esquerda ·
 * side + = inclina pra direita · coxa: flex + = coxa pra frente · joelho + = dobra.
 * Stance de lado: o rider olha pro lado da prancha, nariz à ESQUERDA (+X).
 */

export type RiderPose = {
  /** 0 em pé · 1 agachado fundo */
  crouch: number;
  /** tronco pra frente (+) / trás (−) além do agachamento */
  spinePitch: number;
  /** inclinação lateral do tronco */
  spineSide: number;
  /** torção total do tronco pro nariz (+) */
  twist: number;
  headTurn: number;
  headPitch: number;
  /** braços: abrir pro lado (+) e levar à frente (+) */
  leadArmOut: number;
  leadArmFwd: number;
  rearArmOut: number;
  rearArmFwd: number;
  elbow: number;
};

export type RideInput = {
  airborne: boolean;
  airHeight: number;
  /** inclinação do carve (−esq…+dir), ~±0.75 */
  lean: number;
  /** velocidade de giro da prancha (rad/s) */
  turn: number;
  brake: number;
  compression: number;
  speed01: number;
  tuck: boolean;
  /** 0…1 segurando a prancha no ar */
  grab?: number;
  /** tempo (s) para respiração/balanço */
  t: number;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Física → pose. Pura e testável. */
export function poseFromRide(d: RideInput): RiderPose {
  const breathe = Math.sin(d.t * 2.2) * 0.03;
  const carve = Math.abs(d.lean);
  if (d.airborne) {
    // No ar: encolhe as pernas e a mão da frente "pega" a prancha;
    // no grab encolhe tudo, dobra o tronco e estica o braço até a borda
    const tuck = clamp(0.45 + d.airHeight * 0.18, 0.45, 0.9);
    const g = clamp(d.grab ?? 0, 0, 1);
    return {
      crouch: tuck + (1 - tuck) * g,
      spinePitch: 0.25 + 0.4 * g,
      spineSide: 0,
      twist: 0.55 + d.turn * 0.08,
      headTurn: 0.9,
      headPitch: 0.15 + 0.15 * g,
      leadArmOut: 0.25 - 0.2 * g,
      leadArmFwd: (d.airHeight > 0.8 ? 1.0 : 0.5) * (1 - g) + 1.45 * g,
      rearArmOut: -0.9,
      rearArmFwd: 0.2,
      elbow: 0.6 - 0.4 * g,
    };
  }
  const crouch = clamp(
    0.28 + d.speed01 * 0.18 + carve * 0.35 + d.compression * 0.9 + d.brake * 0.35 + (d.tuck ? 0.35 : 0) + breathe,
    0.15,
    1
  );
  return {
    crouch,
    // Angulação: o tronco compensa o carve; no freio senta pra trás e equilibra
    spinePitch: 0.12 + crouch * 0.25 - d.lean * 0.35 - d.brake * 0.15,
    spineSide: clamp(-d.turn * 0.06, -0.25, 0.25),
    twist: 0.45 + clamp(d.turn * 0.18, -0.4, 0.4),
    headTurn: 0.95 + clamp(d.turn * 0.12, -0.3, 0.3),
    headPitch: 0.1 + crouch * 0.1,
    leadArmOut: 0.55 + carve * 0.4 + breathe,
    leadArmFwd: 0.25 + d.brake * 0.4 + Math.max(0, -d.lean) * 0.3,
    rearArmOut: -(0.45 + carve * 0.35) - breathe,
    rearArmFwd: 0.1 + d.brake * 0.4 + Math.max(0, d.lean) * 0.3,
    elbow: 0.35 + crouch * 0.3,
  };
}

/** Pose de loja (em pé no stance, respirando; aceno opcional). */
export function poseLobby(t: number, wave: boolean): RiderPose {
  const b = Math.sin(t * 2) * 0.04;
  return {
    crouch: 0.22 + b,
    spinePitch: 0.08,
    spineSide: 0,
    twist: 0.25,
    headTurn: 0.45 + Math.sin(t * 0.7) * 0.25,
    headPitch: 0.05,
    leadArmOut: 0.35 + b,
    leadArmFwd: 0.1,
    rearArmOut: wave ? -2.4 : -0.3 - b,
    rearArmFwd: wave ? 0.3 : 0.05,
    elbow: wave ? 0.6 + Math.sin(t * 9) * 0.5 : 0.25,
  };
}

type BoneKey =
  | "hips" | "spine" | "chest" | "neck" | "head"
  | "leftArm" | "leftForeArm" | "rightArm" | "rightForeArm"
  | "leftUpLeg" | "leftLeg" | "rightUpLeg" | "rightLeg";

export type RigBones = Partial<Record<BoneKey, THREE.Bone | null>>;

type Prepared = {
  bone: THREE.Bone;
  bind: THREE.Quaternion;
  ax: THREE.Vector3;
  ay: THREE.Vector3;
  az: THREE.Vector3;
};

const _q = new THREE.Quaternion();
const _w = new THREE.Quaternion();
const _r = new THREE.Quaternion();

export class RiderRig {
  private readonly b: Partial<Record<BoneKey, Prepared>> = {};
  private readonly thigh: number;
  private readonly shin: number;
  /** quanto o quadril desceu (unidades do modelo) — o caller abaixa o modelo */
  hipDrop = 0;

  constructor(model: THREE.Object3D, bones: RigBones) {
    model.updateMatrixWorld(true);
    model.getWorldQuaternion(_r).invert();
    for (const [k, bone] of Object.entries(bones) as [BoneKey, THREE.Bone | null][]) {
      if (!bone) continue;
      // Orientação do osso no espaço do modelo, na pose de bind
      bone.getWorldQuaternion(_w);
      const inv = _r.clone().multiply(_w).invert();
      this.b[k] = {
        bone,
        bind: bone.quaternion.clone(),
        ax: new THREE.Vector3(1, 0, 0).applyQuaternion(inv),
        ay: new THREE.Vector3(0, 1, 0).applyQuaternion(inv),
        az: new THREE.Vector3(0, 0, 1).applyQuaternion(inv),
      };
    }
    const len = (a?: THREE.Bone | null, c?: THREE.Bone | null) => {
      if (!a || !c) return 0.4;
      const pa = a.getWorldPosition(new THREE.Vector3());
      const pc = c.getWorldPosition(new THREE.Vector3());
      return pa.distanceTo(pc) / model.getWorldScale(new THREE.Vector3()).y;
    };
    this.thigh = len(bones.leftUpLeg, bones.leftLeg);
    this.shin = this.thigh * 1.08;
  }

  private set(k: BoneKey, pitch: number, twist = 0, side = 0) {
    const p = this.b[k];
    if (!p) return;
    p.bone.quaternion.copy(p.bind);
    if (pitch) p.bone.quaternion.multiply(_q.setFromAxisAngle(p.ax, pitch));
    if (twist) p.bone.quaternion.multiply(_q.setFromAxisAngle(p.ay, twist));
    if (side) p.bone.quaternion.multiply(_q.setFromAxisAngle(p.az, side));
  }

  apply(pose: RiderPose) {
    // Pernas: coxa pra frente, joelho dobra o dobro → pé fica sob o quadril
    const flex = 0.15 + pose.crouch * 0.75;
    const knee = flex * 2;
    this.set("leftUpLeg", -flex);
    this.set("rightUpLeg", -flex);
    this.set("leftLeg", knee);
    this.set("rightLeg", knee);
    // Quanto o quadril desce para os pés seguirem no deck
    const h0 = this.thigh + this.shin;
    const h = this.thigh * Math.cos(flex) + this.shin * Math.cos(knee - flex);
    this.hipDrop = h0 - h;

    // Tronco: compensa a inclinação das coxas e torce pro nariz
    const t = pose.twist;
    // (quadril não torce: giraria as pernas pra fora da prancha)
    this.set("spine", pose.spinePitch * 0.5 + flex * 0.35, t * 0.4, pose.spineSide * 0.5);
    this.set("chest", pose.spinePitch * 0.5, t * 0.45, pose.spineSide * 0.5);
    this.set("neck", pose.headPitch * 0.4, pose.headTurn * 0.35);
    this.set("head", pose.headPitch * 0.6, pose.headTurn * 0.45);

    // Braços: esquerdo = da frente (nariz), direito = de trás
    this.set("leftArm", -pose.leadArmFwd, 0, pose.leadArmOut);
    this.set("rightArm", -pose.rearArmFwd, 0, pose.rearArmOut);
    this.set("leftForeArm", -pose.elbow);
    this.set("rightForeArm", -pose.elbow);
  }
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
// Three r16x+: named export is `clone`, not `SkeletonUtils`
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { BOARD_DECK_Y, RIDER_TARGET_HEIGHT } from "../constants";
import type { CharacterAsset } from "../config/assets";
import {
  BOARDER_CONSTRAINTS,
  POSE_BASIC_GROUND,
  lerpPose,
  poseFromPhysics,
  type JointPose,
} from "../lib/posture";
import { useCastShadows } from "../useShadowQuality";

/** Personagens com armature + clips Walk (loja: andar / tchau). */
export const LOBBY_CLIP_INTRO_IDS = new Set([
  "business-man",
  "santa",
  "skeleton",
  "boneco-teste",
]);

const HIDDEN_NAME =
  /shadow|ground|collider|helper|plane\.|blob|floor|disc/i;

type BoneMap = {
  hips: THREE.Bone | null;
  spine: THREE.Bone | null;
  spine2: THREE.Bone | null;
  chest: THREE.Bone | null;
  neck: THREE.Bone | null;
  head: THREE.Bone | null;
  leftArm: THREE.Bone | null;
  rightArm: THREE.Bone | null;
  leftForeArm: THREE.Bone | null;
  rightForeArm: THREE.Bone | null;
  leftUpLeg: THREE.Bone | null;
  rightUpLeg: THREE.Bone | null;
  leftLeg: THREE.Bone | null;
  rightLeg: THREE.Bone | null;
};

type BindRot = Partial<Record<keyof BoneMap, THREE.Euler>>;

type ClipActions = {
  walk: THREE.AnimationAction | null;
  wave: THREE.AnimationAction | null;
  idle: THREE.AnimationAction | null;
  run: THREE.AnimationAction | null;
  jump: THREE.AnimationAction | null;
};

function findBones(root: THREE.Object3D): BoneMap {
  const bones: BoneMap = {
    hips: null,
    spine: null,
    spine2: null,
    chest: null,
    neck: null,
    head: null,
    leftArm: null,
    rightArm: null,
    leftForeArm: null,
    rightForeArm: null,
    leftUpLeg: null,
    rightUpLeg: null,
    leftLeg: null,
    rightLeg: null,
  };

  root.traverse((child) => {
    if (!(child as THREE.Bone).isBone) return;
    const bone = child as THREE.Bone;
    const n = bone.name;
    if (!bones.hips && /^(mixamorig[:_])?(hips?|pelvis|core)$/i.test(n))
      bones.hips = bone;
    else if (!bones.spine && /^(mixamorig[:_])?(spine|abdomen)$/i.test(n))
      bones.spine = bone;
    else if (!bones.spine2 && /^(mixamorig[:_])?(spine1|spine_01|torso)$/i.test(n))
      bones.spine2 = bone;
    else if (!bones.chest && /^(mixamorig[:_])?(spine2|chest|spine_02)$/i.test(n))
      bones.chest = bone;
    else if (!bones.neck && /^(mixamorig[:_])?neck$/i.test(n)) bones.neck = bone;
    else if (!bones.head && /^(mixamorig[:_])?head$/i.test(n)) bones.head = bone;
    else if (
      !bones.leftArm &&
      /^(mixamorig[:_])?(leftarm|upperarm\.l|arm\.l|hand\.l)$/i.test(n)
    )
      bones.leftArm = bone;
    else if (
      !bones.rightArm &&
      /^(mixamorig[:_])?(rightarm|upperarm\.r|arm\.r|hand\.r)$/i.test(n)
    )
      bones.rightArm = bone;
    else if (
      !bones.leftForeArm &&
      /^(mixamorig[:_])?(leftforearm|lowerarm\.l)$/i.test(n)
    )
      bones.leftForeArm = bone;
    else if (
      !bones.rightForeArm &&
      /^(mixamorig[:_])?(rightforearm|lowerarm\.r)$/i.test(n)
    )
      bones.rightForeArm = bone;
    else if (
      !bones.leftUpLeg &&
      /^(mixamorig[:_])?(leftupleg|upperleg\.l|leg\.l|foot\.l)$/i.test(n)
    )
      bones.leftUpLeg = bone;
    else if (
      !bones.rightUpLeg &&
      /^(mixamorig[:_])?(rightupleg|upperleg\.r|leg\.r|foot\.r)$/i.test(n)
    )
      bones.rightUpLeg = bone;
    else if (
      !bones.leftLeg &&
      /^(mixamorig[:_])?(leftleg|lowerleg\.l)$/i.test(n)
    )
      bones.leftLeg = bone;
    else if (
      !bones.rightLeg &&
      /^(mixamorig[:_])?(rightleg|lowerleg\.r)$/i.test(n)
    )
      bones.rightLeg = bone;
  });

  return bones;
}

export function countPoseBones(bones: BoneMap): number {
  return (Object.keys(bones) as (keyof BoneMap)[]).filter((k) => bones[k]).length;
}

function pickClip(
  clips: THREE.AnimationClip[],
  patterns: RegExp[]
): THREE.AnimationClip | null {
  for (const re of patterns) {
    const hit = clips.find((c) => re.test(c.name));
    if (hit) return hit;
  }
  return null;
}

function captureBind(bones: BoneMap): BindRot {
  const bind: BindRot = {};
  (Object.keys(bones) as (keyof BoneMap)[]).forEach((k) => {
    const b = bones[k];
    if (b) bind[k] = b.rotation.clone();
  });
  return bind;
}

function applyBone(
  bone: THREE.Bone | null,
  bind: THREE.Euler | undefined,
  dx: number,
  dy: number,
  dz: number
) {
  if (!bone || !bind) return;
  bone.rotation.set(bind.x + dx, bind.y + dy, bind.z + dz);
}

function clampPose(pose: JointPose, airborne: boolean): JointPose {
  const sideMax = airborne
    ? BOARDER_CONSTRAINTS.flyingUpperbodySide
    : BOARDER_CONSTRAINTS.groundUpperbodySide;
  const frwMax = airborne
    ? BOARDER_CONSTRAINTS.flyingUpperbodyFrw
    : BOARDER_CONSTRAINTS.groundUpperbodyFrw;
  return {
    ...pose,
    upperbodySide: THREE.MathUtils.clamp(pose.upperbodySide, -sideMax, sideMax),
    upperbodyFront: THREE.MathUtils.clamp(pose.upperbodyFront, -frwMax, frwMax),
    upperbodyFrw: THREE.MathUtils.clamp(
      pose.upperbodyFrw,
      -BOARDER_CONSTRAINTS.upperbodyFrw,
      BOARDER_CONSTRAINTS.upperbodyFrw
    ),
    headFrw: THREE.MathUtils.clamp(
      pose.headFrw,
      -BOARDER_CONSTRAINTS.headFrw,
      BOARDER_CONSTRAINTS.headFrw
    ),
    headSide: THREE.MathUtils.clamp(
      pose.headSide,
      -BOARDER_CONSTRAINTS.headSide,
      BOARDER_CONSTRAINTS.headSide
    ),
    edgeUp: THREE.MathUtils.clamp(
      pose.edgeUp,
      -BOARDER_CONSTRAINTS.edgeUp,
      BOARDER_CONSTRAINTS.edgeUp
    ),
  };
}

export type LobbyAnimKind = "none" | "walk" | "wave" | "stand";

export type PoseDrive = {
  airborne: boolean;
  airHeight: number;
  lean: number;
  slip: number;
  brake: number;
  grinding: boolean;
  justJumped: boolean;
  compression: number;
  speed01: number;
  lobbyAnim?: { kind: LobbyAnimKind; phase: number };
};

/** Fallback procedural se não houver clip Wave. */
function applyProceduralWave(
  bones: BoneMap,
  bind: BindRot,
  phase: number,
  armMul: number
) {
  const flap = Math.sin(phase * 10) * 0.75;
  applyBone(bones.hips, bind.hips, 0.02, 0, 0.03);
  applyBone(bones.spine, bind.spine, -0.05, 0.04, -0.06);
  applyBone(bones.chest, bind.chest, 0.05, 0.1, -0.08);
  applyBone(bones.neck, bind.neck, 0.1, 0.12, -0.1);
  applyBone(bones.head, bind.head, 0.08, 0.18, -0.08);
  applyBone(bones.leftArm, bind.leftArm, 0.25, 0.05 * armMul, -0.35 * armMul);
  applyBone(bones.leftForeArm, bind.leftForeArm, 0.3, 0, -0.04);
  applyBone(bones.rightArm, bind.rightArm, -1.15, 0.2 * armMul, 0.9 * armMul);
  applyBone(bones.rightForeArm, bind.rightForeArm, 0.2, flap, 0.15);
  applyBone(bones.leftUpLeg, bind.leftUpLeg, 0.08, 0, -0.05);
  applyBone(bones.rightUpLeg, bind.rightUpLeg, 0.08, 0, 0.05);
  applyBone(bones.leftLeg, bind.leftLeg, -0.16, 0, 0);
  applyBone(bones.rightLeg, bind.rightLeg, -0.16, 0, 0);
}

function fadeToAction(
  actions: ClipActions,
  next: THREE.AnimationAction | null,
  fade = 0.25
) {
  const all = [actions.walk, actions.wave, actions.idle, actions.run, actions.jump];
  for (const a of all) {
    if (!a || a === next) continue;
    if (a.isRunning()) a.fadeOut(fade);
  }
  if (next) {
    next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(fade).play();
  }
}

function stopAllActions(actions: ClipActions, fade = 0.2) {
  for (const a of [actions.walk, actions.wave, actions.idle, actions.run, actions.jump]) {
    if (a?.isRunning()) a.fadeOut(fade);
  }
}

/**
 * Personagem com pés no deck.
 * Com clips GLB: Walk / Wave / Idle na loja. Sem armature: só mesh.
 */
export function SnowboardCharacter({
  character,
  poseRef,
}: {
  character: CharacterAsset;
  poseRef?: { current: PoseDrive };
}) {
  const { scene, animations } = useGLTF(character.path);
  const heightMul = character.transform.scale || 1;
  const [rx, ry, rz] = character.transform.rotation ?? [0, 0, 0];
  const cast = useCastShadows();
  const bonesRef = useRef<BoneMap | null>(null);
  const bindRef = useRef<BindRot>({});
  const currentPose = useRef<JointPose>({ ...POSE_BASIC_GROUND });
  const baseY = useRef(0);
  const softT = useRef(0);
  const armMul = 1;
  const hasArmature = useRef(false);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<ClipActions>({
    walk: null,
    wave: null,
    idle: null,
    run: null,
    jump: null,
  });
  const lobbyClipMode = useRef<LobbyAnimKind | "off" | "game">("off");
  const lastGameClip = useRef<THREE.AnimationAction | null>(null);
  const clipGameplay = Boolean(character.clipGameplay);

  const prepared = useMemo(() => {
    const root = new THREE.Group();
    const model = cloneSkinned(scene) as THREE.Object3D;

    model.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const name = `${mesh.name} ${mesh.parent?.name ?? ""}`;
      if (HIDDEN_NAME.test(name)) {
        mesh.visible = false;
        return;
      }
      mesh.castShadow = false;
      mesh.receiveShadow = false;
    });

    model.scale.setScalar(1);
    model.rotation.set(rx, ry, rz);
    model.position.set(0, 0, 0);
    model.updateMatrixWorld(true);

    const raw = new THREE.Box3().setFromObject(model);
    const rawH = Math.max(0.001, raw.max.y - raw.min.y);
    const targetH = RIDER_TARGET_HEIGHT * heightMul;
    model.scale.setScalar(targetH / rawH);
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -box.min.y + BOARD_DECK_Y, -center.z);
    baseY.current = model.position.y;
    root.add(model);

    bonesRef.current = findBones(root);
    bindRef.current = captureBind(bonesRef.current);
    hasArmature.current = countPoseBones(bonesRef.current) >= 2;

    const mixer = new THREE.AnimationMixer(model);
    mixerRef.current = mixer;
    const clips = animations ?? [];
    const walkClip = pickClip(clips, [/characterarmature\|walk$/i, /\|walk$/i]);
    const waveClip = pickClip(clips, [/characterarmature\|wave$/i, /\|wave$/i]);
    const idleClip = pickClip(clips, [
      /characterarmature\|idle$/i,
      /idle_neutral/i,
      /\|idle$/i,
    ]);
    const runClip = pickClip(clips, [/characterarmature\|run$/i, /\|run$/i]);
    const jumpClip = pickClip(clips, [/characterarmature\|jump$/i, /\|jump$/i]);
    actionsRef.current = {
      walk: walkClip ? mixer.clipAction(walkClip) : null,
      wave: waveClip ? mixer.clipAction(waveClip) : null,
      idle: idleClip ? mixer.clipAction(idleClip) : null,
      run: runClip ? mixer.clipAction(runClip) : null,
      jump: jumpClip ? mixer.clipAction(jumpClip) : null,
    };
    for (const a of Object.values(actionsRef.current)) {
      if (a) a.setLoop(THREE.LoopRepeat, Infinity);
    }
    lobbyClipMode.current = "off";

    return root;
  }, [scene, animations, heightMul, rx, ry, rz]);

  useEffect(() => {
    prepared.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      if (!mesh.visible) return;
      mesh.castShadow = cast;
    });
  }, [prepared, cast]);

  useFrame((_, delta) => {
    const bones = bonesRef.current;
    const bind = bindRef.current;
    if (!bones) return;

    const dt = Math.min(delta, 0.05);
    softT.current += dt;
    const drive = poseRef?.current;
    const lobby = drive?.lobbyAnim;
    const mixer = mixerRef.current;
    const actions = actionsRef.current;

    if (mixer) mixer.update(dt);

    if (!hasArmature.current && !actions.walk && !actions.idle) {
      const model = prepared.children[0];
      if (model) model.position.y = baseY.current;
      return;
    }

    const kind = lobby?.kind ?? "none";

    if (kind === "walk" || kind === "wave" || kind === "stand") {
      const model = prepared.children[0];
      if (model) model.position.y = baseY.current;

      if (kind === "walk" && actions.walk) {
        if (lobbyClipMode.current !== "walk") {
          fadeToAction(actions, actions.walk);
          lobbyClipMode.current = "walk";
        }
        return;
      }

      if (kind === "walk") {
        // Sem clip Walk: idle parado (root ainda se move no Player)
        if (lobbyClipMode.current !== "walk") {
          fadeToAction(actions, actions.idle);
          lobbyClipMode.current = "walk";
        }
        return;
      }

      if (kind === "wave") {
        if (actions.wave) {
          if (lobbyClipMode.current !== "wave") {
            fadeToAction(actions, actions.wave);
            lobbyClipMode.current = "wave";
          }
        } else {
          if (lobbyClipMode.current !== "wave") {
            stopAllActions(actions, 0.15);
            lobbyClipMode.current = "wave";
          }
          applyProceduralWave(bones, bind, lobby?.phase ?? 0, armMul);
        }
        return;
      }

      if (actions.idle) {
        if (lobbyClipMode.current !== "stand") {
          fadeToAction(actions, actions.idle);
          lobbyClipMode.current = "stand";
        }
      } else if (lobbyClipMode.current !== "stand") {
        stopAllActions(actions);
        lobbyClipMode.current = "stand";
      }
      return;
    }

    if (lobbyClipMode.current !== "off" && lobbyClipMode.current !== "game") {
      stopAllActions(actions);
      lobbyClipMode.current = "off";
    }

    // Corrida: mantém clips originais do GLB (Idle / Run / Jump)
    if (clipGameplay && kind === "none") {
      const model = prepared.children[0];
      if (model) model.position.y = baseY.current;

      let next: THREE.AnimationAction | null = actions.idle;
      if (drive?.airborne && actions.jump) next = actions.jump;
      else if ((drive?.speed01 ?? 0) > 0.22 && actions.run) next = actions.run;
      else if (actions.idle) next = actions.idle;

      if (next && lastGameClip.current !== next) {
        fadeToAction(actions, next, 0.2);
        lobbyClipMode.current = "game";
        lastGameClip.current = next;
      } else if (next) {
        lobbyClipMode.current = "game";
      }
      return;
    }

    if (lobbyClipMode.current === "game") {
      stopAllActions(actions);
      lobbyClipMode.current = "off";
      lastGameClip.current = null;
    }

    if (!hasArmature.current) {
      const model = prepared.children[0];
      if (model) model.position.y = baseY.current;
      return;
    }

    const target = clampPose(
      drive
        ? poseFromPhysics({
            airborne: drive.airborne,
            airHeight: drive.airHeight,
            lean: drive.lean,
            slip: drive.slip,
            brake: drive.brake,
            grinding: drive.grinding,
            justJumped: drive.justJumped,
            compression: drive.compression,
            speed01: drive.speed01,
          })
        : POSE_BASIC_GROUND,
      drive?.airborne ?? false
    );

    const followHz = drive?.airborne ? 7 : 4.2;
    const blend = 1 - Math.exp(-followHz * dt);
    currentPose.current = lerpPose(currentPose.current, target, blend);
    const p = currentPose.current;

    const sway =
      Math.sin(softT.current * 2.1) * 0.018 +
      Math.sin(softT.current * 3.4) * 0.01;
    const armBob = Math.sin(softT.current * 2.6) * 0.03;
    const leanSoft = (drive?.lean ?? 0) * 0.12;

    applyBone(
      bones.hips,
      bind.hips,
      p.hip[2] * 0.9 + sway * 0.4,
      p.upperbodyFrw * 0.2,
      p.upperbodySide * 0.4 + leanSoft * 0.3
    );
    applyBone(
      bones.spine,
      bind.spine,
      p.upperbodyFront * 0.55 + sway,
      p.upperbodyFrw * 0.25,
      p.upperbodySide * 0.5 + leanSoft
    );
    applyBone(
      bones.spine2,
      bind.spine2,
      p.upperbodyFront * 0.45 + sway * 0.7,
      p.upperbodyFrw * 0.2,
      p.upperbodySide * 0.42 + leanSoft * 0.8
    );
    applyBone(
      bones.chest,
      bind.chest,
      p.upperbodyFront * 0.32 + sway * 0.5,
      -p.upperbodyFrw * 0.12,
      p.upperbodySide * 0.3 + leanSoft * 0.5
    );
    applyBone(
      bones.neck,
      bind.neck,
      p.headFrw * 0.55,
      0,
      p.headSide * 0.55 - leanSoft * 0.4
    );
    applyBone(
      bones.head,
      bind.head,
      p.headFrw * 0.5,
      0,
      p.headSide * 0.5 - leanSoft * 0.25
    );

    // Braços mais baixos / ao lado
    applyBone(
      bones.leftArm,
      bind.leftArm,
      0.35 + p.handFront[2] * 0.4 + armBob * 0.2,
      p.handFront[0] * 0.25,
      -0.28 + p.handFront[1] * 0.35 - leanSoft * 0.3
    );
    applyBone(
      bones.rightArm,
      bind.rightArm,
      0.35 + p.handBack[2] * 0.4 - armBob * 0.2,
      p.handBack[0] * 0.25,
      0.28 + p.handBack[1] * 0.35 - leanSoft * 0.3
    );
    applyBone(
      bones.leftForeArm,
      bind.leftForeArm,
      0.45 + p.crouch * 0.1,
      0,
      -0.06
    );
    applyBone(
      bones.rightForeArm,
      bind.rightForeArm,
      0.45 + p.crouch * 0.1,
      0,
      0.06
    );

    const stance = BOARDER_CONSTRAINTS.feetStance * 0.08;
    applyBone(
      bones.leftUpLeg,
      bind.leftUpLeg,
      0.15 + p.crouch * 0.55 + p.footFront[2] * 2,
      p.footFront[0] * 0.5,
      -stance * 0.15 + p.edgeUp * 0.25 + p.footFront[1] * 0.4 + sway * 0.3
    );
    applyBone(
      bones.rightUpLeg,
      bind.rightUpLeg,
      0.15 + p.crouch * 0.55 + p.footBack[2] * 2,
      p.footBack[0] * 0.5,
      stance * 0.15 - p.edgeUp * 0.25 + p.footBack[1] * 0.4 - sway * 0.3
    );
    applyBone(
      bones.leftLeg,
      bind.leftLeg,
      -(0.25 + p.crouch * 0.85),
      0,
      p.edgeUp * 0.15
    );
    applyBone(
      bones.rightLeg,
      bind.rightLeg,
      -(0.25 + p.crouch * 0.85),
      0,
      -p.edgeUp * 0.15
    );

    const model = prepared.children[0];
    if (model) {
      model.position.y = baseY.current - p.crouch * 0.12;
    }
  });

  return <primitive key={character.id} object={prepared} />;
}

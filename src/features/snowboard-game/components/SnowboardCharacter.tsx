"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { BOARD_DECK_Y } from "../constants";
import type { CharacterAsset } from "../config/assets";
import {
  BOARDER_CONSTRAINTS,
  POSE_BASIC_GROUND,
  lerpPose,
  poseFromPhysics,
  type JointPose,
} from "../lib/posture";
import { useCastShadows } from "../useShadowQuality";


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
    if (!bones.hips && /^(mixamorig[:_])?(hips?|pelvis)$/i.test(n)) bones.hips = bone;
    else if (!bones.spine && /^(mixamorig[:_])?spine$/i.test(n)) bones.spine = bone;
    else if (!bones.spine2 && /^(mixamorig[:_])?(spine1|spine_01)$/i.test(n))
      bones.spine2 = bone;
    else if (!bones.chest && /^(mixamorig[:_])?(spine2|chest|spine_02)$/i.test(n))
      bones.chest = bone;
    else if (!bones.neck && /^(mixamorig[:_])?neck$/i.test(n)) bones.neck = bone;
    else if (!bones.head && /^(mixamorig[:_])?head$/i.test(n)) bones.head = bone;
    else if (!bones.leftArm && /^(mixamorig[:_])?leftarm$/i.test(n)) bones.leftArm = bone;
    else if (!bones.rightArm && /^(mixamorig[:_])?rightarm$/i.test(n))
      bones.rightArm = bone;
    else if (!bones.leftForeArm && /^(mixamorig[:_])?leftforearm$/i.test(n))
      bones.leftForeArm = bone;
    else if (!bones.rightForeArm && /^(mixamorig[:_])?rightforearm$/i.test(n))
      bones.rightForeArm = bone;
    else if (!bones.leftUpLeg && /^(mixamorig[:_])?leftupleg$/i.test(n))
      bones.leftUpLeg = bone;
    else if (!bones.rightUpLeg && /^(mixamorig[:_])?rightupleg$/i.test(n))
      bones.rightUpLeg = bone;
    else if (!bones.leftLeg && /^(mixamorig[:_])?leftleg$/i.test(n)) bones.leftLeg = bone;
    else if (!bones.rightLeg && /^(mixamorig[:_])?rightleg$/i.test(n))
      bones.rightLeg = bone;
  });

  return bones;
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

export type PoseDrive = {
  airborne: boolean;
  airHeight: number;
  lean: number;
  slip: number;
  brake: number;
  grinding: boolean;
  justJumped: boolean;
  compression: number;
};

/**
 * Personagem com pés no deck. Articulações seguem posture_snowboard / posture_ski.
 */
export function SnowboardCharacter({
  character,
  poseRef,
}: {
  character: CharacterAsset;
  poseRef?: { current: PoseDrive };
}) {
  const { scene } = useGLTF(character.path);
  const scale = character.transform.scale;
  const [rx, ry, rz] = character.transform.rotation ?? [0, 0, 0];
  const cast = useCastShadows();
  const bonesRef = useRef<BoneMap | null>(null);
  const bindRef = useRef<BindRot>({});
  const currentPose = useRef<JointPose>({ ...POSE_BASIC_GROUND });
  const baseY = useRef(0);

  const prepared = useMemo(() => {
    const root = new THREE.Group();
    const model = scene.clone(true);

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

    model.scale.setScalar(scale);
    model.rotation.set(rx, ry, rz);
    model.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -box.min.y + BOARD_DECK_Y, -center.z);
    baseY.current = model.position.y;
    root.add(model);

    bonesRef.current = findBones(root);
    bindRef.current = captureBind(bonesRef.current);
    return root;
  }, [scene, scale, rx, ry, rz]);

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

    const drive = poseRef?.current;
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
          })
        : POSE_BASIC_GROUND,
      drive?.airborne ?? false
    );

    const blend = 1 - Math.exp(-(drive?.airborne ? 10 : 8) * Math.min(delta, 0.05));
    currentPose.current = lerpPose(currentPose.current, target, blend);
    const p = currentPose.current;

    applyBone(
      bones.hips,
      bind.hips,
      p.hip[2] * 0.8,
      p.upperbodyFrw * 0.15,
      p.upperbodySide * 0.35
    );
    applyBone(
      bones.spine,
      bind.spine,
      p.upperbodyFront * 0.45,
      p.upperbodyFrw * 0.2,
      p.upperbodySide * 0.4
    );
    applyBone(
      bones.spine2,
      bind.spine2,
      p.upperbodyFront * 0.35,
      p.upperbodyFrw * 0.15,
      p.upperbodySide * 0.35
    );
    applyBone(
      bones.chest,
      bind.chest,
      p.upperbodyFront * 0.25,
      -p.upperbodyFrw * 0.1,
      p.upperbodySide * 0.25
    );
    applyBone(bones.neck, bind.neck, p.headFrw * 0.5, 0, p.headSide * 0.5);
    applyBone(bones.head, bind.head, p.headFrw * 0.5, 0, p.headSide * 0.5);

    applyBone(
      bones.leftArm,
      bind.leftArm,
      p.handFront[2] * 1.2 + 0.15,
      p.handFront[0] * 0.4,
      -0.35 + p.handFront[1] * 0.8
    );
    applyBone(
      bones.rightArm,
      bind.rightArm,
      p.handBack[2] * 1.2 + 0.15,
      p.handBack[0] * 0.4,
      0.35 + p.handBack[1] * 0.8
    );
    applyBone(bones.leftForeArm, bind.leftForeArm, 0.25 + p.crouch * 0.2, 0, 0);
    applyBone(bones.rightForeArm, bind.rightForeArm, 0.25 + p.crouch * 0.2, 0, 0);

    const stance = BOARDER_CONSTRAINTS.feetStance * 0.08;
    applyBone(
      bones.leftUpLeg,
      bind.leftUpLeg,
      0.15 + p.crouch * 0.55 + p.footFront[2] * 2,
      p.footFront[0] * 0.5,
      -stance * 0.15 + p.edgeUp * 0.25 + p.footFront[1] * 0.4
    );
    applyBone(
      bones.rightUpLeg,
      bind.rightUpLeg,
      0.15 + p.crouch * 0.55 + p.footBack[2] * 2,
      p.footBack[0] * 0.5,
      stance * 0.15 - p.edgeUp * 0.25 + p.footBack[1] * 0.4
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

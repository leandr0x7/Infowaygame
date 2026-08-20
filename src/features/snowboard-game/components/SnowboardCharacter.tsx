"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { BOARD_DECK_Y } from "../constants";
import type { CharacterAsset } from "../config/assets";
import { useCastShadows } from "../useShadowQuality";

const HIDDEN_NAME =
  /shadow|ground|collider|helper|plane\.|blob|floor|disc/i;

const HIP_NAME = /^(mixamorig[:_])?(hips?|pelvis|hip)$/i;
const SPINE_NAME = /^(mixamorig[:_])?(spine|spine1|spine_01|chest)$/i;

type BoneRig = {
  hips: THREE.Bone | null;
  spine: THREE.Bone | null;
};

function findRig(root: THREE.Object3D): BoneRig {
  const rig: BoneRig = { hips: null, spine: null };
  root.traverse((child) => {
    if (!(child as THREE.Bone).isBone) return;
    const bone = child as THREE.Bone;
    if (!rig.hips && HIP_NAME.test(bone.name)) rig.hips = bone;
    if (!rig.spine && SPINE_NAME.test(bone.name)) rig.spine = bone;
  });
  if (!rig.spine) {
    root.traverse((child) => {
      if (rig.spine || !(child as THREE.Bone).isBone) return;
      const n = (child as THREE.Bone).name.toLowerCase();
      if (n.includes("spine")) rig.spine = child as THREE.Bone;
    });
  }
  return rig;
}

/**
 * Personagem com pés no deck. Ossos de quadril/coluna recebem o lean do carve.
 */
export function SnowboardCharacter({
  character,
  leanRef,
}: {
  character: CharacterAsset;
  leanRef?: { current: number };
}) {
  const { scene } = useGLTF(character.path);
  const scale = character.transform.scale;
  const [rx, ry, rz] = character.transform.rotation ?? [0, 0, 0];
  const cast = useCastShadows();
  const fallbackLean = useRef(0);
  const rigRef = useRef<BoneRig>({ hips: null, spine: null });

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
    root.add(model);
    rigRef.current = findRig(root);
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

  useFrame(() => {
    const L = THREE.MathUtils.clamp(
      (leanRef ?? fallbackLean).current,
      -1.4,
      1.4
    );
    const { hips, spine } = rigRef.current;
    if (hips) hips.rotation.z = L * 0.32;
    if (spine) spine.rotation.z = L * 0.7;
  });

  return <primitive key={character.id} object={prepared} />;
}

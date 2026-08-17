"use client";

import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { BOARD_DECK_Y } from "../constants";
import type { CharacterAsset } from "../config/assets";

const HIDDEN_NAME =
  /shadow|ground|collider|helper|plane\.|blob|floor|disc/i;

/**
 * Personagem com pés no deck da prancha (não atravessa).
 */
export function SnowboardCharacter({ character }: { character: CharacterAsset }) {
  const { scene } = useGLTF(character.path);
  const scale = character.transform.scale;
  const [rx, ry, rz] = character.transform.rotation ?? [0, 0, 0];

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
    // Pés em y = BOARD_DECK_Y; centra XZ
    model.position.set(-center.x, -box.min.y + BOARD_DECK_Y, -center.z);
    root.add(model);
    return root;
  }, [scene, scale, rx, ry, rz]);

  return <primitive key={character.id} object={prepared} />;
}

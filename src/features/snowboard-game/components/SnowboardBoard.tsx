"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { BoardAsset } from "../config/assets";
import { useCastShadows } from "../useShadowQuality";

interface SnowboardBoardProps {
  board: BoardAsset;
}

const TARGET_LENGTH = 1.85;

const ORIENT_CANDIDATES: [number, number, number][] = [
  [Math.PI / 2, 0, Math.PI / 2],
  [Math.PI / 2, 0, -Math.PI / 2],
  [Math.PI / 2, Math.PI / 2, 0],
  [-Math.PI / 2, 0, Math.PI / 2],
  [Math.PI / 2, 0, 0],
  [0, 0, Math.PI / 2],
  [0, Math.PI / 2, Math.PI / 2],
];

/**
 * Escolhe rotação em que a prancha fica deitada (fino no Y) e longa no Z.
 */
function pickFlatOrientation(inner: THREE.Group) {
  let best: [number, number, number] = ORIENT_CANDIDATES[0]!;
  let bestScore = -Infinity;
  const size = new THREE.Vector3();
  for (const rot of ORIENT_CANDIDATES) {
    inner.rotation.set(rot[0], rot[1], rot[2]);
    inner.updateMatrixWorld(true);
    new THREE.Box3().setFromObject(inner).getSize(size);
    // Deitada: Y fino; comprimento no Z (frente)
    const score = size.z * 3 + size.x - size.y * 8;
    if (score > bestScore) {
      bestScore = score;
      best = rot;
    }
  }
  inner.rotation.set(best[0], best[1], best[2]);
}

export function SnowboardBoard({ board }: SnowboardBoardProps) {
  const { scene } = useGLTF(board.path);
  const [ox, oy, oz] = board.boardOffset;
  const cast = useCastShadows();

  const prepared = useMemo(() => {
    const root = new THREE.Group();
    const model = scene.clone(true);

    model.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => m.clone());
      } else if (mesh.material) {
        mesh.material = mesh.material.clone();
      }
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!Array.isArray(mat) && mat?.color) {
        mat.color.set(board.color);
        if ("roughness" in mat) mat.roughness = 0.38;
        if ("metalness" in mat) mat.metalness = 0.22;
      }
      mesh.castShadow = false;
      mesh.receiveShadow = false;
    });

    const box = new THREE.Box3().setFromObject(model);
    const size0 = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -center.y, -center.z);

    const inner = new THREE.Group();
    inner.add(model);
    pickFlatOrientation(inner);

    const longest = Math.max(size0.x, size0.y, size0.z);
    const scale = TARGET_LENGTH / longest;
    root.scale.setScalar(scale);
    root.add(inner);

    root.updateMatrixWorld(true);
    const fitted = new THREE.Box3().setFromObject(root);
    const fitCenter = fitted.getCenter(new THREE.Vector3());
    // Apoia a base da prancha em y≈0 (não o centro)
    const fitSize = fitted.getSize(new THREE.Vector3());
    root.position.set(-fitCenter.x, -fitted.min.y, -fitCenter.z);

    // Garante que não ficou de lado após o fit
    pickFlatOrientation(inner);
    root.updateMatrixWorld(true);
    const again = new THREE.Box3().setFromObject(root);
    const c2 = again.getCenter(new THREE.Vector3());
    root.position.x -= c2.x;
    root.position.z -= c2.z;
    root.position.y -= again.min.y;

    void fitSize;
    return root;
  }, [scene, board.color]);

  useEffect(() => {
    prepared.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      (child as THREE.Mesh).castShadow = cast;
    });
  }, [prepared, cast]);

  return (
    <group position={[ox, oy, oz]} rotation={[0, 0, 0]}>
      <primitive key={`${board.id}-${board.color}`} object={prepared} />
    </group>
  );
}

useGLTF.preload("/models/boards/classic-surf.glb");

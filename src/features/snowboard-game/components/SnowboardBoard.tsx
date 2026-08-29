"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { BoardAsset } from "../config/assets";
import { BOARD_TARGET_LENGTH } from "../constants";
import { useCastShadows } from "../useShadowQuality";

interface SnowboardBoardProps {
  board: BoardAsset;
}

const ORIENT_CANDIDATES: [number, number, number][] = [
  [Math.PI / 2, 0, Math.PI / 2],
  [Math.PI / 2, 0, -Math.PI / 2],
  [Math.PI / 2, Math.PI / 2, 0],
  [-Math.PI / 2, 0, Math.PI / 2],
  [Math.PI / 2, 0, 0],
  [0, 0, Math.PI / 2],
  [0, Math.PI / 2, Math.PI / 2],
  [0, 0, 0],
  [0, Math.PI, 0],
  [-Math.PI / 2, 0, 0],
  [Math.PI, 0, 0],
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
    const score = size.z * 3 + size.x - size.y * 8;
    if (score > bestScore) {
      bestScore = score;
      best = rot;
    }
  }
  inner.rotation.set(best[0], best[1], best[2]);
}

/** Skate/trenó Kenney já vêm no eixo certo — auto-orient tomba o modelo. */
function usesManualOrient(path: string) {
  return (
    path.includes("kenney-skateboard") ||
    path.includes("kenney-sled") ||
    path.includes("skateboard") ||
    path.includes("sled")
  );
}

export function SnowboardBoard({ board }: SnowboardBoardProps) {
  const { scene } = useGLTF(board.path);
  const [ox, oy, oz] = board.boardOffset;
  const cast = useCastShadows();
  const manual = usesManualOrient(board.path);
  /** Multiplicador fino opcional (padrão 1 = mesmo tamanho para todas) */
  const fineTune = board.transform.scale || 1;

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
    const center = box.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -center.y, -center.z);

    const inner = new THREE.Group();
    inner.add(model);

    if (manual) {
      const [rx, ry, rz] = board.transform.rotation ?? [0, 0, 0];
      inner.rotation.set(rx, ry, rz);
    } else {
      pickFlatOrientation(inner);
    }

    // Mede depois da orientação e força o mesmo comprimento no eixo longo (Z)
    root.add(inner);
    root.updateMatrixWorld(true);
    const oriented = new THREE.Box3().setFromObject(root);
    const size = oriented.getSize(new THREE.Vector3());
    const length = Math.max(size.z, size.x, 0.001);
    const scale = fineTune * (BOARD_TARGET_LENGTH / length);
    root.scale.setScalar(scale);

    const settle = () => {
      root.updateMatrixWorld(true);
      const fitted = new THREE.Box3().setFromObject(root);
      const c = fitted.getCenter(new THREE.Vector3());
      root.position.x -= c.x;
      root.position.z -= c.z;
      root.position.y -= fitted.min.y;
    };
    settle();

    if (!manual) {
      pickFlatOrientation(inner);
      settle();
    }

    return root;
  }, [scene, board.color, board.path, board.transform, manual, fineTune]);

  useEffect(() => {
    prepared.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      (child as THREE.Mesh).castShadow = cast;
    });
  }, [prepared, cast]);

  return (
    <group position={[ox, oy, oz]} rotation={[0, 0, 0]}>
      <primitive key={`${board.id}-${board.color}-${board.path}`} object={prepared} />
    </group>
  );
}

useGLTF.preload("/models/boards/classic-surf.glb");
useGLTF.preload("/models/boards/kenney-skateboard.glb");
useGLTF.preload("/models/boards/kenney-sled.glb");

"use client";

import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import type { Group, Material, Mesh } from "three";
import type { ModelTransform } from "../config/assets";

interface GlbModelProps {
  path: string;
  transform?: ModelTransform;
  castShadow?: boolean;
  receiveShadow?: boolean;
  emissiveTint?: string;
  colorTint?: string;
}

const HIDDEN_NAME =
  /shadow|ground|collider|helper|plane\.|blob|floor|disc/i;

function sanitizeScene(root: Group) {
  root.traverse((child) => {
    if (!(child as Mesh).isMesh) return;
    const mesh = child as Mesh;
    const name = `${mesh.name} ${mesh.parent?.name ?? ""}`;
    if (HIDDEN_NAME.test(name)) {
      mesh.visible = false;
      return;
    }
    const mat = mesh.material as Material & {
      transparent?: boolean;
      opacity?: number;
      alphaMode?: string;
    };
    // Planos semi-transparentes grandes = sombra embutida
    if (mat?.transparent && (mat.opacity ?? 1) < 0.85) {
      const geo = mesh.geometry;
      geo.computeBoundingBox();
      const box = geo.boundingBox;
      if (box) {
        const sx = box.max.x - box.min.x;
        const sy = box.max.y - box.min.y;
        const sz = box.max.z - box.min.z;
        if (sy < 0.05 && Math.max(sx, sz) > 1.5) {
          mesh.visible = false;
        }
      }
    }
  });
}

function applyShadows(root: Group, cast: boolean, receive: boolean) {
  root.traverse((child) => {
    if ((child as Mesh).isMesh) {
      const mesh = child as Mesh;
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
    }
  });
}

function applyColorTint(root: Group, hex: string) {
  root.traverse((child) => {
    if ((child as Mesh).isMesh) {
      const mesh = child as Mesh;
      if (!mesh.visible) return;
      // Clonar material antes de pintar — clone(true) compartilha materials do cache useGLTF
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => m.clone());
      } else if (mesh.material) {
        mesh.material = mesh.material.clone();
      }
      const mat = mesh.material as Material & {
        color?: { set: (v: string) => void };
        transparent?: boolean;
      };
      if (Array.isArray(mat)) return;
      if (mat?.transparent) return;
      if (mat?.color?.set) {
        mat.color.set(hex);
      }
    }
  });
}

function applyEmissiveTint(root: Group, hex: string) {
  root.traverse((child) => {
    if ((child as Mesh).isMesh) {
      const mesh = child as Mesh;
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => m.clone());
      } else if (mesh.material) {
        mesh.material = mesh.material.clone();
      }
      const mat = mesh.material as Material & {
        emissive?: { set: (v: string) => void };
        emissiveIntensity?: number;
      };
      if (Array.isArray(mat)) return;
      if (mat?.emissive?.set) {
        mat.emissive.set(hex);
        mat.emissiveIntensity = 0.6;
      }
    }
  });
}

export function GlbModel({
  path,
  transform,
  castShadow = false,
  receiveShadow = false,
  emissiveTint,
  colorTint,
}: GlbModelProps) {
  const { scene } = useGLTF(path);

  const clone = useMemo(() => {
    if (!scene) return null;
    const c = scene.clone(true);
    sanitizeScene(c);
    applyShadows(c, castShadow, receiveShadow);
    if (emissiveTint) applyEmissiveTint(c, emissiveTint);
    if (colorTint) applyColorTint(c, colorTint);
    return c;
  }, [scene, castShadow, receiveShadow, emissiveTint, colorTint]);

  // NÃO dispose geometry — clone compartilha buffers com o cache useGLTF

  if (!clone) return null;

  const scale = transform?.scale ?? 1;
  const rotation = transform?.rotation ?? [0, 0, 0];
  const position = transform?.position ?? [0, 0, 0];

  return (
    <group scale={[scale, scale, scale]} rotation={rotation} position={position}>
      <primitive object={clone} />
    </group>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Group, type Mesh } from "three";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";

const OBJ_URL = "/models/maps/winter-scene/WinterScene.obj";
const MTL_URL = "/models/maps/winter-scene/WinterScene.mtl";

interface WinterSceneMapProps {
  /** Escala do diorama no lobby */
  scale?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}

/**
 * Mapa WinterScene (Mountain Cabin) — OBJ/MTL para lobby/preview.
 * Cena estática; não usada como pista endless.
 */
export function WinterSceneMap({
  scale = 0.55,
  position = [0, -1.2, -2],
  rotation = [0, Math.PI * 1.08, 0],
}: WinterSceneMapProps) {
  const [scene, setScene] = useState<Group | null>(null);

  useEffect(() => {
    let cancelled = false;
    const mtlLoader = new MTLLoader();
    mtlLoader.setResourcePath("/models/maps/winter-scene/");
    mtlLoader.load(MTL_URL, (materials) => {
      materials.preload();
      const objLoader = new OBJLoader();
      objLoader.setMaterials(materials);
      objLoader.load(OBJ_URL, (object) => {
        if (cancelled) return;
        object.traverse((child) => {
          const mesh = child as Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = false;
            mesh.receiveShadow = true;
          }
        });
        setScene(object);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const content = useMemo(() => {
    if (!scene) return null;
    return <primitive object={scene} />;
  }, [scene]);

  if (!content) return null;

  return (
    <group scale={[scale, scale, scale]} position={position} rotation={rotation}>
      {content}
    </group>
  );
}

"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { createNoise2D } from "simplex-noise";

interface MountainTerrainProps {
  width?: number;
  height?: number;
  segments?: number;
}

export function MountainTerrain({
  width = 200,
  height = 600,
  segments = 150,
}: MountainTerrainProps) {
  const meshRef = useRef<THREE.Mesh>(null);

  const { geometry, colorAttribute } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height, segments, segments);
    const noise2D = createNoise2D();

    const positionAttribute = geo.attributes.position;
    const vertexCount = positionAttribute.count;

    const colors = new Float32Array(vertexCount * 3);
    const color = new THREE.Color();

    for (let i = 0; i < vertexCount; i++) {
      const x = positionAttribute.getX(i);
      const y = positionAttribute.getY(i);

      // Inclinação geral (quanto mais longe no Y, mais alto)
      let z = (y + height / 2) * 0.25;

      // Lombadas suaves
      const baseNoise = noise2D(x * 0.015, y * 0.015) * 8;

      // Vale no centro / montanhas nas laterais
      const distFromCenter = Math.abs(x) / (width / 2);
      const sideMountains = Math.pow(distFromCenter, 2) * 25;

      z += baseNoise + sideMountains;
      positionAttribute.setZ(i, z);

      if (z > 20) {
        color.setHSL(0.6, 0.1, 0.95);
      } else if (z > 5) {
        color.setHSL(0.58, 0.2, 0.88);
      } else {
        color.setHSL(0.55, 0.25, 0.78);
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    geo.computeVertexNormals();
    return {
      geometry: geo,
      colorAttribute: new THREE.BufferAttribute(colors, 3),
    };
  }, [width, height, segments]);

  geometry.setAttribute("color", colorAttribute);

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, -height / 2]}
      receiveShadow
      castShadow
    >
      <meshStandardMaterial
        vertexColors
        roughness={0.8}
        metalness={0.1}
        flatShading={false}
      />
    </mesh>
  );
}

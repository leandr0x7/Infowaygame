"use client";

import { Suspense, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import type { RootState } from "@react-three/fiber";
import type { WebGLRenderer } from "three";
import { preloadLoadout } from "../config/preload";
import { useSelectedBoard, useSelectedCharacter } from "../useSnowboardLoadout";
import { Player } from "./Player";
import { WinterSceneMap } from "./WinterSceneMap";

/** Câmera baixa na área plana — montanha só de fundo, não no topo. */
function LobbyCamera() {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(0.35, 1.45, 3.55);
    camera.lookAt(0, 0.55, 0.4);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

/** Neve plana sob o rider (palco do lobby). */
function FlatSnowPad() {
  return (
    <group position={[0, 0, 0.6]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[3.4, 40]} />
        <meshStandardMaterial
          color="#c8dce8"
          roughness={0.28}
          metalness={0.18}
          envMapIntensity={0.85}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[2.4, 3.35, 40]} />
        <meshStandardMaterial
          color="#9ec4dc"
          roughness={0.22}
          metalness={0.28}
          transparent
          opacity={0.92}
        />
      </mesh>
    </group>
  );
}

function LobbyScene() {
  return (
    <>
      <color attach="background" args={["#9bb4cc"]} />
      <fog attach="fog" args={["#b5c6d8", 8, 26]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[4, 10, 5]} intensity={1.45} />
      <hemisphereLight args={["#e8f1fa", "#8fa3b8", 0.65]} />
      <LobbyCamera />
      {/* Mapa abaixado / recuado = vale plano; pico fora do enquadramento */}
      <WinterSceneMap
        scale={0.48}
        position={[1.2, -3.6, -4.5]}
        rotation={[0.06, Math.PI * 1.12, 0]}
      />
      <FlatSnowPad />
      <group position={[0, 0.08, 1.05]}>
        <Player preview />
      </group>
    </>
  );
}

export function LobbyPreview3D({
  className = "",
}: {
  className?: string;
}) {
  const character = useSelectedCharacter();
  const board = useSelectedBoard();
  const glRef = useRef<WebGLRenderer | null>(null);

  useEffect(() => {
    preloadLoadout(character.path, board.path);
  }, [character.path, board.path]);

  /** Libera o contexto WebGL na saída — evita matar o GameCanvas no Play. */
  useEffect(() => {
    return () => {
      const gl = glRef.current;
      glRef.current = null;
      if (!gl) return;
      try {
        // Só dispose — WEBGL_lose_context não existe neste driver (runtime).
        gl.dispose();
      } catch {
        /* ignore */
      }
    };
  }, []);

  return (
    <div
      className={`h-52 w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950 lg:h-[min(28rem,46vh)] ${className}`}
    >
      <Canvas
        camera={{ position: [0.35, 1.45, 3.55], fov: 38 }}
        dpr={[1, 1]}
        className="!h-full !w-full"
        style={{ width: "100%", height: "100%" }}
        gl={{ antialias: false, alpha: false, powerPreference: "default" }}
        onCreated={(state: RootState) => {
          glRef.current = state.gl;
        }}
      >
        <Suspense fallback={null}>
          <LobbyScene />
        </Suspense>
      </Canvas>
    </div>
  );
}

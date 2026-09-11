"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { RootState } from "@react-three/fiber";
import * as THREE from "three";
import {
  sampleGroundSurfaceY,
  terrainMeshCount,
} from "../lib/terrainRaycast";
import { mapGrindRailCount } from "../lib/mapGrindRails";
import { propColliderCount } from "../lib/propColliders";
import {
  clearSnowboardGltfCache,
  preloadSnowboardAssets,
} from "../config/preload";
import { ShadowQualityProvider, useShadowQuality } from "../useShadowQuality";
import { useSnowboardState } from "../useSnowboardState";
import { useSnowboardPhysics } from "../useSnowboardPhysics";
import {
  useSelectedBoard,
  useSelectedCharacter,
} from "../useSnowboardLoadout";
import {
  DESCENT_ONLY,
  PLAYER_GROUND_OFFSET,
  RESORT_MAP_GLB,
  RIDE_SPAWN_SCROLL,
  START_SCROLL,
} from "../constants";
import { CameraRig } from "./CameraRig";
import { ExploreSky } from "./ExploreSky";
import { ExploreValleyFog } from "./ExploreValleyFog";
import { Player } from "./Player";
import { ProceduralSlope } from "./ProceduralSlope";
import { RouteMarkers } from "./RouteMarkers";
import { LiftRide } from "./LiftRide";
import { ExploreNpcs } from "./ExploreNpcs";
import { CarveTrail } from "./CarveTrail";
import { SnowWake } from "./SnowWake";
import { TreeReaction } from "./TreeReaction";
import type { PhysicsRef } from "../useSnowboardPhysics";

/** Isola falha de GLTF — não mata a pista. */
class GltfErrorBoundary extends Component<
  { children: ReactNode; label: string },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(err: Error) {
    console.error(
      `[ICE-DBG] scene branch failed (${this.props.label}): ${err.message}`
    );
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/**
 * Sonda de diagnóstico (só dev): `window.__INFO_ICE_DBG()` devolve estado de
 * render/câmera/física. Usada por `scripts/dbg-snowboard.mjs`.
 */
function DebugProbe({ physicsRef }: { physicsRef: PhysicsRef }) {
  const { gl, camera, scene } = useThree();
  const box = useRef(new THREE.Box3());

  useEffect(() => {
    const w = window as unknown as {
      __INFO_ICE_DBG?: () => unknown;
      __INFO_ICE_WARP?: (scroll: number, x?: number) => unknown;
    };
    w.__INFO_ICE_DBG = () => {
      let meshes = 0;
      let visibleMeshes = 0;
      const names: string[] = [];
      scene.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        meshes += 1;
        if (o.visible) visibleMeshes += 1;
        if (names.length < 12) names.push(o.name || "(anon)");
      });
      scene.updateMatrixWorld(true);
      box.current.makeEmpty();
      box.current.setFromObject(scene);
      const p = physicsRef.current;
      return {
        meshes,
        visibleMeshes,
        names,
        sceneBox: box.current.isEmpty()
          ? null
          : {
              min: box.current.min.toArray().map((n) => +n.toFixed(1)),
              max: box.current.max.toArray().map((n) => +n.toFixed(1)),
            },
        camera: {
          pos: camera.position.toArray().map((n) => +n.toFixed(2)),
          far: (camera as THREE.PerspectiveCamera).far,
          fov: (camera as THREE.PerspectiveCamera).fov,
        },
        player: {
          x: +p.playerX.toFixed(2),
          y: +p.playerY.toFixed(2),
          scroll: +p.worldScroll.toFixed(2),
          speed: +p.speed.toFixed(2),
          normalY: +p.normalY.toFixed(2),
        },
        terrainMeshes: terrainMeshCount(),
        propColliders: propColliderCount(),
        mapGrindRails: mapGrindRailCount(),
        render: { calls: gl.info.render.calls, tris: gl.info.render.triangles },
        drawing: gl.getContext().drawingBufferWidth,
        tone: {
          mapping: gl.toneMapping,
          exposure: gl.toneMappingExposure,
          colorSpace: gl.outputColorSpace,
        },
      };
    };
    /** Dev-only: teleporta o rider para um scroll (pass de escala / dbg). */
    w.__INFO_ICE_WARP = (scroll: number, x = 0) => {
      const p = physicsRef.current;
      p.worldScroll = scroll;
      p.playerX = x;
      p.speed = 4;
      p.airborne = false;
      p.airHeight = 0;
      p.grinding = false;
      p.playerY = sampleGroundSurfaceY(x, scroll) + PLAYER_GROUND_OFFSET;
      useSnowboardState.setState({
        worldScroll: p.worldScroll,
        playerX: p.playerX,
        speed: p.speed,
      });
      return {
        scroll: p.worldScroll,
        x: p.playerX,
        y: +p.playerY.toFixed(2),
      };
    };
    return () => {
      delete w.__INFO_ICE_DBG;
      delete w.__INFO_ICE_WARP;
    };
  }, [gl, camera, scene, physicsRef]);

  return null;
}

/**
 * A física usa `useFrame(..., 1)` (renderPriority > 0), o que desliga o render
 * automático do R3F — antes o `EffectComposer` do PostFX fazia o draw.
 * Sem post-processing, o desenho precisa ser explícito e no fim da fila.
 */
function WorldRender() {
  useFrame(({ gl, scene, camera }) => gl.render(scene, camera), 2);
  return null;
}

function GameScene({ shadows }: { shadows: boolean }) {
  const status = useSnowboardState((s) => s.status);
  const riding = status === "PLAYING";
  const inWorld = status === "PLAYING" || status === "LIFTING";
  const { snap, reset } = useSnowboardPhysics(riding);
  const prevStatus = useRef(status);

  useEffect(() => {
    // Não resetar ao desembarcar do teleférico (LIFTING → PLAYING)
    if (status === "PLAYING" && prevStatus.current !== "LIFTING") {
      reset();
    }
    prevStatus.current = status;
  }, [status, reset]);

  return (
    <>
      <color attach="background" args={["#b9cce4"]} />
      <GltfErrorBoundary label="Sky">
        <Suspense fallback={null}>
          <ExploreSky />
        </Suspense>
      </GltfErrorBoundary>
      <ExploreValleyFog physicsRef={snap} playing={inWorld} />
      {/* Neve estoura fácil: ambiente baixo + sol rasante para revelar o relevo */}
      <ambientLight intensity={0.12} color="#cfe0ff" />
      <hemisphereLight args={["#a9c9ee", "#59677a", 0.28]} />
      <directionalLight
        position={[-260, 90, -RIDE_SPAWN_SCROLL + 40]}
        intensity={1.35}
        color="#fff1dc"
        castShadow={shadows}
      />
      <CameraRig physicsRef={snap} playing={inWorld} />
      <GltfErrorBoundary label="Map">
        <ProceduralSlope physicsRef={snap} playing={inWorld} />
      </GltfErrorBoundary>
      <RouteMarkers physicsRef={snap} playing={inWorld} />
      <LiftRide physicsRef={snap} />
      {RESORT_MAP_GLB ? (
        <ExploreNpcs physicsRef={snap} playing={inWorld} />
      ) : null}
      <GltfErrorBoundary label="Player">
        <Suspense fallback={null}>
          <Player physicsRef={snap} playing={inWorld} />
        </Suspense>
      </GltfErrorBoundary>
      <CarveTrail physicsRef={snap} playing={riding} />
      <SnowWake physicsRef={snap} playing={riding} />
      <TreeReaction />
      {process.env.NODE_ENV === "production" ? null : (
        <DebugProbe physicsRef={snap} />
      )}
      <WorldRender />
    </>
  );
}

export function GameCanvas() {
  const shadows = useShadowQuality();
  const character = useSelectedCharacter();
  const board = useSelectedBoard();
  const [canvasKey, setCanvasKey] = useState(0);
  const remounts = useRef(0);
  const lostHandler = useRef<((e: Event) => void) | null>(null);

  useEffect(() => {
    preloadSnowboardAssets(character.path, board.path);
  }, [character.path, board.path]);

  const onCreated = useCallback((state: RootState) => {
    const gl = state.gl;
    gl.setClearColor("#b9cce4", 1);
    gl.toneMappingExposure = 0.78;
    const el = gl.domElement;

    if (lostHandler.current) {
      el.removeEventListener("webglcontextlost", lostHandler.current);
    }

    const onLost = (e: Event) => {
      e.preventDefault();
      if (remounts.current >= 3) {
        console.warn("[INFO ICE] WebGL context lost — remount limit reached");
        return;
      }
      remounts.current += 1;
      console.warn("[INFO ICE] WebGL context lost — clearing GLTF cache + remount");
      clearSnowboardGltfCache();
      window.setTimeout(() => setCanvasKey((k) => k + 1), 200);
    };
    lostHandler.current = onLost;
    el.addEventListener("webglcontextlost", onLost, false);
  }, []);

  useEffect(() => {
    return () => {
      lostHandler.current = null;
    };
  }, [canvasKey]);

  return (
    <div className="absolute inset-0 z-0" style={{ background: "#b9cce4" }}>
      <Canvas
        key={canvasKey}
        className="absolute inset-0 h-full w-full touch-none"
        style={{ background: "#b9cce4" }}
        camera={{
          position: [0, 28, -START_SCROLL + 18],
          fov: 42,
          near: 0.1,
          far: 3000,
        }}
        dpr={[1, 1]}
        shadows={false}
        gl={{
          antialias: !DESCENT_ONLY,
          alpha: false,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={onCreated}
      >
        <ShadowQualityProvider value={false}>
          <GameScene shadows={false} />
        </ShadowQualityProvider>
      </Canvas>
    </div>
  );
}

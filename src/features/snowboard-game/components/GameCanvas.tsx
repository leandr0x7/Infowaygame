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
  debugStructures,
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
import { useMissionState } from "../useMissionState";
import { useSnowboardPhysics } from "../useSnowboardPhysics";
import {
  useSelectedBoard,
  useSelectedCharacter,
} from "../useSnowboardLoadout";
import {
  CAM_FAR,
  DESCENT_ONLY,
  PLAYER_GROUND_OFFSET,
  RESORT_MAP_GLB,
  START_SCROLL,
} from "../constants";
import { CameraRig } from "./CameraRig";
import { RealSky } from "./RealSky";
import { sampleGroundHit } from "../lib/terrainRaycast";
import { getMapSpots } from "../lib/mapSpots";
import { ExploreValleyFog } from "./ExploreValleyFog";
import { Player } from "./Player";
import { ProceduralSlope } from "./ProceduralSlope";
import { RouteMarkers } from "./RouteMarkers";
import { LiftRide } from "./LiftRide";
import { PistaRiders } from "./PistaRiders";
import { CarveTrail } from "./CarveTrail";
import { ItemField } from "./ItemField";
import { MissionDirector } from "./MissionDirector";
import { PickupFx } from "./PickupFx";
import { AvalancheChase } from "./AvalancheChase";
import { QuizGates } from "./QuizGates";
import { AtmosphereFX } from "./AtmosphereFX";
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
  const { gl, camera, scene, get } = useThree();
  const box = useRef(new THREE.Box3());

  useEffect(() => {
    const w = window as unknown as {
      __INFO_ICE_DBG?: () => unknown;
      __INFO_ICE_WARP?: (scroll: number, x?: number, speed?: number) => unknown;
      __INFO_ICE_P?: () => unknown;
      __INFO_ICE_STEP?: (frames: number, dt?: number, onFrame?: () => void) => void;
      __INFO_ICE_MISSION?: () => unknown;
      __INFO_ICE_GROUND?: (x: number, scroll: number) => unknown;
      __INFO_ICE_SPOTS?: () => unknown;
    };
    w.__INFO_ICE_P = () => physicsRef.current;
    (w as unknown as { __INFO_ICE_SCENE?: () => THREE.Scene }).__INFO_ICE_SCENE = () => scene;
    // Avança quadros com dt fixo (painel oculto não roda rAF)
    w.__INFO_ICE_STEP = (frames, dt = 1 / 60, onFrame) => {
      const st = get();
      for (let i = 0; i < frames; i++) {
        st.clock.oldTime = performance.now() - dt * 1000;
        st.advance(performance.now(), true);
        onFrame?.();
      }
    };
    w.__INFO_ICE_GROUND = (x: number, scroll: number) => sampleGroundHit(x, scroll);
    w.__INFO_ICE_SPOTS = () => getMapSpots().map((s, i) => ({ i, ...s, item: useMissionState.getState().spotItens[i] }));
    (w as unknown as { __INFO_ICE_KICKERS?: () => unknown }).__INFO_ICE_KICKERS = () => debugStructures();
    w.__INFO_ICE_MISSION = () => {
      const m = useMissionState.getState();
      return { faseIdx: m.faseIdx, fases: m.fases.map((f) => [f.tipo, Math.round(f.inicio), Math.round(f.fim)]), progresso: m.progresso, pergunta: m.pergunta, portoes: m.portoes, pegos: Object.keys(m.pegos).map(Number) };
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
    w.__INFO_ICE_WARP = (scroll: number, x = 0, speed = 4) => {
      const p = physicsRef.current;
      p.worldScroll = scroll;
      p.playerX = x;
      p.yaw = 0;
      p.speed = speed;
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
      delete w.__INFO_ICE_MISSION;
      delete w.__INFO_ICE_GROUND;
      delete w.__INFO_ICE_P;
      delete w.__INFO_ICE_STEP;
      delete w.__INFO_ICE_SPOTS;
    };
  }, [gl, camera, scene, physicsRef, get]);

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

/** Sol atrás-esquerda da câmera: rider iluminado de frente pra câmera, sombras pra frente na pista. */
const SUN_OFFSET = new THREE.Vector3(-140, 120, 75);
/** Caixa de sombra: meia-largura e quanto à frente do rider ela fica. */
const SHADOW_HALF = 60;
const SHADOW_AHEAD = 30;

/**
 * Sol que acompanha o rider: sombra só numa caixa de 120 u à frente dele
 * (sombra na pista inteira pesaria no celular).
 */
function SunLight({ physicsRef, hiRes }: { physicsRef: PhysicsRef; hiRes: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null);
  const size = hiRes ? 2048 : 1024;
  // Props shadow-camera-* do R3F não recalculam a projeção (fica no ±5 padrão)
  useEffect(() => {
    const l = light.current;
    if (!l) return;
    const cam = l.shadow.camera;
    cam.left = -SHADOW_HALF;
    cam.right = SHADOW_HALF;
    cam.top = SHADOW_HALF;
    cam.bottom = -SHADOW_HALF;
    cam.near = 1;
    cam.far = 420;
    cam.updateProjectionMatrix();
    l.shadow.mapSize.set(size, size);
    l.shadow.map?.dispose();
    l.shadow.map = null;
  }, [size]);
  useFrame(() => {
    const l = light.current;
    if (!l) return;
    const p = physicsRef.current;
    // Centro da sombra à frente do rider (onde a câmera olha)
    const x = p.playerX + Math.sin(p.yaw) * SHADOW_AHEAD;
    const z = -p.worldScroll - Math.cos(p.yaw) * SHADOW_AHEAD;
    l.position.set(x + SUN_OFFSET.x, p.playerY + SUN_OFFSET.y, z + SUN_OFFSET.z);
    l.target.position.set(x, p.playerY, z);
    l.target.updateMatrixWorld();
  });
  return (
    <directionalLight
      ref={light}
      intensity={2.1}
      color="#fff1dc"
      castShadow
      // normalBias alto empurra a amostra pra fora da sombra (sumia tudo)
      shadow-bias={-0.0006}
      shadow-normalBias={0.04}
    />
  );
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
      <RealSky sunDir={SUN_OFFSET} />
      <ExploreValleyFog physicsRef={snap} playing={inWorld} />
      {/* Sol domina; preenchimento azulado fraco = sombra azul visível na neve (ref.).
          Preenchimento alto satura o branco no ACES e a sombra some. */}
      <ambientLight intensity={0.06} color="#dfe9ff" />
      {/* Céu azulado em cima; embaixo a neve rebate luz clara (não cinza) */}
      <hemisphereLight args={["#cfe0ff", "#b9c7d8", 0.36]} />
      <SunLight physicsRef={snap} hiRes={shadows} />
      <CameraRig physicsRef={snap} playing={inWorld} />
      <GltfErrorBoundary label="Map">
        <ProceduralSlope physicsRef={snap} playing={inWorld} />
      </GltfErrorBoundary>
      <RouteMarkers physicsRef={snap} playing={inWorld} />
      <LiftRide physicsRef={snap} />
      {RESORT_MAP_GLB ? (
        <GltfErrorBoundary label="PistaRiders">
          <Suspense fallback={null}>
            <PistaRiders physicsRef={snap} playing={riding} />
          </Suspense>
        </GltfErrorBoundary>
      ) : null}
      <GltfErrorBoundary label="Player">
        <Suspense fallback={null}>
          <Player physicsRef={snap} playing={inWorld} />
        </Suspense>
      </GltfErrorBoundary>
      <MissionDirector physicsRef={snap} playing={riding} />
      <ItemField physicsRef={snap} playing={riding} />
      <PickupFx />
      <AvalancheChase physicsRef={snap} playing={riding} />
      <QuizGates physicsRef={snap} playing={riding} />
      <AtmosphereFX physicsRef={snap} playing={riding} />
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
    gl.toneMappingExposure = 0.92;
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
          far: CAM_FAR,
        }}
        dpr={[1, 1]}
        shadows="soft"
        gl={{
          antialias: !DESCENT_ONLY,
          alpha: false,
          powerPreference: "default",
          failIfMajorPerformanceCaveat: false,
        }}
        onCreated={onCreated}
      >
        <ShadowQualityProvider value>
          <GameScene shadows={shadows} />
        </ShadowQualityProvider>
      </Canvas>
    </div>
  );
}

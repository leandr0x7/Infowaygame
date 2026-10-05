"use client";

import { Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  RESORT_DECK_NAME_HINTS,
  RESORT_MAP_GLB_PATH,
  RESORT_PEAK_NAME_HINTS,
} from "../config/resortMap";
import {
  RESORT_MAP_GLB,
  RIDE_SPAWN_SCROLL,
  RUN_FINISH_SCROLL,
  START_SCROLL,
} from "../constants";
import {
  registerTerrainMesh,
  unregisterTerrainMesh,
} from "../lib/terrainRaycast";
import {
  classifyPropName,
  clearPropColliders,
  registerPropCollider,
  registerPropCollidersFromObject3D,
} from "../lib/propColliders";
import { setMapSpots, type MapSpot } from "../lib/mapSpots";
import {
  registerMapGrindFromObject3D,
  clearMapGrindRails,
} from "../lib/mapGrindRails";

function isDeckMesh(name: string) {
  return RESORT_DECK_NAME_HINTS.some((h) => name.includes(h));
}

function isPeakMesh(name: string) {
  return RESORT_PEAK_NAME_HINTS.some((h) => name.includes(h));
}

// Neve bem branca (ref.): o relevo vem da luz/sombra, não de tinta escura
const SNOW_PISTE = new THREE.Color("#f1f6fc"); // packed — mais “lisa”
const SNOW_POWDER = new THREE.Color("#fbfdff"); // off-piste fofa
const SNOW_STEEP = new THREE.Color("#cbd9ea"); // gelo / face íngreme
const SNOW_VALLEY = new THREE.Color("#dce6f1"); // fundo do vale
const SNOW_CORD_GROOVE = new THREE.Color("#dde7f2"); // sulco corduroy
const SNOW_CORD_RIDGE = new THREE.Color("#f7fbff"); // crista groomed

/**
 * Neve fofa + corduroy no eixo (Etapas 15/21): piste tratada vs powder fora.
 */
function paintSnowVertexColors(
  geo: THREE.BufferGeometry,
  yMin: number,
  yMax: number
) {
  const pos = geo.attributes.position;
  const nrm = geo.attributes.normal;
  if (!pos || !nrm) return;
  const colors = new Float32Array(pos.count * 3);
  const span = Math.max(1e-3, yMax - yMin);
  const c = new THREE.Color();
  const tmp = new THREE.Color();
  // Meia-pista ~ PISTE_HALF em espaço Blender (antes do scale do fit)
  const pisteHalf = 34;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const steep = 1 - Math.min(1, Math.max(0, nrm.getY(i)));
    const h01 = (y - yMin) / span;
    const absX = Math.abs(x);
    const onPiste = absX < pisteHalf;
    const pisteAmt = 1 - Math.min(1, absX / (pisteHalf * 1.15));

    // Micro-relief barato (hash) — grão na neve
    const n =
      Math.sin(x * 0.37 + y * 0.21) * Math.cos(x * 0.11 - y * 0.29) * 0.5 +
      0.5;
    const grain = (n - 0.5) * (onPiste ? 0.035 : 0.09);

    c.copy(SNOW_POWDER)
      .lerp(SNOW_PISTE, pisteAmt * 0.85)
      .lerp(SNOW_STEEP, Math.min(1, steep * 2.2))
      .lerp(SNOW_VALLEY, (1 - h01) * 0.28);

    // Corduroy (gma-09): faixas no eixo mid — leitura “pista tratada”
    if (onPiste && absX < pisteHalf * 0.88) {
      const ribs = 0.5 + 0.5 * Math.sin(x * 2.65 + y * 0.02);
      const groom =
        pisteAmt *
        (0.55 + 0.45 * Math.sin(((h01 - 0.15) / 0.55) * Math.PI) * (h01 > 0.12 && h01 < 0.72 ? 1 : 0.35));
      c.lerp(SNOW_CORD_GROOVE, ribs * 0.28 * groom);
      c.lerp(SNOW_CORD_RIDGE, (1 - ribs) * 0.16 * groom);
    }

    // Powder off-piste um pouco mais clara / quente
    if (!onPiste) {
      tmp.set("#f7f9fd");
      c.lerp(tmp, 0.22);
    }

    c.offsetHSL(0, 0, grain);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
}

function hardenMaterial(mat: THREE.Material) {
  mat.side = THREE.DoubleSide;
  if ("fog" in mat) (mat as THREE.MeshStandardMaterial).fog = true;
}

/**
 * Colisores exportados pelo Blender como extras (`MAP_COLLIDERS`):
 * props mesclados por tile não têm um mesh por árvore.
 * Formato: [tipo, blenderX, blenderY, raio, altura].
 */
function registerExtraColliders(inner: THREE.Object3D) {
  const raw = inner.getObjectByName("MAP_COLLIDERS")?.userData?.colliders;
  if (typeof raw !== "string") return;
  const list = JSON.parse(raw) as [string, number, number, number, number][];
  const v = new THREE.Vector3();
  const scale = inner.getWorldScale(new THREE.Vector3()).x;
  list.forEach(([kind, bx, by, r, h], i) => {
    // Blender (x, y) → glTF (x, ·, −y) → mundo do jogo
    inner.localToWorld(v.set(bx, 0, -by));
    registerPropCollider({
      id: `${kind}_${i}`,
      kind: classifyPropName(kind) ?? "hard",
      x: v.x,
      scroll: -v.z,
      radius: r * scale,
      height: h * scale,
    });
  });
}

/** Pontos de itens (`MAP_SPOTS`): [tipo, blenderX, blenderY, z]. */
function registerSpots(inner: THREE.Object3D) {
  const raw = inner.getObjectByName("MAP_SPOTS")?.userData?.spots;
  if (typeof raw !== "string") return setMapSpots([]);
  const list = JSON.parse(raw) as [MapSpot["kind"], number, number, number][];
  const v = new THREE.Vector3();
  setMapSpots(
    list.map(([kind, bx, by, bz]) => {
      inner.localToWorld(v.set(bx, bz, -by));
      return { kind, x: v.x, y: v.y, scroll: -v.z };
    })
  );
}

function ResortMapInner() {
  const gltf = useGLTF(RESORT_MAP_GLB_PATH);
  const registered = useRef<THREE.Mesh[]>([]);
  const wrapRef = useRef<THREE.Group>(null);

  const { inner, fit } = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.updateMatrixWorld(true);
    const fullBox = new THREE.Box3().setFromObject(scene);
    // Fit pelo deck (raycast) — props/far peaks fora do span não podem encolher a pista
    const deckBox = new THREE.Box3();
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && isDeckMesh(mesh.name)) {
        deckBox.expandByObject(mesh);
      }
    });
    const box = deckBox.isEmpty() ? fullBox : deckBox;
    const zMin = box.min.z;
    const zMax = box.max.z;
    const spanZ = Math.max(1e-3, zMax - zMin);
    const runLen = RUN_FINISH_SCROLL - START_SCROLL;
    const scale = runLen / spanZ;
    const cx = (box.min.x + box.max.x) * 0.5;
    const yMin = box.min.y;

    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;

      const snow = isDeckMesh(mesh.name);
      const peak = isPeakMesh(mesh.name);
      mesh.castShadow = !snow;
      mesh.receiveShadow = true;
      // Deck em tiles: culling por tile (raycast não depende disso)
      mesh.frustumCulled = true;

      if (snow) {
        mesh.geometry.computeVertexNormals();
        paintSnowVertexColors(mesh.geometry, box.min.y, box.max.y);
        // Physical + sheen: neve fofa (não Standard plástico chapado)
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: "#ffffff",
          vertexColors: true,
          roughness: 0.97,
          metalness: 0,
          sheen: 0.55,
          sheenRoughness: 0.78,
          sheenColor: new THREE.Color("#eef5ff"),
          clearcoat: 0.06,
          clearcoatRoughness: 0.55,
          envMapIntensity: 0.35,
          side: THREE.DoubleSide,
          flatShading: false,
        });
        mesh.geometry.computeBoundingSphere();
        return;
      }

      if (peak) {
        mesh.geometry.computeVertexNormals();
        const far = /FAR_Peak/i.test(mesh.name);
        mesh.material = new THREE.MeshStandardMaterial({
          color: far ? "#a7b6c8" : "#8e9cae",
          roughness: far ? 0.96 : 0.92,
          metalness: 0.02,
          side: THREE.DoubleSide,
          flatShading: true,
        });
        mesh.castShadow = !far;
        mesh.geometry.computeBoundingSphere();
        return;
      }

      // Cristais da caverna: sem luz (brilham no escuro do túnel)
      if (/_Glow/.test(mesh.name)) {
        mesh.material = new THREE.MeshBasicMaterial({
          vertexColors: true,
          color: new THREE.Color(1.8, 1.8, 1.8),
          toneMapped: false,
        });
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        return;
      }

      // Esconder redes de proteção se sobrarem no GLB
      const label =
        mesh.parent &&
        mesh.parent.name &&
        !/^Cube|^Cylinder|^Cone|^Icosphere/i.test(mesh.parent.name)
          ? mesh.parent.name
          : mesh.name;
      if (
        /BNet|ANet|SafetyNet|RR_Net(?![A-Za-z])|AltNet|Alt2Net|RidgeNet|RidgeANet/i.test(
          label
        ) ||
        /BNet|ANet|SafetyNet|AltNet|RidgeNet/i.test(mesh.name)
      ) {
        mesh.visible = false;
        return;
      }

      // Props do Blender: manter materiais originais (wood/metal/flags/trees)
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      for (const m of mats) {
        if (m) hardenMaterial(m);
      }
      // Rastros de pista (como outros já passaram) — caminho legível sem redes
      if (/PisteTrack/i.test(mesh.name) || /PisteTrack/i.test(mesh.parent?.name ?? "")) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: "#6a7f94",
          roughness: 0.97,
          metalness: 0.02,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        mesh.renderOrder = 1;
        mesh.scale.multiplyScalar(1.15);
      }
      mesh.geometry.computeBoundingSphere();
    });

    return {
      inner: scene,
      fit: {
        scale,
        ox: -cx,
        oy: -yMin,
        oz: -zMin,
        summitZ: -START_SCROLL,
      },
    };
  }, [gltf.scene]);

  useLayoutEffect(() => {
    wrapRef.current?.updateMatrixWorld(true);
    const decks: THREE.Mesh[] = [];
    inner.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (isDeckMesh(mesh.name)) {
        registerTerrainMesh(mesh);
        decks.push(mesh);
      }
    });
    if (decks.length === 0) {
      inner.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh && decks.length === 0) {
          registerTerrainMesh(mesh);
          decks.push(mesh);
        }
      });
    }
    registered.current = decks;
    // Colisão: props em espaço de mundo já transformado
    wrapRef.current?.updateMatrixWorld(true);
    if (wrapRef.current) {
      registerPropCollidersFromObject3D(wrapRef.current);
      registerExtraColliders(inner);
      registerSpots(inner);
      registerMapGrindFromObject3D(wrapRef.current);
    }
    return () => {
      for (const m of registered.current) unregisterTerrainMesh(m);
      registered.current = [];
      clearPropColliders();
      clearMapGrindRails();
      setMapSpots([]);
    };
  }, [inner]);

  return (
    <group
      ref={wrapRef}
      position={[0, 0, fit.summitZ]}
      rotation={[0, Math.PI, 0]}
      scale={[fit.scale, fit.scale, fit.scale]}
    >
      <group position={[fit.ox, fit.oy, fit.oz]}>
        <primitive object={inner} />
      </group>
    </group>
  );
}

/** Piso de espera centrado na largada — evita cena vazia enquanto o GLB carrega. */
function ResortMapLoadingFallback() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -RIDE_SPAWN_SCROLL]}>
      <planeGeometry args={[220, 220]} />
      <meshBasicMaterial color="#dce8f4" />
    </mesh>
  );
}

export function ResortMapRoot() {
  return (
    <Suspense fallback={<ResortMapLoadingFallback />}>
      <ResortMapInner />
    </Suspense>
  );
}

if (RESORT_MAP_GLB) {
  useGLTF.preload(RESORT_MAP_GLB_PATH);
}

"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RIDE_SPAWN_SCROLL, RUN_FINISH_SCROLL, START_SCROLL, CHEGADA_SCROLL } from "../constants";
import {
  AVALANCHE,
  stepAvalanche,
  type AvalancheState,
} from "../lib/avalancheChase";
import { emitSplash } from "../lib/fxBus";
import { isTerrainReady, sampleGroundSurfaceY } from "../lib/terrainRaycast";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { emitPickupPopup } from "./PickupPopups";

const COLS = 26;
const ROWS = 3;
const SPACING = 5.2;
const DUST = 120;

/** Estrondo grave (ruído filtrado) — volume pela proximidade. */
function makeRumble() {
  try {
    const ctx = new AudioContext();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 160;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(lp).connect(gain).connect(ctx.destination);
    src.start();
    return {
      set: (v: number) => gain.gain.setTargetAtTime(v, ctx.currentTime, 0.15),
      close: () => void ctx.close(),
    };
  } catch {
    return null;
  }
}

/**
 * Avalanche descendo atrás do rider: parede de neve (1 InstancedMesh) + poeira
 * (Points) na frente, estrondo e tremida quando chega perto.
 */
export function AvalancheChase({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const state = useRef<AvalancheState>({ active: false, front: 0 });
  /** Já parou na chegada — só rearma depois do teleférico. */
  const spent = useRef(false);
  /** Onda passando por cima do rider soterrado (só visual): t<0 = desligado */
  const roll = useRef({ t: -1, front: 0 });
  const wasBuried = useRef(false);
  const puffs = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const colY = useMemo(() => new Float32Array(COLS), []);
  const colTimer = useRef(0);
  const rumble = useRef<ReturnType<typeof makeRumble>>(null);
  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() }),
    []
  );
  const seeds = useMemo(
    () => Array.from({ length: COLS * ROWS }, () => [Math.random() * 6.28, 0.75 + Math.random() * 0.6]),
    []
  );
  const dust = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(DUST * 3);
    for (let i = 0; i < DUST; i++) pos[i * 3 + 1] = -1e5;
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { geo, vel: new Float32Array(DUST * 3), life: new Float32Array(DUST), next: 0 };
  }, []);
  const setHazardBanner = useSnowboardState((s) => s.setHazardBanner);

  useEffect(
    () => () => {
      rumble.current?.close();
      dust.geo.dispose();
      setHazardBanner(null);
    },
    [dust, setHazardBanner]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = physicsRef.current;
    const s = state.current;
    if (!group.current || !puffs.current) return;

    if (!playing) {
      // Teleférico / fim: some e rearma para soltar de novo no cume
      s.active = false;
      spent.current = false;
      group.current.visible = false;
      rumble.current?.set(0);
      setHazardBanner(null);
      roll.current.t = -1;
      wasBuried.current = false;
      if (useSnowboardState.getState().soterrado) useSnowboardState.setState({ soterrado: false });
      return;
    }

    // Renasce: o rider sai da neve no mesmo lugar, a avalanche lá atrás
    if (wasBuried.current && p.buried <= 0) {
      wasBuried.current = false;
      useSnowboardState.setState({ soterrado: false });
      p.speed = 5;
      p.shakeBoost = Math.max(p.shakeBoost, 0.4);
      emitPickupPopup({ sx: 0.5, sy: 0.42, xp: 0, label: "Renasceu! Corre!" });
    }
    if (!s.active) {
      if (!spent.current && p.worldScroll > RIDE_SPAWN_SCROLL + AVALANCHE.releaseAfter && p.worldScroll < CHEGADA_SCROLL) {
        s.active = true;
        s.front = p.worldScroll - AVALANCHE.startGap;
        rumble.current ??= makeRumble();
      } else {
        group.current.visible = false;
        return;
      }
    }

    const runT = (p.worldScroll - START_SCROLL) / (RUN_FINISH_SCROLL - START_SCROLL);
    const ev = stepAvalanche(s, p.worldScroll, runT, dt);
    const gap = p.worldScroll - s.front;

    if (ev === "hit" && p.buried <= 0) {
      useSnowboardState.setState((st) => ({ score: Math.max(0, st.score - AVALANCHE.xpPenalty), soterrado: true }));
      p.buried = AVALANCHE.buryTime;
      wasBuried.current = true;
      p.shakeBoost = Math.max(p.shakeBoost, 1.4);
      emitSplash(1);
      emitPickupPopup({ sx: 0.5, sy: 0.42, xp: -AVALANCHE.xpPenalty, label: "Soterrado!" });
      roll.current = { t: 0, front: p.worldScroll - 4 };
    }
    // A onda segue rolando por cima do rider por ~1,6 s (visual)
    if (roll.current.t >= 0) {
      roll.current.t += dt;
      roll.current.front += 20 * dt;
      if (roll.current.t > 1.6) roll.current.t = -1;
    }
    const front = roll.current.t >= 0 ? roll.current.front : s.front;
    const visGap = p.worldScroll - front;
    if (gap < 60) p.shakeBoost = Math.max(p.shakeBoost, (1 - gap / 60) * 0.45);
    rumble.current?.set(roll.current.t >= 0 ? 0.5 : Math.max(0, 1 - gap / 130) * 0.4);
    setHazardBanner(
      p.buried > 0
        ? null
        : ev === "warn" || gap < AVALANCHE.warnGap
        ? `AVALANCHE! ${Math.max(0, Math.round(gap / 5) * 5)} m`
        : null
    );
    // Chegou na vila: a avalanche para antes da chegada
    if (s.front > CHEGADA_SCROLL - 40) {
      s.active = false;
      spent.current = true;
    }

    // Visual só quando está no alcance da câmera
    group.current.visible = visGap < 260;
    if (!group.current.visible) return;

    const x0 = p.playerX - ((COLS - 1) * SPACING) / 2;
    colTimer.current -= dt;
    if (colTimer.current <= 0 && isTerrainReady()) {
      colTimer.current = 0.12; // ~4 raycasts/frame em média
      for (let c = 0; c < COLS; c++) colY[c] = sampleGroundSurfaceY(x0 + c * SPACING, front);
    }

    const t = performance.now() / 1000;
    let k = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const [ph, sc] = seeds[k]!;
        const size = (5.5 - r * 0.9) * sc! + Math.sin(t * 3 + ph!) * 0.6;
        tmp.p.set(
          x0 + c * SPACING + Math.sin(t + ph!) * 1.2,
          colY[c]! + size * 0.55 + r * 2.2 + Math.abs(Math.sin(t * 2.2 + ph!)) * 1.2,
          -(front - r * 5.5)
        );
        tmp.q.setFromEuler(tmp.e.set(t * 1.3 + ph!, t * 0.7 + ph!, 0));
        tmp.s.setScalar(size);
        puffs.current.setMatrixAt(k++, tmp.m.compose(tmp.p, tmp.q, tmp.s));
      }
    }
    puffs.current.instanceMatrix.needsUpdate = true;

    // Poeira voando à frente da parede
    const pos = dust.geo.attributes.position!.array as Float32Array;
    for (let n = 0; n < 4; n++) {
      const i = dust.next;
      dust.next = (dust.next + 1) % DUST;
      const c = Math.floor(Math.random() * COLS);
      pos.set([x0 + c * SPACING, colY[c]! + 2 + Math.random() * 6, -(front + 1)], i * 3);
      dust.vel.set([(Math.random() - 0.5) * 6, 2 + Math.random() * 4, -(14 + Math.random() * 10)], i * 3);
      dust.life[i] = 1.2;
    }
    for (let i = 0; i < DUST; i++) {
      if (dust.life[i]! <= 0) continue;
      dust.life[i]! -= dt;
      dust.vel[i * 3 + 1]! -= 3 * dt;
      for (let a = 0; a < 3; a++) pos[i * 3 + a]! += dust.vel[i * 3 + a]! * dt;
      if (dust.life[i]! <= 0) pos[i * 3 + 1] = -1e5;
    }
    dust.geo.attributes.position!.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <instancedMesh ref={puffs} args={[undefined, undefined, COLS * ROWS]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#f3f7fd" roughness={1} flatShading />
      </instancedMesh>
      <points geometry={dust.geo} frustumCulled={false}>
        <pointsMaterial color="#ffffff" size={0.9} transparent opacity={0.7} depthWrite={false} />
      </points>
    </group>
  );
}

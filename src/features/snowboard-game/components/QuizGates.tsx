"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { emitBurst, sfx } from "../lib/fxBus";
import { ITEM_BY_ID } from "../lib/knowledge";
import { LABEL_ASPECT, labelTexture } from "../lib/labelTextures";
import {
  PONTOS,
  PORTAO_LARGURA,
  centrosOpcoes,
  opcaoEscolhida,
  type Pergunta,
} from "../lib/missions";
import { isTerrainReady, sampleGroundSurfaceY } from "../lib/terrainRaycast";
import { useMissionState } from "../useMissionState";
import { useSnowboardState } from "../useSnowboardState";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { emitPickupPopup } from "./PickupPopups";

/** Ancora os portões na linha do rider quando faltam isso para chegar. */
const ANCHOR_AHEAD = 140;
const MAX_CRYSTALS = 64;
const VERDE = new THREE.Color("#4ade80");
const VERMELHO = new THREE.Color("#f87171");
const BRANCO = new THREE.Color("#ffffff");

type Runtime = {
  q: Pergunta;
  anchorX: number | null;
  ground: number;
  /** -1 pendente; senão índice escolhido (null por fora vira -2) */
  escolha: number;
  animT: number;
};

/**
 * Portões-resposta de cristal: 2–3 aberturas com nomes, só uma certa.
 * Cristais num InstancedMesh; placas uma por opção (≤ 36 na descida).
 */
export function QuizGates({
  physicsRef,
  playing,
}: {
  physicsRef: PhysicsRef;
  playing: boolean;
}) {
  const fases = useMissionState((s) => s.fases);
  const perguntas = useMemo(
    () => fases.flatMap((f) => (f.tipo === "portoes" ? f.perguntas : [])),
    [fases]
  );
  const rt = useRef<Runtime[]>([]);
  const signs = useRef<(THREE.Mesh | null)[][]>([]);
  const shells = useRef<THREE.InstancedMesh>(null);
  const prevScroll = useRef<number | null>(null);
  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3(), dir: new THREE.Vector3(), face: new THREE.Quaternion() }),
    []
  );
  const signGeo = useMemo(() => new THREE.PlaneGeometry(LABEL_ASPECT.portao * 2.1, 2.1), []);

  useEffect(() => {
    rt.current = perguntas.map((q) => ({ q, anchorX: null, ground: 0, escolha: -1, animT: 0 }));
    signs.current = perguntas.map(() => []);
    useSnowboardState.setState({ gatesTotal: perguntas.length, gatesPassed: 0, gatesMissed: 0 });
  }, [perguntas]);

  useEffect(() => () => signGeo.dispose(), [signGeo]);

  useFrame((state, delta) => {
    const shellMesh = shells.current;
    if (!shellMesh) return;
    const p = physicsRef.current;
    const t = state.clock.elapsedTime;
    const prev = prevScroll.current;
    state.camera.getWorldDirection(tmp.dir);
    tmp.face.setFromEuler(tmp.e.set(0, Math.atan2(-tmp.dir.x, -tmp.dir.z), 0));
    // Teleférico / volta ao topo: portões valem de novo
    if (prev != null && p.worldScroll < prev - 40) {
      for (const r of rt.current) {
        r.anchorX = null;
        r.escolha = -1;
      }
    }

    let nextQ: Pergunta | null = null;
    let k = 0;
    rt.current.forEach((r, qi) => {
      const ahead = r.q.scroll - p.worldScroll;
      if (r.anchorX == null) {
        if (!playing || ahead > ANCHOR_AHEAD || ahead < 0 || !isTerrainReady()) return;
        r.anchorX = THREE.MathUtils.clamp(p.playerX, -60, 60);
        r.ground = sampleGroundSurfaceY(r.anchorX, r.q.scroll);
      }
      if (r.escolha === -1 && ahead > 0 && (!nextQ || r.q.scroll < nextQ.scroll)) nextQ = r.q;

      // Cruzou a linha do portão neste frame?
      if (playing && r.escolha === -1 && prev != null && prev < r.q.scroll && p.worldScroll >= r.q.scroll && p.worldScroll - prev < 40) {
        responder(r, p.playerX);
      }
      if (r.escolha !== -1) r.animT += delta;

      // Cristais nas bordas das aberturas
      const n = r.q.opcoes.length;
      const cs = centrosOpcoes(n);
      const pop = r.escolha >= 0 && r.q.opcoes[r.escolha] === r.q.correta ? Math.max(0, 1 - r.animT / 0.5) : 1;
      const lift = (1 - pop) * 6;
      const near = ahead > -30 && ahead < ANCHOR_AHEAD + 20;
      for (let b = 0; b <= n && k < MAX_CRYSTALS; b++) {
        const x = r.anchorX + (b === n ? cs[n - 1]! + PORTAO_LARGURA / 2 : cs[b]! - PORTAO_LARGURA / 2);
        tmp.p.set(x, r.ground + 2.6 + lift, -r.q.scroll);
        tmp.q.setFromEuler(tmp.e.set(0, t * 0.4 + b + qi, b % 2 ? 0.08 : -0.08));
        const sc = near ? pop : 0;
        tmp.s.set(1.9 * sc, 5.2 * sc, 1.4 * sc);
        shellMesh.setMatrixAt(k++, tmp.m.compose(tmp.p, tmp.q, tmp.s));
      }

      // Placas
      const row = signs.current[qi] ?? [];
      row.forEach((sign, oi) => {
        if (!sign) return;
        sign.visible = near;
        sign.position.set(r.anchorX! + cs[oi]!, r.ground + 7.2 + Math.sin(t * 2 + oi) * 0.15, -r.q.scroll);
        sign.quaternion.copy(tmp.face);
      });
    });
    shellMesh.count = k;
    shellMesh.visible = k > 0;
    shellMesh.instanceMatrix.needsUpdate = true;
    useMissionState.getState().setPergunta(nextQ);
    if (playing) prevScroll.current = p.worldScroll;

    function responder(r: Runtime, playerX: number) {
      const n = r.q.opcoes.length;
      const idx = opcaoEscolhida(n, playerX - r.anchorX!);
      const escolhido = idx == null ? null : r.q.opcoes[idx]!;
      const ok = escolhido === r.q.correta;
      r.escolha = idx ?? -2;
      r.animT = 0;
      const st = useSnowboardState.getState();
      const pts = st.pontuar(ok ? PONTOS.portaoCerto : PONTOS.portaoErrado, ok);
      useSnowboardState.setState((s) => ({
        gatesPassed: s.gatesPassed + (ok ? 1 : 0),
        gatesMissed: s.gatesMissed + (ok ? 0 : 1),
      }));
      const mission = useMissionState.getState();
      mission.registrarPortao(ok);
      // Feedback com a dica do que o aluno escolheu (ou do certo, se passou por fora)
      mission.registrar(escolhido ?? r.q.correta, ok);
      const row = signs.current[rt.current.indexOf(r)] ?? [];
      row.forEach((sign, oi) => {
        const mat = sign?.material as THREE.MeshBasicMaterial | undefined;
        if (!mat) return;
        if (r.q.opcoes[oi] === r.q.correta) mat.color.copy(VERDE);
        else if (oi === idx) mat.color.copy(VERMELHO);
      });
      emitBurst(playerX, r.ground + 2, -r.q.scroll, ok, true);
      if (ok) sfx.certo();
      else {
        sfx.errado();
        physicsRef.current.shakeBoost = Math.max(physicsRef.current.shakeBoost, 0.9);
      }
      emitPickupPopup({ sx: 0.5, sy: 0.32, xp: pts, label: ok ? "Portão certo!" : "Portão errado" });
    }
  });

  return (
    <>
      <instancedMesh ref={shells} args={[undefined, undefined, MAX_CRYSTALS]} frustumCulled={false} renderOrder={3}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color="#8fd3ff"
          emissive="#3b9dff"
          emissiveIntensity={0.35}
          roughness={0.12}
          metalness={0.05}
          transparent
          opacity={0.55}
          depthWrite={false}
          flatShading
        />
      </instancedMesh>
      {perguntas.map((q, qi) =>
        q.opcoes.map((id, oi) => (
          <mesh
            key={`${qi}-${oi}-${id}`}
            ref={(m) => {
              (signs.current[qi] ??= [])[oi] = m;
            }}
            geometry={signGeo}
            visible={false}
            renderOrder={5}
          >
            <meshBasicMaterial
              map={labelTexture(ITEM_BY_ID[id]!.nome, "portao")}
              color={BRANCO}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))
      )}
    </>
  );
}

"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PhysicsRef } from "../useSnowboardPhysics";
import { softDot } from "../lib/softDot";

/** Grãos de pó (pontos) e torrões (pedaços) — pools fixos, sem alocação por frame. */
const GRAOS = 240;
const TORROES = 40;

type Particula = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  /** Altura da neve onde nasceu: abaixo disso "pousa" e some */
  chao: number;
  size: number;
};

const nova = (): Particula => ({ x: 0, y: -1e4, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, chao: 0, size: 1 });

/**
 * Neve que a prancha empurra — no MUNDO (fica para trás, não anda com o rider).
 *
 * A direção é a do deslize lateral da prancha: no carve a borda joga a neve
 * para fora da curva; no freio (prancha atravessada) a neve vai para a frente,
 * no sentido em que a prancha está varrendo. Quanto mais ela derrapa, mais
 * forte e mais alto o leque. Pouso solta um anel de pó.
 */
export function SnowSpray({ physicsRef }: { physicsRef: PhysicsRef }) {
  const pontos = useRef<THREE.Points>(null!);
  const pedacos = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const graos = useMemo(() => Array.from({ length: GRAOS }, nova), []);
  const torroes = useMemo(() => Array.from({ length: TORROES }, nova), []);
  const buf = useMemo(
    () => ({ pos: new Float32Array(GRAOS * 3).fill(-1e4), cor: new Float32Array(GRAOS * 4) }),
    []
  );
  const prev = useRef<{ x: number; z: number } | null>(null);
  const acc = useRef(0);
  const accT = useRef(0);
  const iG = useRef(0);
  const iT = useRef(0);
  const noAr = useRef(0);
  const accAr = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = physicsRef.current;
    const z = -p.worldScroll;

    // Velocidade real no mundo (inclui o deslize de lado); teleporte zera
    let vx = 0;
    let vz = 0;
    if (prev.current) {
      const dx = p.playerX - prev.current.x;
      const dz = z - prev.current.z;
      if (Math.abs(dx) + Math.abs(dz) < 6 && dt > 0) {
        vx = dx / dt;
        vz = dz / dt;
      }
    }
    prev.current = { x: p.playerX, z };
    const speed = Math.hypot(vx, vz);

    // Nariz (f) e direita (r) da prancha no plano
    const fx = Math.sin(p.yaw);
    const fz = -Math.cos(p.yaw);
    const rx = Math.cos(p.yaw);
    const rz = Math.sin(p.yaw);
    const vf = vx * fx + vz * fz;
    const lx = vx - vf * fx;
    const lz = vz - vf * fz;
    const lat = Math.hypot(lx, lz);
    // Para onde a prancha empurra a neve
    let dX: number;
    let dZ: number;
    if (lat > 0.6) {
      dX = lx / lat;
      dZ = lz / lat;
    } else {
      // Carve limpo: borda joga para fora da curva (yawVel > 0 = curva à direita)
      const fora = -(Math.sign(p.yawVel) || 1);
      dX = rx * fora;
      dZ = rz * fora;
    }
    const curva = Math.min(1, (Math.abs(p.yawVel) * speed) / 22);
    const empurra = lat * 0.9 + curva * 7 + p.brake * speed * 0.55;

    const naNeve = !p.airborne && !p.grinding && speed > 0.6;
    const po = p.snowType === "powder" || p.snowType === "off" || p.snowType === "slush";
    const gelo = p.snowType === "ice";
    const tipo = po ? 1.7 : gelo ? 0.55 : 1;

    const solta = (g: Particula, ox: number, oz: number, ux: number, uz: number, forca: number, alto: number) => {
      const along = (Math.random() - 0.5) * 1.3;
      g.x = p.playerX + fx * along + ox + (Math.random() - 0.5) * 0.15;
      g.z = z + fz * along + oz + (Math.random() - 0.5) * 0.15;
      g.y = p.playerY + 0.04;
      g.chao = p.playerY - 0.25;
      const herda = 0.2 + Math.random() * 0.35;
      const k = forca * (0.45 + Math.random() * 0.75);
      g.vx = vx * herda + ux * k + (Math.random() - 0.5) * 1.4;
      g.vz = vz * herda + uz * k + (Math.random() - 0.5) * 1.4;
      g.vy = alto * (0.6 + Math.random() * 0.9);
      g.max = g.life = (po ? 0.75 : 0.5) + Math.random() * 0.6;
      g.size = 0.6 + Math.random() * 0.8;
    };

    // —— Pó contínuo: rastro leve reto, leque forte no carve/freio ——
    if (naNeve) acc.current += dt * Math.min(220, (3 + speed * 0.35 + empurra * 9) * tipo);
    while (acc.current >= 1) {
      acc.current -= 1;
      const g = graos[iG.current]!;
      iG.current = (iG.current + 1) % GRAOS;
      // Nasce na borda do lado que empurra
      solta(g, dX * 0.24, dZ * 0.24, dX, dZ, empurra, 1 + empurra * 0.28);
    }

    // —— Torrões: só quando a borda arranca neve de verdade ——
    if (naNeve && empurra > 3) accT.current += dt * (empurra - 3) * 2.2 * (gelo ? 1.4 : 1);
    while (accT.current >= 1) {
      accT.current -= 1;
      const t = torroes[iT.current]!;
      iT.current = (iT.current + 1) % TORROES;
      solta(t, dX * 0.3, dZ * 0.3, dX, dZ, empurra * 1.1, 1.6 + empurra * 0.3);
      t.max = t.life = 0.8 + Math.random() * 0.5;
      t.size = 0.5 + Math.random() * 0.7;
    }

    // —— Decolagem: o lábio solta uma nuvem de neve para trás e para baixo ——
    if (p.justJumped && speed > 2) {
      const n = Math.min(40, 14 + Math.round(speed));
      for (let i = 0; i < n; i++) {
        const g = graos[iG.current]!;
        iG.current = (iG.current + 1) % GRAOS;
        const lado = (Math.random() - 0.5) * 2;
        solta(g, rx * lado * 0.5, rz * lado * 0.5, -vx / speed + rx * lado * 0.6, -vz / speed + rz * lado * 0.6, 2 + speed * 0.12, 1.1);
        // Começa com a velocidade do rider (sai junto) e fica para trás
        g.vx += vx * 0.45;
        g.vz += vz * 0.45;
      }
    }

    // —— No ar: a prancha vai soltando a neve grudada no começo do voo ——
    noAr.current = p.airborne && !p.grinding ? noAr.current + dt : 0;
    if (p.airborne && noAr.current < 0.7 && speed > 2) {
      accAr.current += dt * 45 * (1 - noAr.current / 0.7);
      while (accAr.current >= 1) {
        accAr.current -= 1;
        const g = graos[iG.current]!;
        iG.current = (iG.current + 1) % GRAOS;
        solta(g, 0, 0, -vx / speed, -vz / speed, 1, 0.3);
        g.y = p.playerY + 0.05;
        g.chao = p.playerY - p.airHeight - 0.1;
        g.vx += vx * 0.6;
        g.vz += vz * 0.6;
      }
    }

    // —— Pouso: anel de pó para todos os lados ——
    if (p.justLanded) {
      const n = Math.min(60, 18 + Math.round(speed * 1.2));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
        const g = graos[iG.current]!;
        iG.current = (iG.current + 1) % GRAOS;
        solta(g, Math.cos(a) * 0.4, Math.sin(a) * 0.4, Math.cos(a), Math.sin(a), 3 + speed * 0.12, 1.4);
      }
    }

    const passo = (g: Particula, grav: number, arrasto: number) => {
      if (g.life <= 0) return false;
      g.life -= dt;
      g.vy -= grav * dt;
      const k = Math.exp(-arrasto * dt);
      g.vx *= k;
      g.vz *= k;
      g.x += g.vx * dt;
      g.y += g.vy * dt;
      g.z += g.vz * dt;
      // Caiu na neve: assenta e some rápido
      if (g.y < g.chao) {
        g.y = g.chao;
        g.vy = 0;
        g.vx *= 0.5;
        g.vz *= 0.5;
        g.life = Math.min(g.life, 0.15);
      }
      return g.life > 0;
    };

    let algum = false;
    for (let i = 0; i < GRAOS; i++) {
      const g = graos[i]!;
      const vivo = passo(g, 7.5, 2.4);
      buf.pos[i * 3] = g.x;
      buf.pos[i * 3 + 1] = vivo ? g.y : -1e4;
      buf.pos[i * 3 + 2] = g.z;
      const u = vivo ? g.life / g.max : 0;
      // Entra rápido, some devagar
      const a = Math.min(1, (1 - u) * 6) * u;
      buf.cor[i * 4] = 0.96;
      buf.cor[i * 4 + 1] = 0.98;
      buf.cor[i * 4 + 2] = 1;
      buf.cor[i * 4 + 3] = a * 0.85 * Math.min(1, g.size);
      if (vivo) algum = true;
    }
    if (pontos.current) {
      const geo = pontos.current.geometry;
      geo.attributes.position!.needsUpdate = true;
      geo.attributes.color!.needsUpdate = true;
      pontos.current.visible = algum;
    }

    if (pedacos.current) {
      let vis = false;
      for (let i = 0; i < TORROES; i++) {
        const t = torroes[i]!;
        if (passo(t, 13, 0.9)) {
          vis = true;
          const u = t.life / t.max;
          dummy.position.set(t.x, t.y, t.z);
          dummy.rotation.set(t.life * 7, t.life * 5, t.life * 3);
          dummy.scale.setScalar(t.size * (0.35 + u * 0.65));
        } else {
          dummy.position.set(0, -1e4, 0);
          dummy.scale.setScalar(0.001);
        }
        dummy.updateMatrix();
        pedacos.current.setMatrixAt(i, dummy.matrix);
      }
      pedacos.current.instanceMatrix.needsUpdate = true;
      pedacos.current.visible = vis;
    }
  });

  return (
    <group>
      <points ref={pontos} visible={false} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[buf.pos, 3]} />
          <bufferAttribute attach="attributes-color" args={[buf.cor, 4]} />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.55}
          map={softDot()}
          transparent
          depthWrite={false}
          sizeAttenuation
        />
      </points>
      <instancedMesh ref={pedacos} args={[undefined, undefined, TORROES]} visible={false} frustumCulled={false}>
        <dodecahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial color="#eef6fc" roughness={0.9} flatShading />
      </instancedMesh>
    </group>
  );
}

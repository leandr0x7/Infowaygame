"use client";

import type { ReactNode } from "react";

/**
 * 20 banners animados com personagens e cenas (10 femininos, 10 masculinos).
 * Arte original em SVG; as animações usam SMIL (animate/animateTransform/animateMotion),
 * então não dependem de CSS extra. Área segura do desenho: x 60–340, y 20–100 (viewBox 400×120).
 */

const pr = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1e4) / 1e4;
};
const n2 = (v: number) => Math.round(v * 100) / 100;
const INF = "indefinite";

function Fundo({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`relative isolate h-full w-full overflow-hidden ${className}`}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice">
        {children}
      </svg>
    </div>
  );
}

/** Estrelinha de 4 pontas centrada em (0,0). */
const BRILHO = "M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z";
const CORACAO = "M0 -3 C-4 -9 -12 -6 -10 0 C-9 4 -4 7 0 11 C4 7 9 4 10 0 C12 -6 4 -9 0 -3Z";

function Pisca({ x, y, s = 1, cor = "#fff", dur = 2, atraso = 0 }: { x: number; y: number; s?: number; cor?: string; dur?: number; atraso?: number }) {
  return (
    <path d={BRILHO} fill={cor} transform={`translate(${n2(x)} ${n2(y)}) scale(${n2(s)})`}>
      <animate attributeName="opacity" values="0.1;1;0.1" dur={`${n2(dur)}s`} begin={`${n2(-atraso)}s`} repeatCount={INF} />
    </path>
  );
}

function Estrelas({ n, seed, alturaMax = 120, cor = "#fff" }: { n: number; seed: number; alturaMax?: number; cor?: string }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={n2(pr(i + seed) * 400)} cy={n2(pr(i * 3 + seed + 7) * alturaMax)} r={n2(0.4 + pr(i + seed + 3) * 1.1)} fill={cor}>
          <animate attributeName="opacity" values="0.2;1;0.2" dur={`${n2(1.5 + pr(i + seed) * 3)}s`} begin={`${n2(-pr(i + seed + 1) * 3)}s`} repeatCount={INF} />
        </circle>
      ))}
    </>
  );
}

/** Algo que atravessa a tela em linha (nuvens, carros...). */
function Passa({ y, dur, atraso = 0, de = 440, ate = -80, children }: { y: number; dur: number; atraso?: number; de?: number; ate?: number; children: ReactNode }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`${de} ${y};${ate} ${y}`} dur={`${dur}s`} begin={`${n2(-atraso)}s`} repeatCount={INF} />
      {children}
    </g>
  );
}

function Nuvem({ s = 1, cor = "#fff", op = 0.9 }: { s?: number; cor?: string; op?: number }) {
  return (
    <g transform={`scale(${s})`} fill={cor} opacity={op}>
      <ellipse cx="0" cy="0" rx="18" ry="7" />
      <ellipse cx="-9" cy="-4" rx="9" ry="7" />
      <ellipse cx="6" cy="-6" rx="11" ry="9" />
    </g>
  );
}

// ════════════════════════════ FEMININOS ════════════════════════════

function Borboleta({ c1, c2 }: { c1: string; c2: string }) {
  const asa = (
    <>
      <path d="M0 0 C-4 -12 -17 -13 -15 -3 C-14 2 -7 3 0 0Z" fill={c1} stroke="#4c1d95" strokeWidth="0.5" />
      <path d="M0 0 C-3 5 -12 11 -9 13 C-5 15 -2 7 0 0Z" fill={c2} stroke="#4c1d95" strokeWidth="0.5" />
      <circle cx="-9" cy="-5" r="1.8" fill="#fff" opacity="0.75" />
    </>
  );
  return (
    <g>
      <g>
        <animateTransform attributeName="transform" type="scale" values="1 1;0.2 1;1 1" dur="0.32s" repeatCount={INF} />
        {asa}
        <g transform="scale(-1 1)">{asa}</g>
      </g>
      <ellipse rx="1.3" ry="6" fill="#3b0764" />
      <path d="M0 -6 L-3 -10 M0 -6 L3 -10" stroke="#3b0764" strokeWidth="0.7" fill="none" />
    </g>
  );
}

function FlorSimples({ x, y, r, cor }: { x: number; y: number; r: number; cor: string }) {
  return (
    <g transform={`translate(${n2(x)} ${n2(y)})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cy={n2(-r * 0.6)} rx={n2(r * 0.42)} ry={n2(r * 0.62)} fill={cor} transform={`rotate(${a})`} />
      ))}
      <circle r={n2(r * 0.25)} fill="#fde047" />
    </g>
  );
}

function Borboletas() {
  const voos = [
    { p: "M-30 70 C60 20 120 100 200 50 S340 10 440 60", d: 11, c1: "#f472b6", c2: "#a855f7", s: 2, a: 0 },
    { p: "M-30 40 C80 90 160 10 240 60 S360 90 440 30", d: 13, c1: "#38bdf8", c2: "#818cf8", s: 1.7, a: 4 },
    { p: "M-30 90 C70 60 150 30 220 80 S330 30 440 80", d: 9, c1: "#fb923c", c2: "#facc15", s: 1.5, a: 6 },
    { p: "M-30 25 C90 50 170 0 260 30 S350 60 440 20", d: 15, c1: "#e879f9", c2: "#f9a8d4", s: 1.4, a: 9 },
  ];
  return (
    <Fundo className="bg-gradient-to-br from-fuchsia-200 via-pink-200 to-violet-300">
      <path d="M0 104 C80 92 160 108 240 98 C320 90 360 104 400 98 L400 120 L0 120Z" fill="#86efac" />
      {Array.from({ length: 16 }, (_, i) => (
        <FlorSimples key={i} x={12 + i * 25 + pr(i) * 8} y={104 + pr(i + 3) * 10} r={5 + pr(i + 6) * 3} cor={["#f472b6", "#c084fc", "#fff", "#fb7185"][i % 4]!} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Pisca key={i} x={30 + pr(i + 20) * 340} y={10 + pr(i + 30) * 70} s={0.8} dur={1.6 + pr(i) * 2} atraso={pr(i + 4) * 3} />
      ))}
      {voos.map((v, i) => (
        <g key={i}>
          <animateMotion path={v.p} dur={`${v.d}s`} begin={`-${v.a}s`} repeatCount={INF} />
          <g transform={`scale(${v.s})`}>
            <Borboleta c1={v.c1} c2={v.c2} />
          </g>
        </g>
      ))}
    </Fundo>
  );
}

function Castelo() {
  return (
    <Fundo className="bg-gradient-to-b from-indigo-900 via-purple-700 to-pink-400">
      <Estrelas n={30} seed={3} alturaMax={60} />
      {/* fogos */}
      {[
        { x: 90, y: 30, c: "#f9a8d4", a: 0 },
        { x: 320, y: 26, c: "#fde047", a: 1.4 },
        { x: 250, y: 18, c: "#a5f3fc", a: 2.4 },
      ].map((f, k) => (
        <g key={k} transform={`translate(${f.x} ${f.y})`}>
          <g opacity="0">
            <animate attributeName="opacity" values="0;1;0;0" keyTimes="0;0.1;0.55;1" dur="3.2s" begin={`${-f.a}s`} repeatCount={INF} />
            <animateTransform attributeName="transform" type="scale" values="0.1;1;1.15;1.15" keyTimes="0;0.4;0.55;1" dur="3.2s" begin={`${-f.a}s`} repeatCount={INF} />
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i} transform={`rotate(${i * 30})`}>
                <line x1="0" y1="-4" x2="0" y2="-16" stroke={f.c} strokeWidth="1.4" strokeLinecap="round" />
                <circle cy="-18" r="1.3" fill={f.c} />
              </g>
            ))}
          </g>
        </g>
      ))}
      {/* castelo */}
      <g>
        <path d="M0 108 C80 96 140 100 200 98 C270 96 330 100 400 106 L400 120 L0 120Z" fill="#4c1d95" />
        <rect x="158" y="66" width="84" height="44" fill="#fbcfe8" />
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={158 + i * 9.6} y="61" width="5.5" height="6" fill="#fbcfe8" />
        ))}
        <rect x="146" y="48" width="18" height="62" fill="#f9a8d4" />
        <rect x="236" y="48" width="18" height="62" fill="#f9a8d4" />
        <rect x="189" y="34" width="22" height="76" fill="#fce7f3" />
        <polygon points="142,49 155,22 168,49" fill="#db2777" />
        <polygon points="232,49 245,22 258,49" fill="#db2777" />
        <polygon points="185,35 200,4 215,35" fill="#be185d" />
        {[
          [155, 22],
          [245, 22],
          [200, 4],
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <line x1="0" y1="0" x2="0" y2="-8" stroke="#fff" strokeWidth="0.8" />
            <path d="M0 -8 L8 -6 L0 -4Z" fill="#fde047">
              <animateTransform attributeName="transform" type="skewY" values="0;-12;0;8;0" dur="1.6s" begin={`${-i * 0.4}s`} repeatCount={INF} />
            </path>
          </g>
        ))}
        <path d="M192 110 L192 94 C192 86 208 86 208 94 L208 110Z" fill="#831843" />
        {[
          [151, 60],
          [241, 60],
          [151, 80],
          [241, 80],
          [196, 50],
          [196, 68],
          [170, 78],
          [226, 78],
        ].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="7" height="9" rx="3.5" fill="#fde68a">
            <animate attributeName="opacity" values="0.6;1;0.7;1;0.6" dur={`${2 + (i % 3)}s`} begin={`${-i * 0.3}s`} repeatCount={INF} />
          </rect>
        ))}
      </g>
      {/* lanternas subindo */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = 20 + pr(i + 50) * 360;
        const d = 9 + pr(i + 60) * 6;
        return (
          <g key={i}>
            <animateMotion path={`M${n2(x)} 125 C${n2(x + 8)} 90 ${n2(x - 8)} 50 ${n2(x + 5)} -15`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 70) * d)}s`} repeatCount={INF} />
            <circle r="4.5" fill="#fdba74" opacity="0.35" />
            <rect x="-2" y="-2.6" width="4" height="5.2" rx="1" fill="#fb923c" />
            <rect x="-1.2" y="-1.4" width="2.4" height="2.8" fill="#fef3c7" />
          </g>
        );
      })}
    </Fundo>
  );
}

function Sereia() {
  return (
    <Fundo className="bg-gradient-to-b from-cyan-400 via-sky-700 to-blue-950">
      {/* raios de luz */}
      {[60, 150, 250, 330].map((x, i) => (
        <polygon key={x} points={`${x},0 ${x + 26},0 ${x + 60},120 ${x - 10},120`} fill="#e0f2fe" opacity="0.1">
          <animate attributeName="opacity" values="0.04;0.16;0.04" dur={`${4 + i}s`} begin={`${-i}s`} repeatCount={INF} />
        </polygon>
      ))}
      {/* areia e algas */}
      <path d="M0 110 C90 102 180 114 260 106 C330 100 370 110 400 106 L400 120 L0 120Z" fill="#a16207" opacity="0.7" />
      {[20, 48, 90, 300, 335, 372].map((x, i) => (
        <path key={x} d={`M${x} 120 C${x - 8} 100 ${x + 8} 90 ${x - 2} 70 C${x - 8} 60 ${x + 4} 55 ${x} 48`} stroke={i % 2 ? "#16a34a" : "#15803d"} strokeWidth="4" fill="none" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values={`-5 ${x} 120;5 ${x} 120;-5 ${x} 120`} dur={`${3 + (i % 3)}s`} repeatCount={INF} />
        </path>
      ))}
      {/* peixinhos */}
      {[
        { y: 30, d: 12, a: 0, c: "#fde047" },
        { y: 92, d: 16, a: 5, c: "#fb923c" },
        { y: 50, d: 10, a: 8, c: "#f472b6" },
      ].map((f, i) => (
        <Passa key={i} y={f.y} dur={f.d} atraso={f.a}>
          <ellipse rx="5" ry="3" fill={f.c} />
          <path d="M4 0 L9 -3 L9 3Z" fill={f.c} />
          <circle cx="-2.5" cy="-0.6" r="0.7" fill="#111" />
        </Passa>
      ))}
      {/* sereia */}
      <g>
        <animateMotion path="M-70 70 C60 40 140 90 220 60 S360 40 470 70" dur="14s" repeatCount={INF} rotate="auto" />
        <g transform="scale(1.7)">
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-14 3 2;12 3 2;-14 3 2" dur="1.2s" repeatCount={INF} />
            <path d="M3 -1 C-6 -2 -14 0 -22 4 L-22 6 C-14 5 -6 6 3 4Z" fill="#14b8a6" />
            <path d="M-2 0 C-8 0 -14 2 -20 4" stroke="#5eead4" strokeWidth="0.6" fill="none" />
            <path d="M-21 5 L-31 -3 L-27 5 L-31 13Z" fill="#2dd4bf" stroke="#0f766e" strokeWidth="0.5" />
          </g>
          <ellipse cx="8" cy="1" rx="6" ry="3" fill="#fcd9b6" />
          <circle cx="9" cy="-1.2" r="1.4" fill="#a855f7" />
          <circle cx="9" cy="2.6" r="1.4" fill="#a855f7" />
          <line x1="11" y1="0" x2="20" y2="4" stroke="#fcd9b6" strokeWidth="1.6" strokeLinecap="round" />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-6 14 -2;6 14 -2;-6 14 -2" dur="1.2s" repeatCount={INF} />
            <path d="M17 -5 C10 -10 0 -8 -8 -3 C-2 -5 4 -3 9 -1 C11 -3 14 -3 17 -2Z" fill="#f43f5e" />
          </g>
          <circle cx="15" cy="-1" r="4" fill="#fcd9b6" />
          <path d="M12 -4 C14 -6 18 -6 19 -3 C17 -4 14 -4 12 -2Z" fill="#f43f5e" />
          <circle cx="17" cy="-1.4" r="0.6" fill="#1e293b" />
        </g>
      </g>
      {/* bolhas */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = 10 + pr(i + 80) * 380;
        const d = 5 + pr(i + 90) * 5;
        return (
          <circle key={i} r={n2(1 + pr(i + 95) * 2.2)} fill="none" stroke="#e0f2fe" strokeWidth="0.8" opacity="0.8">
            <animateMotion path={`M${n2(x)} 125 C${n2(x - 6)} 80 ${n2(x + 6)} 40 ${n2(x)} -10`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 99) * d)}s`} repeatCount={INF} />
          </circle>
        );
      })}
    </Fundo>
  );
}

function Coracoes() {
  return (
    <Fundo className="bg-gradient-to-br from-rose-300 via-pink-400 to-fuchsia-500">
      <defs>
        <radialGradient id="bp-coracao-brilho">
          <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 20 }, (_, i) => {
        const x = 5 + pr(i + 10) * 390;
        const d = 5 + pr(i + 20) * 5;
        const cor = ["#fff", "#fecdd3", "#be123c", "#f9a8d4", "#e11d48"][i % 5]!;
        return (
          <g key={i}>
            <animateMotion path={`M${n2(x)} -15 C${n2(x + 15)} 30 ${n2(x - 15)} 80 ${n2(x + 8)} 135`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 30) * d)}s`} repeatCount={INF} />
            <path d={CORACAO} fill={cor} opacity="0.85" transform={`scale(${n2(0.4 + pr(i + 40) * 0.5)}) rotate(${n2((pr(i) - 0.5) * 40)})`} />
          </g>
        );
      })}
      <circle cx="200" cy="60" r="55" fill="url(#bp-coracao-brilho)">
        <animate attributeName="opacity" values="0.5;1;0.5" dur="1.4s" repeatCount={INF} />
      </circle>
      <g transform="translate(200 56)">
        <g>
          <animateTransform attributeName="transform" type="scale" values="2.6;3;2.6;2.9;2.6" keyTimes="0;0.15;0.3;0.45;1" dur="1.4s" repeatCount={INF} />
          <path d={CORACAO} fill="#e11d48" stroke="#fff" strokeWidth="0.8" />
          <ellipse cx="-5" cy="-1" rx="2" ry="1.2" fill="#fff" opacity="0.6" transform="rotate(-40 -5 -1)" />
        </g>
      </g>
      {Array.from({ length: 8 }, (_, i) => (
        <Pisca key={i} x={150 + pr(i + 50) * 100} y={20 + pr(i + 60) * 80} s={0.7} dur={1.2 + pr(i) * 1.5} atraso={pr(i + 3) * 2} />
      ))}
    </Fundo>
  );
}

function Unicornio() {
  const perna = (x: number, atraso: number) => (
    <g>
      <animateTransform attributeName="transform" type="rotate" values={`-28 ${x} 5;28 ${x} 5;-28 ${x} 5`} dur="0.5s" begin={`${atraso}s`} repeatCount={INF} />
      <line x1={x} y1="5" x2={x} y2="17" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
      <rect x={x - 2} y="16" width="4" height="2.4" rx="1" fill="#c084fc" />
    </g>
  );
  const arco = ["#ef4444", "#f97316", "#facc15", "#4ade80", "#38bdf8", "#a855f7"];
  return (
    <Fundo className="bg-gradient-to-b from-sky-300 via-pink-200 to-violet-200">
      {[
        { y: 22, d: 14, a: 0, s: 1.1 },
        { y: 40, d: 18, a: 7, s: 0.8 },
        { y: 16, d: 11, a: 4, s: 0.7 },
      ].map((c, i) => (
        <Passa key={i} y={c.y} dur={c.d} atraso={c.a}>
          <Nuvem s={c.s} />
        </Passa>
      ))}
      {/* arco-íris ondulando */}
      {arco.map((cor, i) => {
        const y = 54 + i * 3.2;
        const d1 = `M-10 ${y} C40 ${y - 8} 90 ${y + 8} 140 ${y} S200 ${y - 6} 222 ${y + 2}`;
        const d2 = `M-10 ${y} C40 ${y + 8} 90 ${y - 8} 140 ${y} S200 ${y + 6} 222 ${y + 2}`;
        return (
          <path key={cor} d={d1} stroke={cor} strokeWidth="3.4" fill="none" opacity="0.9">
            <animate attributeName="d" values={`${d1};${d2};${d1}`} dur="1s" repeatCount={INF} />
          </path>
        );
      })}
      {/* chão de nuvens */}
      <Passa y={108} dur={6} de={0} ate={-200}>
        {Array.from({ length: 16 }, (_, i) => (
          <ellipse key={i} cx={i * 40} cy="6" rx="26" ry="12" fill="#fff" />
        ))}
      </Passa>
      {/* unicórnio */}
      <g transform="translate(250 66) scale(1.5)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="0.5s" repeatCount={INF} />
          {perna(-10, -0.25)}
          {perna(10, 0)}
          <path d="M-15 -3 C-26 -6 -28 4 -24 12 C-22 4 -20 2 -15 0Z" fill="#a855f7" />
          <path d="M-15 -1 C-22 2 -22 8 -20 12 C-19 6 -17 4 -15 2Z" fill="#f472b6" />
          <ellipse rx="16" ry="9" fill="#fff" stroke="#e9d5ff" strokeWidth="0.6" />
          {perna(-6, 0)}
          {perna(13, -0.25)}
          <path d="M10 -4 L16 -16 L22 -14 L16 -2Z" fill="#fff" />
          <ellipse cx="22" cy="-16" rx="7" ry="4.5" fill="#fff" transform="rotate(20 22 -16)" />
          <polygon points="19,-20 23,-34 25,-19" fill="#facc15" stroke="#ca8a04" strokeWidth="0.5" />
          <circle cx="24" cy="-17" r="1" fill="#1e1b4b" />
          <circle cx="27" cy="-13.5" r="0.6" fill="#f9a8d4" />
          <path d="M14 -19 C7 -15 7 -8 9 -1 C11 -7 13 -11 18 -15Z" fill="#ec4899" />
          <path d="M17 -21 C12 -19 10 -14 11 -9 C13 -13 15 -16 19 -18Z" fill="#8b5cf6" />
        </g>
      </g>
      {Array.from({ length: 10 }, (_, i) => (
        <Pisca key={i} x={20 + i * 20} y={50 + pr(i + 7) * 20} s={0.7} cor={arco[i % arco.length]} dur={0.8 + pr(i) * 0.8} atraso={pr(i + 1)} />
      ))}
    </Fundo>
  );
}

function Fada() {
  const caminho = "M200 60 C260 10 330 30 300 60 C270 90 230 90 200 60 C170 30 110 25 100 60 C90 95 150 100 200 60";
  return (
    <Fundo className="bg-[radial-gradient(ellipse_at_50%_110%,#166534_0%,#052e16_45%,#020617_100%)]">
      <Estrelas n={25} seed={12} alturaMax={50} />
      {/* cogumelos e flores que brilham */}
      <path d="M0 108 C100 100 200 112 300 104 C350 100 380 106 400 104 L400 120 L0 120Z" fill="#14532d" />
      {[
        [40, 104, 1],
        [70, 108, 0.7],
        [345, 104, 1.1],
        [372, 108, 0.7],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <rect x="-2.5" y="-10" width="5" height="10" rx="2" fill="#fef3c7" />
          <path d="M-11 -9 C-10 -20 10 -20 11 -9Z" fill="#e11d48" />
          <circle cx="-4" cy="-14" r="1.6" fill="#fff" />
          <circle cx="4" cy="-12" r="1.3" fill="#fff" />
        </g>
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <g key={`f${i}`} transform={`translate(${n2(100 + i * 22 + pr(i) * 8)} ${n2(106 + pr(i + 2) * 6)})`}>
          <circle r="5" fill="#a5f3fc" opacity="0.25">
            <animate attributeName="opacity" values="0.1;0.45;0.1" dur={`${n2(2 + pr(i) * 2)}s`} repeatCount={INF} />
          </circle>
          <circle r="1.8" fill="#cffafe" />
        </g>
      ))}
      {/* vaga-lumes */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = pr(i + 40) * 400;
        const y = 30 + pr(i + 41) * 70;
        return (
          <circle key={`v${i}`} r="1.4" fill="#d9f99d">
            <animateMotion path={`M${n2(x)} ${n2(y)} c10 -8 20 6 8 14 c-10 6 -18 -4 -8 -14`} dur={`${n2(5 + pr(i) * 4)}s`} repeatCount={INF} />
            <animate attributeName="opacity" values="0;1;0" dur={`${n2(1.5 + pr(i + 3) * 2)}s`} begin={`${n2(-pr(i + 5) * 2)}s`} repeatCount={INF} />
          </circle>
        );
      })}
      {/* rastro de brilho */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={`r${i}`}>
          <animateMotion path={caminho} dur="10s" begin={`${n2(-(i + 1) * 0.14)}s`} repeatCount={INF} />
          <path d={BRILHO} fill={i % 2 ? "#fde047" : "#f0abfc"} transform={`scale(${n2(1.5 - i * 0.12)})`} opacity={n2(0.9 - i * 0.09)} />
        </g>
      ))}
      {/* fada */}
      <g>
        <animateMotion path={caminho} dur="10s" repeatCount={INF} />
        <g transform="scale(1.8)">
        <circle r="12" fill="#fef9c3" opacity="0.18" />
        <g>
          <animateTransform attributeName="transform" type="scale" values="1 1;0.3 1;1 1" dur="0.22s" repeatCount={INF} />
          <ellipse cx="-6" cy="-6" rx="6" ry="3.4" fill="#a5f3fc" opacity="0.75" transform="rotate(-30 -6 -6)" />
          <ellipse cx="6" cy="-6" rx="6" ry="3.4" fill="#a5f3fc" opacity="0.75" transform="rotate(30 6 -6)" />
          <ellipse cx="-5" cy="-1" rx="4" ry="2.2" fill="#f0abfc" opacity="0.7" transform="rotate(20 -5 -1)" />
          <ellipse cx="5" cy="-1" rx="4" ry="2.2" fill="#f0abfc" opacity="0.7" transform="rotate(-20 5 -1)" />
        </g>
        <path d="M-3.5 6 L0 -4 L3.5 6Z" fill="#ec4899" />
        <line x1="-1" y1="6" x2="-1.5" y2="10" stroke="#fcd9b6" strokeWidth="0.9" />
        <line x1="1" y1="6" x2="1.5" y2="10" stroke="#fcd9b6" strokeWidth="0.9" />
        <circle cy="-6.5" r="2.6" fill="#fcd9b6" />
        <path d="M-2.8 -7 C-3 -10 3 -10 2.8 -7 C2 -8.4 -2 -8.4 -2.8 -7Z" fill="#facc15" />
        <circle cy="-10" r="1.3" fill="#facc15" />
        <line x1="2" y1="-2" x2="7" y2="-7" stroke="#fef3c7" strokeWidth="0.6" />
        <path d={BRILHO} fill="#fde047" transform="translate(7.5 -7.5) scale(0.6)" />
        </g>
      </g>
    </Fundo>
  );
}

function GataLua() {
  return (
    <Fundo className="bg-gradient-to-b from-indigo-950 via-violet-900 to-fuchsia-800">
      <Estrelas n={40} seed={21} alturaMax={90} />
      <circle cx="270" cy="56" r="56" fill="#fef9c3" opacity="0.12">
        <animate attributeName="opacity" values="0.08;0.2;0.08" dur="4s" repeatCount={INF} />
      </circle>
      <circle cx="270" cy="56" r="40" fill="#fef9c3" />
      <circle cx="256" cy="44" r="6" fill="#fde68a" opacity="0.6" />
      <circle cx="284" cy="66" r="8" fill="#fde68a" opacity="0.5" />
      <circle cx="276" cy="36" r="3.5" fill="#fde68a" opacity="0.6" />
      {/* estrela cadente */}
      <line x1="0" y1="0" x2="30" y2="0" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0">
        <animateMotion path="M60 10 L180 60" dur="6s" repeatCount={INF} rotate="auto" keyPoints="0;0;1;1" keyTimes="0;0.7;0.82;1" calcMode="linear" />
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.7;0.75;0.82;1" dur="6s" repeatCount={INF} />
      </line>
      {[
        { y: 40, d: 26, a: 4, s: 1.2 },
        { y: 70, d: 32, a: 18, s: 1 },
      ].map((c, i) => (
        <Passa key={i} y={c.y} dur={c.d} atraso={c.a}>
          <Nuvem s={c.s} cor="#c4b5fd" op={0.45} />
        </Passa>
      ))}
      {/* telhados */}
      <path d="M0 120 L0 98 L40 84 L80 98 L80 92 L130 76 L180 92 L180 100 L225 96 L320 96 L360 84 L400 92 L400 120Z" fill="#1e1b4b" />
      <rect x="100" y="70" width="8" height="12" fill="#1e1b4b" />
      {[
        [30, 102],
        [120, 96],
        [150, 104],
        [370, 100],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="6" height="7" fill="#fde68a">
          <animate attributeName="opacity" values="1;1;0.3;1" keyTimes="0;0.6;0.7;1" dur={`${5 + i}s`} repeatCount={INF} />
        </rect>
      ))}
      {/* gatinha */}
      <g transform="translate(272 97) scale(1.6)" fill="#0f0a1f">
        <path d="M9 -2 C20 -2 22 -12 18 -20" stroke="#0f0a1f" strokeWidth="3" fill="none" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="-12 9 -2;16 9 -2;-12 9 -2" dur="3s" repeatCount={INF} />
        </path>
        <path d="M-10 0 C-12 -8 -9 -18 -2 -20 C5 -21 10 -12 10 0Z" />
        <circle cx="1" cy="-24" r="7" />
        <polygon points="-5,-28 -6,-36 -1,-30" />
        <polygon points="3,-30 8,-36 7,-28" />
        <polygon points="-6,-31 -10,-34 -10,-28" fill="#f472b6" />
        <polygon points="-6,-31 -2,-34 -2,-28" fill="#f472b6" />
        <circle cx="-6" cy="-31" r="1.2" fill="#ec4899" />
        {[-2, 4].map((x) => (
          <ellipse key={x} cx={x} cy="-24.5" rx="1.3" ry="1.5" fill="#fde047">
            <animate attributeName="ry" values="1.5;1.5;0.15;1.5;1.5" keyTimes="0;0.9;0.94;0.97;1" dur="4s" repeatCount={INF} />
          </ellipse>
        ))}
      </g>
    </Fundo>
  );
}

function Sakura() {
  return (
    <Fundo className="bg-gradient-to-b from-rose-200 via-pink-100 to-orange-100">
      <circle cx="120" cy="52" r="20" fill="#fb7185" opacity="0.75" />
      <path d="M40 104 L120 46 L138 52 L150 46 L240 104Z" fill="#c4b5fd" opacity="0.7" />
      <path d="M112 52 L120 46 L138 52 L150 46 L158 52 L148 60 L138 56 L128 61Z" fill="#fff" />
      <path d="M0 104 C100 98 200 108 300 102 C350 99 380 104 400 102 L400 120 L0 120Z" fill="#fbcfe8" />
      {/* galho balançando */}
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-2 0 0;2 0 0;-2 0 0" dur="5s" repeatCount={INF} />
        <path d="M-5 8 C40 12 70 24 110 22 C140 20 160 30 190 26 M60 18 C70 30 80 36 96 40 M130 22 C140 10 150 6 166 6" stroke="#5b3a29" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        {Array.from({ length: 26 }, (_, i) => {
          const x = 10 + pr(i + 3) * 180;
          const y = 4 + pr(i + 9) * 34;
          return (
            <g key={i} transform={`translate(${n2(x)} ${n2(y)})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cy="-3" rx="2.2" ry="3.2" fill={i % 3 ? "#fbcfe8" : "#f9a8d4"} transform={`rotate(${a})`} />
              ))}
              <circle r="1" fill="#be185d" />
            </g>
          );
        })}
      </g>
      {/* menina de sombrinha */}
      <g transform="translate(300 104) scale(1.6)">
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4 9 -20;4 9 -20;-4 9 -20" dur="4s" repeatCount={INF} />
          <line x1="9" y1="-20" x2="9" y2="-44" stroke="#5b3a29" strokeWidth="0.9" />
          <path d="M-7 -42 Q9 -58 25 -42 Q21 -44 17 -42 Q13 -44 9 -42 Q5 -44 1 -42 Q-3 -44 -7 -42Z" fill="#f472b6" stroke="#be185d" strokeWidth="0.5" />
        </g>
        <path d="M-7 0 L-5 -22 C-4 -26 4 -26 5 -22 L7 0Z" fill="#be185d" />
        <rect x="-5.2" y="-17" width="10.4" height="3" fill="#fbcfe8" />
        <line x1="4" y1="-20" x2="9" y2="-21" stroke="#fcd9b6" strokeWidth="1.3" strokeLinecap="round" />
        <circle cy="-28.5" r="4.4" fill="#1f2937" />
        <circle cx="-1" cy="-33.5" r="2.4" fill="#1f2937" />
        <path d="M-4 -27 C-8 -24 -10 -20 -9 -16" stroke="#1f2937" strokeWidth="1.6" fill="none" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0 -4 -27;10 -4 -27;0 -4 -27" dur="2s" repeatCount={INF} />
        </path>
        <circle cx="-2.5" cy="-33" r="1" fill="#f472b6" />
      </g>
      {/* pétalas ao vento */}
      {Array.from({ length: 26 }, (_, i) => {
        const y0 = -10 + pr(i + 30) * 60;
        const d = 6 + pr(i + 40) * 5;
        return (
          <ellipse key={`p${i}`} rx="2.2" ry="1.3" fill={i % 2 ? "#f9a8d4" : "#fbcfe8"}>
            <animateMotion path={`M-10 ${n2(y0)} C100 ${n2(y0 + 40)} 220 ${n2(y0 + 10)} 420 ${n2(y0 + 70)}`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 50) * d)}s`} repeatCount={INF} rotate="auto" />
            <animateTransform attributeName="transform" type="scale" values="1 1;1 0.2;1 1" dur={`${n2(0.6 + pr(i) * 0.6)}s`} repeatCount={INF} additive="sum" />
          </ellipse>
        );
      })}
    </Fundo>
  );
}

function Bailarina() {
  const pele = "#fde2e4";
  return (
    <Fundo className="bg-gradient-to-b from-neutral-950 via-purple-950 to-neutral-900">
      <polygon points="180,-5 220,-5 290,112 110,112" fill="#fff" opacity="0.12">
        <animate attributeName="opacity" values="0.08;0.18;0.08" dur="3s" repeatCount={INF} />
      </polygon>
      <ellipse cx="200" cy="108" rx="80" ry="8" fill="#fff" opacity="0.15" />
      <rect x="0" y="108" width="400" height="12" fill="#3b0764" />
      {/* cortinas */}
      {[0, 1].map((lado) => (
        <g key={lado} transform={lado ? "translate(400 0) scale(-1 1)" : undefined}>
          <path d="M0 0 L95 0 C80 30 70 60 60 120 L0 120Z" fill="#9f1239">
            <animate attributeName="d" values="M0 0 L95 0 C80 30 70 60 60 120 L0 120Z;M0 0 L95 0 C84 30 76 60 66 120 L0 120Z;M0 0 L95 0 C80 30 70 60 60 120 L0 120Z" dur="5s" repeatCount={INF} />
          </path>
          <path d="M20 0 C18 40 16 80 14 120 M45 0 C40 40 36 80 32 120 M70 0 C62 40 54 80 48 120" stroke="#701a35" strokeWidth="2" fill="none" />
          <path d="M0 0 L120 0 L120 10 C80 16 40 16 0 10Z" fill="#be123c" />
        </g>
      ))}
      {/* brilhos caindo */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = 160 + pr(i + 5) * 80;
        const d = 3 + pr(i + 7) * 3;
        return (
          <g key={i}>
            <animateMotion path={`M${n2(x)} -5 L${n2(x + 10)} 110`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 9) * d)}s`} repeatCount={INF} />
            <path d={BRILHO} fill="#fde68a" transform="scale(0.6)" />
          </g>
        );
      })}
      {/* bailarina girando */}
      <g transform="translate(200 106) scale(1.65)">
        <g>
          <animateTransform attributeName="transform" type="scale" values="1 1;-1 1;1 1" dur="1.4s" repeatCount={INF} />
          <path d="M-1 0 L-1.6 -24 L1.6 -24 L1 0Z" fill={pele} />
          <path d="M1 -23 L9 -17 L1 -13" stroke={pele} strokeWidth="2.6" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <ellipse cy="-25" rx="13" ry="3.6" fill="#f9a8d4" />
          <ellipse cy="-26" rx="10" ry="2.6" fill="#fbcfe8" />
          <path d="M-3.5 -25 L-3 -36 L3 -36 L3.5 -25Z" fill="#f472b6" />
          <path d="M-3 -35 C-12 -42 -8 -54 0 -54 C8 -54 12 -42 3 -35" stroke={pele} strokeWidth="1.6" fill="none" />
          <circle cy="-40" r="3.4" fill={pele} />
          <path d="M-3.4 -40.5 C-3.4 -44.5 3.4 -44.5 3.4 -40.5 C2 -42 -2 -42 -3.4 -40.5Z" fill="#3f1d0b" />
          <circle cy="-44.6" r="1.8" fill="#3f1d0b" />
        </g>
      </g>
    </Fundo>
  );
}

function ShowPop() {
  const luzes = [
    { x: 60, c: "#f472b6", a: 0 },
    { x: 150, c: "#22d3ee", a: 1 },
    { x: 250, c: "#a78bfa", a: 0.5 },
    { x: 340, c: "#fde047", a: 1.5 },
  ];
  return (
    <Fundo className="bg-gradient-to-b from-violet-950 via-fuchsia-950 to-black">
      {luzes.map((l) => (
        <polygon key={l.x} points={`${l.x},-4 ${l.x - 30},120 ${l.x + 30},120`} fill={l.c} opacity="0.22">
          <animateTransform attributeName="transform" type="rotate" values={`-25 ${l.x} -4;25 ${l.x} -4;-25 ${l.x} -4`} dur="4s" begin={`${-l.a}s`} repeatCount={INF} />
        </polygon>
      ))}
      <rect x="0" y="94" width="400" height="26" fill="#1e1b4b" />
      <rect x="0" y="94" width="400" height="1.5" fill="#f0abfc" />
      {/* cantora */}
      <g transform="translate(200 95) scale(1.6)" fill="#0b0b12" style={{ filter: "drop-shadow(0 0 3px #f0abfc)" }}>
        <line x1="-2" y1="-18" x2="-3" y2="0" stroke="#0b0b12" strokeWidth="2.2" />
        <line x1="2" y1="-18" x2="4" y2="0" stroke="#0b0b12" strokeWidth="2.2" />
        <path d="M-6 -16 L-3 -34 L3 -34 L6 -16Z" fill="#c026d3" />
        <path d="M-3 -40 C-9 -37 -10 -28 -7 -24 C-5 -29 -4 -33 -1 -36Z">
          <animateTransform attributeName="transform" type="rotate" values="0 -2 -38;8 -2 -38;0 -2 -38" dur="1.2s" repeatCount={INF} />
        </path>
        <circle cy="-38" r="3.6" />
        <path d="M2 -32 L6 -36 L3 -39" stroke="#0b0b12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="2.5" cy="-39.5" r="1.3" fill="#9ca3af" />
        <line x1="-2" y1="-32" x2="-10" y2="-44" stroke="#0b0b12" strokeWidth="1.6" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="0 -2 -32;-30 -2 -32;0 -2 -32" dur="0.9s" repeatCount={INF} />
        </line>
      </g>
      {/* notas musicais */}
      {Array.from({ length: 6 }, (_, i) => (
        <text key={i} fontSize="12" fill={["#f9a8d4", "#a5f3fc", "#fde047"][i % 3]} fontWeight="bold">
          {i % 2 ? "♫" : "♪"}
          <animateMotion path={`M${210 + (i % 3) * 6} 40 C${240 + i * 12} 20 ${200 + i * 20} 0 ${230 + i * 18} -20`} dur="3s" begin={`${-i * 0.5}s`} repeatCount={INF} />
          <animate attributeName="opacity" values="0;1;0" dur="3s" begin={`${-i * 0.5}s`} repeatCount={INF} />
        </text>
      ))}
      {/* plateia */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = 8 + i * 22 + pr(i) * 6;
        const levanta = i % 3 === 0;
        return (
          <g key={`p${i}`} fill="#000">
            <circle cx={n2(x)} cy="108" r="5.5" />
            <ellipse cx={n2(x)} cy="120" rx="10" ry="8" />
            {levanta && (
              <g>
                <animateTransform attributeName="transform" type="rotate" values={`-15 ${n2(x + 6)} 114;15 ${n2(x + 6)} 114;-15 ${n2(x + 6)} 114`} dur={`${n2(0.8 + pr(i + 2) * 0.6)}s`} repeatCount={INF} />
                <line x1={n2(x + 6)} y1="114" x2={n2(x + 10)} y2="96" stroke="#000" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx={n2(x + 10)} cy="95" r="1.6" fill="#fef9c3">
                  <animate attributeName="opacity" values="0.3;1;0.3" dur="0.7s" repeatCount={INF} />
                </circle>
              </g>
            )}
          </g>
        );
      })}
    </Fundo>
  );
}

// ════════════════════════════ MASCULINOS ════════════════════════════

function HeroiTeia() {
  return (
    <Fundo className="bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900">
      <Estrelas n={20} seed={33} alturaMax={50} />
      <circle cx="330" cy="26" r="14" fill="#f1f5f9" opacity="0.9" />
      {Array.from({ length: 22 }, (_, i) => {
        const x = i * 19 - 6;
        const w = 14 + pr(i + 1) * 12;
        const h = 34 + pr(i + 6) * 54;
        return (
          <g key={i}>
            <rect x={n2(x)} y={n2(120 - h)} width={n2(w)} height={n2(h)} fill={i % 2 ? "#0f172a" : "#111c33"} />
            {Array.from({ length: Math.floor(h / 10) }, (_, j) =>
              pr(i * 9 + j) > 0.6 ? <rect key={j} x={n2(x + 3 + (j % 2) * 6)} y={n2(120 - h + 5 + j * 10)} width="3" height="4" fill="#fde68a" opacity="0.8" /> : null
            )}
          </g>
        );
      })}
      {/* carros lá embaixo */}
      {[0, 3.5].map((a) => (
        <Passa key={a} y={116} dur={7} atraso={a}>
          <circle r="1.4" fill="#fde047" />
          <circle cx="10" r="1.4" fill="#ef4444" />
        </Passa>
      ))}
      {/* herói balançando na teia */}
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-38 200 -20;38 200 -20;-38 200 -20" keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" dur="3s" repeatCount={INF} />
        <line x1="200" y1="-20" x2="200" y2="46" stroke="#f8fafc" strokeWidth="0.9" />
        <g transform="translate(200 46) scale(1.35)">
          <line x1="0" y1="0" x2="2" y2="9" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
          <path d="M-3 15 L5 13 L6 26 L-2 27Z" fill="#dc2626" />
          <path d="M-2.5 18 L5.5 16.5 L6 26 L-2 27Z" fill="#1d4ed8" opacity="0.9" />
          <path d="M0.5 15.5 L2.5 21 L4.5 15" stroke="#7f1d1d" strokeWidth="0.5" fill="none" />
          <line x1="-2" y1="17" x2="-11" y2="22" stroke="#dc2626" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M0 27 L-6 35 L-2 43" stroke="#1d4ed8" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d="M5 26 L10 34 L16 36" stroke="#1d4ed8" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="1" cy="10.5" r="4.6" fill="#dc2626" />
          <path d="M-3.4 10.5 L5.4 10.5 M1 6 L1 15 M-2 7.5 L4 13.5 M4 7.5 L-2 13.5" stroke="#7f1d1d" strokeWidth="0.35" />
          <ellipse cx="-0.8" cy="10" rx="1.5" ry="1" fill="#fff" stroke="#111" strokeWidth="0.4" transform="rotate(-25 -0.8 10)" />
          <ellipse cx="3" cy="9.5" rx="1.5" ry="1" fill="#fff" stroke="#111" strokeWidth="0.4" transform="rotate(25 3 9.5)" />
        </g>
      </g>
    </Fundo>
  );
}

function Corrida() {
  const roda = (x: number) => (
    <g transform={`translate(${x} -2)`}>
      <circle r="7" fill="#111827" />
      <circle r="4" fill="#9ca3af" />
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.25s" repeatCount={INF} />
        {[0, 60, 120].map((a) => (
          <line key={a} x1="-4" y1="0" x2="4" y2="0" stroke="#374151" strokeWidth="1.2" transform={`rotate(${a})`} />
        ))}
      </g>
    </g>
  );
  return (
    <Fundo className="bg-gradient-to-b from-orange-500 via-rose-700 to-indigo-950">
      <circle cx="300" cy="62" r="22" fill="#fde047" opacity="0.85" />
      <Passa y={0} dur={20} de={0} ate={-400}>
        {[0, 400].map((o) => (
          <path key={o} transform={`translate(${o} 0)`} d="M0 88 L40 62 L70 76 L110 50 L150 72 L190 58 L230 80 L270 54 L320 74 L360 60 L400 88Z" fill="#4c0519" opacity="0.8" />
        ))}
      </Passa>
      <rect x="0" y="88" width="400" height="32" fill="#1f2937" />
      <rect x="0" y="88" width="400" height="2" fill="#f87171" />
      <line x1="0" y1="105" x2="420" y2="105" stroke="#f9fafb" strokeWidth="2" strokeDasharray="18 14">
        <animate attributeName="stroke-dashoffset" from="0" to="64" dur="0.25s" repeatCount={INF} />
      </line>
      {Array.from({ length: 8 }, (_, i) => (
        <Passa key={i} y={20 + pr(i + 3) * 60} dur={0.5 + pr(i) * 0.5} atraso={pr(i + 9)} de={420} ate={-60}>
          <line x1="0" y1="0" x2={n2(30 + pr(i + 1) * 30)} y2="0" stroke="#fff" strokeWidth="0.8" opacity="0.6" />
        </Passa>
      ))}
      <g transform="translate(190 96) scale(1.35)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -0.8;0 0" dur="0.2s" repeatCount={INF} />
          <polygon points="40,-10 90,-20 90,4" fill="#fef9c3" opacity="0.15" />
          <g transform="translate(-42 -6)">
            <path d="M0 0 L-12 -3 L-14 0 L-12 3Z" fill="#f97316">
              <animateTransform attributeName="transform" type="scale" values="1 1;1.6 1.2;0.8 0.9;1 1" dur="0.2s" repeatCount={INF} />
            </path>
          </g>
          <path d="M-38 -14 L-42 -20 L-30 -20 L-32 -14Z" fill="#991b1b" />
          <path d="M-38 -6 L-36 -14 L-20 -16 L-8 -24 L14 -24 L26 -15 L38 -12 L40 -5 L38 -2 L-38 -2Z" fill="#dc2626" />
          <path d="M-6 -22 L12 -22 L21 -15 L-12 -15Z" fill="#0f172a" />
          <path d="M-2 -21 L4 -21 L-2 -16Z" fill="#fff" opacity="0.4" />
          <rect x="-36" y="-10" width="74" height="2" fill="#fff" />
          <circle cx="0" cy="-8" r="4" fill="#fff" />
          <text x="0" y="-6.4" fontSize="5" fontWeight="900" textAnchor="middle" fill="#111">7</text>
          <circle cx="38" cy="-9" r="1.6" fill="#fef08a" />
          {roda(-24)}
          {roda(24)}
        </g>
      </g>
    </Fundo>
  );
}

function Futebol() {
  const T = "4s";
  return (
    <Fundo className="bg-gradient-to-b from-slate-900 via-emerald-900 to-emerald-700">
      <rect x="0" y="0" width="400" height="44" fill="#0f172a" />
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={n2(pr(i + 1) * 400)} cy={n2(8 + pr(i + 2) * 32)} r="1.6" fill={["#f87171", "#fde047", "#fff", "#60a5fa"][i % 4]} opacity="0.5" />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <circle key={`f${i}`} cx={n2(pr(i + 70) * 400)} cy={n2(8 + pr(i + 71) * 30)} r="2.2" fill="#fff">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${n2(0.1 + pr(i) * 0.7)};${n2(0.12 + pr(i) * 0.7)};${n2(0.15 + pr(i) * 0.7)};1`} dur="2.5s" repeatCount={INF} />
        </circle>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={`g${i}`} x={i * 50} y="44" width="25" height="76" fill="#15803d" opacity="0.5" />
      ))}
      <line x1="0" y1="100" x2="400" y2="100" stroke="#fff" strokeWidth="0.8" opacity="0.5" />
      {/* gol */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;3 0;-2 0;1 0;0 0;0 0" keyTimes="0;0.42;0.46;0.5;0.54;0.58;1" dur={T} repeatCount={INF} />
        <path d="M292 100 L292 58 L338 58 L338 100" stroke="#fff" strokeWidth="2.2" fill="none" />
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={296 + i * 5} y1="60" x2={298 + i * 5} y2="100" stroke="#fff" strokeWidth="0.4" opacity="0.6" />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <line key={`h${i}`} x1="294" y1={62 + i * 5} x2="336" y2={62 + i * 5} stroke="#fff" strokeWidth="0.4" opacity="0.6" />
        ))}
      </g>
      {/* jogador */}
      <g transform="translate(110 100) scale(1.5)">
        <line x1="-2" y1="-13" x2="-3" y2="0" stroke="#7c4a2d" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="-4.6" y="-1.4" width="4" height="1.8" rx="0.8" fill="#111" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 2 -14;45 2 -14;-40 2 -14;0 2 -14;0 2 -14" keyTimes="0;0.08;0.15;0.25;1" dur={T} repeatCount={INF} />
          <line x1="2" y1="-13" x2="3" y2="0" stroke="#7c4a2d" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="2" y="-1.4" width="4.4" height="1.8" rx="0.8" fill="#111" />
        </g>
        <rect x="-5" y="-18" width="10" height="5.5" rx="1" fill="#fff" />
        <path d="M-4 -32 L4 -32 L5 -18 L-5 -18Z" fill="#2563eb" />
        <text x="0" y="-22" fontSize="5" fontWeight="900" textAnchor="middle" fill="#fff">10</text>
        <path d="M-4 -31 L-8 -24" stroke="#7c4a2d" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M4 -31 L8 -25" stroke="#7c4a2d" strokeWidth="1.8" strokeLinecap="round" />
        <circle cy="-36" r="3.6" fill="#7c4a2d" />
        <path d="M-3.6 -37 C-3.6 -41 3.6 -41 3.6 -37Z" fill="#111" />
      </g>
      {/* bola */}
      <g>
        <animateMotion path="M122 97 Q210 20 312 78" keyPoints="0;0;1;1" keyTimes="0;0.15;0.42;1" calcMode="linear" dur={T} repeatCount={INF} />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.4s" repeatCount={INF} />
          <circle r="4" fill="#fff" stroke="#111" strokeWidth="0.5" />
          <polygon points="0,-1.6 1.5,-0.5 0.9,1.3 -0.9,1.3 -1.5,-0.5" fill="#111" />
        </g>
      </g>
      {/* GOL! */}
      <g transform="translate(250 34)">
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.43;0.47;0.8;0.88;1" dur={T} repeatCount={INF} />
          <animateTransform attributeName="transform" type="scale" values="0.3;0.3;1.25;1;1;1" keyTimes="0;0.43;0.47;0.52;0.88;1" dur={T} repeatCount={INF} />
          <text textAnchor="middle" y="8" fontSize="26" fontWeight="900" fill="#fde047" stroke="#7c2d12" strokeWidth="1.5" style={{ fontStyle: "italic" }}>
            GOL!
          </text>
        </g>
      </g>
    </Fundo>
  );
}

function Ninja() {
  const telhado = (x: number, y: number, w: number) => (
    <g>
      <rect x={x + 6} y={y} width={w - 12} height={120 - y} fill="#0a0a0a" />
      <path d={`M${x - 6} ${y + 2} C${x + w * 0.3} ${y - 4} ${x + w * 0.7} ${y - 4} ${x + w + 6} ${y + 2} L${x + w - 4} ${y - 8} L${x + 4} ${y - 8}Z`} fill="#0a0a0a" />
    </g>
  );
  return (
    <Fundo className="bg-gradient-to-b from-red-950 via-red-900 to-neutral-950">
      <circle cx="200" cy="54" r="52" fill="#fecaca" opacity="0.15" />
      <circle cx="200" cy="54" r="40" fill="#fca5a5" />
      <circle cx="186" cy="44" r="6" fill="#f87171" opacity="0.5" />
      <circle cx="214" cy="66" r="9" fill="#f87171" opacity="0.4" />
      {telhado(20, 86, 70)}
      {telhado(120, 80, 50)}
      {telhado(220, 84, 70)}
      {telhado(320, 88, 70)}
      {/* folhas vermelhas */}
      {Array.from({ length: 10 }, (_, i) => {
        const y0 = pr(i + 3) * 70;
        const d = 5 + pr(i + 4) * 4;
        return (
          <ellipse key={i} rx="2" ry="1" fill="#ef4444" opacity="0.8">
            <animateMotion path={`M420 ${n2(y0)} C300 ${n2(y0 + 30)} 150 ${n2(y0 - 10)} -20 ${n2(y0 + 50)}`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 6) * d)}s`} repeatCount={INF} rotate="auto" />
          </ellipse>
        );
      })}
      {/* shurikens */}
      {[
        { y: 40, d: 2.2, a: 0 },
        { y: 70, d: 2.8, a: 1.3 },
      ].map((s, i) => (
        <Passa key={i} y={s.y} dur={s.d} atraso={s.a} de={-20} ate={430}>
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="0.3s" repeatCount={INF} />
            <path d="M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2Z" fill="#d4d4d8" />
            <circle r="0.9" fill="#3f3f46" />
          </g>
        </Passa>
      ))}
      {/* ninja saltando */}
      <g>
        <animateMotion path="M50 76 Q95 20 145 70 Q195 10 255 74 Q305 25 355 78" dur="4.5s" repeatCount={INF} />
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.95;1" dur="4.5s" repeatCount={INF} />
        <g transform="scale(1.6)">
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="1.5s" repeatCount={INF} />
            <line x1="-6" y1="6" x2="6" y2="-8" stroke="#a1a1aa" strokeWidth="1" />
            <ellipse cx="0" cy="2" rx="5" ry="6" fill="#0a0a0a" />
            <path d="M-4 6 C-6 10 -2 12 2 9 M3 6 C6 9 4 12 0 11" stroke="#0a0a0a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <circle cy="-6" r="4" fill="#0a0a0a" />
            <rect x="-4" y="-7.5" width="8" height="1.6" fill="#dc2626" />
            <path d="M-4 -6.8 C-9 -9 -12 -5 -15 -7" stroke="#dc2626" strokeWidth="1" fill="none" />
            <line x1="-1" y1="-5" x2="2.6" y2="-5" stroke="#fff" strokeWidth="0.7" />
          </g>
        </g>
      </g>
    </Fundo>
  );
}

function Dragao() {
  const asa = "M-4 -6 L6 -34 L12 -30 L18 -38 L22 -30 L30 -34 L26 -16 C18 -14 8 -10 -4 -6Z";
  return (
    <Fundo className="bg-gradient-to-b from-neutral-950 via-red-950 to-orange-900">
      <defs>
        <linearGradient id="bp-dragao-fogo" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#fef9c3" />
          <stop offset="0.35" stopColor="#facc15" />
          <stop offset="0.7" stopColor="#f97316" />
          <stop offset="1" stopColor="#dc2626" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[
        { y: 20, d: 22, a: 3 },
        { y: 44, d: 30, a: 15 },
      ].map((c, i) => (
        <Passa key={i} y={c.y} dur={c.d} atraso={c.a}>
          <Nuvem s={1.6} cor="#292524" op={0.7} />
        </Passa>
      ))}
      <path d="M0 120 L0 100 L60 80 L100 92 L150 60 L175 66 L200 58 L240 90 L290 84 L340 98 L400 92 L400 120Z" fill="#1c1917" />
      <path d="M150 60 L162 64 L175 66 L168 74 L160 70Z" fill="#f97316">
        <animate attributeName="opacity" values="0.5;1;0.5" dur="1.4s" repeatCount={INF} />
      </path>
      {Array.from({ length: 16 }, (_, i) => {
        const x = pr(i + 1) * 400;
        const d = 3 + pr(i + 2) * 4;
        return (
          <circle key={i} r={n2(0.6 + pr(i + 3))} fill="#fb923c">
            <animateMotion path={`M${n2(x)} 125 C${n2(x + 10)} 90 ${n2(x - 10)} 50 ${n2(x + 6)} -5`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 4) * d)}s`} repeatCount={INF} />
            <animate attributeName="opacity" values="1;0" dur={`${n2(d)}s`} begin={`${n2(-pr(i + 4) * d)}s`} repeatCount={INF} />
          </circle>
        );
      })}
      <g transform="translate(240 54) scale(1.5)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="1s" repeatCount={INF} />
          {/* asa de trás */}
          <path d={asa} fill="#3f0d0d" transform="translate(4 0)">
            <animateTransform attributeName="transform" type="rotate" values="-25 0 -6;20 0 -6;-25 0 -6" dur="1s" repeatCount={INF} additive="sum" />
          </path>
          <path d="M18 0 C30 2 36 -6 44 -2 C48 0 50 4 54 2 L52 6 C46 8 40 4 34 6 C28 8 22 6 16 6Z" fill="#1a0f0f" stroke="#ef4444" strokeWidth="0.5" />
          <path d="M54 2 L60 -2 L58 4 L60 9 L53 6Z" fill="#1a0f0f" stroke="#ef4444" strokeWidth="0.5" />
          <path d="M-18 -2 C-10 -10 10 -10 18 -2 C22 2 20 8 12 8 C2 10 -10 8 -18 4Z" fill="#1a0f0f" stroke="#ef4444" strokeWidth="0.6" />
          <path d="M-8 6 L-10 12 L-6 10 M8 7 L7 13 L10 11" stroke="#1a0f0f" strokeWidth="2" fill="none" />
          <path d="M-16 -1 C-22 -8 -24 -12 -28 -12 L-36 -10 L-38 -7 L-30 -6 C-26 -4 -22 0 -18 4Z" fill="#1a0f0f" stroke="#ef4444" strokeWidth="0.6" />
          <path d="M-27 -12 L-22 -19 L-25 -12Z M-24 -11 L-17 -16 L-21 -10Z" fill="#57534e" />
          <circle cx="-31" cy="-9.8" r="1" fill="#fde047">
            <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount={INF} />
          </circle>
          {/* fogo */}
          <g transform="translate(-37 -8)">
            <g>
              <animateTransform attributeName="transform" type="scale" values="0 0.3;0 0.3;1 1;1.06 1.12;0 0.3;0 0.3" keyTimes="0;0.4;0.5;0.75;0.85;1" dur="4s" repeatCount={INF} />
              <path d="M0 0 C-20 -10 -50 -12 -90 -6 C-60 -2 -60 4 -90 10 C-50 14 -20 8 0 0Z" fill="url(#bp-dragao-fogo)" />
              <path d="M0 0 C-14 -4 -30 -4 -50 -1 C-30 2 -14 4 0 0Z" fill="#fef9c3" opacity="0.85">
                <animate attributeName="opacity" values="0.5;0.95;0.5" dur="0.15s" repeatCount={INF} />
              </path>
            </g>
          </g>
          {/* asa da frente */}
          <path d={asa} fill="#2a1212" stroke="#ef4444" strokeWidth="0.6">
            <animateTransform attributeName="transform" type="rotate" values="-20 -4 -6;28 -4 -6;-20 -4 -6" dur="1s" repeatCount={INF} />
          </path>
        </g>
      </g>
    </Fundo>
  );
}

function Astronauta() {
  return (
    <Fundo className="bg-[radial-gradient(ellipse_at_80%_30%,#312e81_0%,#0f172a_50%,#020617_100%)]">
      <defs>
        <linearGradient id="bp-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#1e1b4b" />
        </linearGradient>
      </defs>
      {[
        { n: 40, d: 30, s: 5 },
        { n: 18, d: 14, s: 8 },
      ].map((camada, k) => (
        <Passa key={k} y={0} dur={camada.d} de={0} ate={-400}>
          {[0, 400].map((o) =>
            Array.from({ length: camada.n }, (_, i) => (
              <circle key={`${o}-${i}`} cx={n2(o + pr(i + camada.s) * 400)} cy={n2(pr(i * 2 + camada.s) * 120)} r={k ? 1.2 : 0.6} fill="#fff" opacity={k ? 0.9 : 0.6} />
            ))
          )}
        </Passa>
      ))}
      <circle cx="330" cy="44" r="24" fill="#f97316" />
      <path d="M310 36 C320 40 340 38 352 34 M308 48 C322 52 340 50 354 46" stroke="#fed7aa" strokeWidth="2.5" opacity="0.6" fill="none" />
      <ellipse cx="330" cy="44" rx="40" ry="7" fill="none" stroke="#fde68a" strokeWidth="2.5" transform="rotate(-18 330 44)" />
      {/* foguete passando */}
      <Passa y={96} dur={9} atraso={2} de={440} ate={-60}>
        <path d="M0 0 L12 -4 L18 0 L12 4Z" fill="#e5e7eb" />
        <path d="M18 0 L24 -2 L22 0 L24 2Z" fill="#f97316">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="0.15s" repeatCount={INF} />
        </path>
        <circle cx="7" cy="0" r="1.4" fill="#38bdf8" />
      </Passa>
      {/* cabo */}
      <path d="M-10 70 C40 40 80 100 130 66" stroke="#cbd5e1" strokeWidth="1.2" fill="none">
        <animate attributeName="d" values="M-10 70 C40 40 80 100 130 66;M-10 70 C40 90 80 40 136 60;M-10 70 C40 40 80 100 130 66" dur="6s" repeatCount={INF} />
      </path>
      {/* astronauta */}
      <g transform="translate(150 60)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;6 -6;0 0" dur="6s" repeatCount={INF} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-14;14;-14" dur="8s" repeatCount={INF} />
            <g transform="scale(1.7)">
              <rect x="-10" y="-10" width="6" height="16" rx="2" fill="#cbd5e1" />
              <line x1="7" y1="-5" x2="13" y2="1" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
              <line x1="-4" y1="-4" x2="-9" y2="3" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
              <line x1="-1" y1="8" x2="-4" y2="16" stroke="#e2e8f0" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="5" y1="8" x2="8" y2="15" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" />
              <rect x="-6" y="-8" width="14" height="17" rx="4" fill="#f8fafc" />
              <rect x="-2" y="-4" width="7" height="5" rx="1" fill="#94a3b8" />
              <circle cx="0" cy="-1.5" r="0.9" fill="#ef4444">
                <animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount={INF} />
              </circle>
              <circle cx="3" cy="-1.5" r="0.9" fill="#22c55e" />
              <circle cx="1" cy="-14" r="7.2" fill="#f8fafc" />
              <ellipse cx="2.5" cy="-14" rx="4.8" ry="4" fill="url(#bp-visor)" />
              <ellipse cx="1" cy="-15.5" rx="1.6" ry="1" fill="#fff" opacity="0.7" />
            </g>
          </g>
        </g>
      </g>
    </Fundo>
  );
}

const MATRIX = "01アイウエオカキクケコサシスセソタチツテト<>/{}#$%";

function Hacker() {
  return (
    <Fundo className="bg-black">
      {Array.from({ length: 20 }, (_, c) => {
        const d = 3 + pr(c + 1) * 4;
        return (
          <g key={c} fontFamily="monospace" fontSize="9" fill="#22c55e">
            <animateTransform attributeName="transform" type="translate" values="0 -130;0 130" dur={`${n2(d)}s`} begin={`${n2(-pr(c + 2) * d)}s`} repeatCount={INF} />
            {Array.from({ length: 11 }, (_, k) => (
              <text key={k} x={6 + c * 20} y={k * 11} opacity={n2(0.25 + (k / 11) * 0.75)} fill={k === 10 ? "#dcfce7" : undefined}>
                {MATRIX[Math.floor(pr(c * 13 + k) * MATRIX.length)]}
              </text>
            ))}
          </g>
        );
      })}
      <rect x="0" y="0" width="400" height="3" fill="#22c55e" opacity="0.08">
        <animate attributeName="y" from="-3" to="120" dur="3s" repeatCount={INF} />
      </rect>
      {/* hacker */}
      <g transform="translate(200 122) scale(1.35)">
        <path d="M-34 0 C-32 -18 -22 -26 -14 -28 C-16 -40 -10 -52 0 -52 C10 -52 16 -40 14 -28 C22 -26 32 -18 34 0Z" fill="#030712" stroke="#16a34a" strokeWidth="0.8" />
        <ellipse cx="0" cy="-36" rx="7" ry="9" fill="#000" />
        <ellipse cx="0" cy="-33" rx="5" ry="5" fill="#052e16">
          <animate attributeName="opacity" values="0.5;1;0.6;1;0.5" dur="0.9s" repeatCount={INF} />
        </ellipse>
        <circle cx="-2.2" cy="-37" r="0.7" fill="#4ade80" />
        <circle cx="2.2" cy="-37" r="0.7" fill="#4ade80" />
        <polygon points="-16,-4 16,-4 13,-20 -13,-20" fill="#0f172a" stroke="#22c55e" strokeWidth="0.8" />
        <polygon points="-14,-6 14,-6 12,-18 -12,-18" fill="#052e16">
          <animate attributeName="fill" values="#052e16;#14532d;#052e16" dur="0.6s" repeatCount={INF} />
        </polygon>
        <text x="0" y="-10" textAnchor="middle" fontSize="5" fill="#4ade80" fontFamily="monospace">{"</>"}</text>
        <rect x="-20" y="-4" width="40" height="3" rx="1" fill="#1f2937" stroke="#22c55e" strokeWidth="0.5" />
      </g>
    </Fundo>
  );
}

function Skate() {
  const T = "3s";
  const kt = "0;0.4;0.55;0.7;1";
  const ks = "0 0 1 1;0.2 0.7 0.4 1;0.6 0 0.8 0.3;0 0 1 1";
  return (
    <Fundo className="bg-gradient-to-b from-amber-400 via-orange-500 to-purple-800">
      <circle cx="90" cy="48" r="18" fill="#fef3c7" opacity="0.85" />
      <Passa y={0} dur={16} de={0} ate={-400}>
        {[0, 400].map((o) => (
          <g key={o} transform={`translate(${o} 0)`} fill="#3b0764" opacity="0.75">
            {Array.from({ length: 16 }, (_, i) => (
              <rect key={i} x={i * 25} y={n2(96 - (20 + pr(i + 7) * 40))} width="22" height="120" />
            ))}
          </g>
        ))}
      </Passa>
      <rect x="0" y="96" width="400" height="24" fill="#27272a" />
      <line x1="0" y1="108" x2="420" y2="108" stroke="#a1a1aa" strokeWidth="1.4" strokeDasharray="12 18">
        <animate attributeName="stroke-dashoffset" from="0" to="60" dur="0.4s" repeatCount={INF} />
      </line>
      {/* cone que ele pula */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="420 96;-20 96" dur={T} repeatCount={INF} />
        <polygon points="-5,0 0,-12 5,0" fill="#f97316" />
        <rect x="-3.2" y="-6" width="6.4" height="1.8" fill="#fff" />
        <rect x="-6" y="-1" width="12" height="1.6" fill="#ea580c" />
      </g>
      {/* skatista */}
      <g transform="translate(200 93) scale(1.45)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -18;0 0;0 0" keyTimes={kt} calcMode="spline" keySplines={ks} dur={T} repeatCount={INF} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="0;0;-22;0;0" keyTimes={kt} dur={T} repeatCount={INF} />
            <rect x="-14" y="-3" width="28" height="3" rx="1.5" fill="#f59e0b" />
            <circle cx="-9" cy="1" r="1.8" fill="#e5e7eb" />
            <circle cx="9" cy="1" r="1.8" fill="#e5e7eb" />
          </g>
          <path d="M-6 -3 L-4 -12 L0 -18 M6 -3 L5 -11 L0 -18" stroke="#1e3a8a" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <line x1="0" y1="-18" x2="1" y2="-31" stroke="#ef4444" strokeWidth="6" strokeLinecap="round" />
          <path d="M0 -28 L-9 -24 L-14 -26 M1 -28 L9 -25 L14 -28" stroke="#ef4444" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="1.5" cy="-37" r="4" fill="#c68642" />
          <path d="M-2.5 -38 C-2 -43 5 -43 5.5 -38 L9.5 -38 L9.5 -36.8 L-2.5 -36.8Z" fill="#111" />
        </g>
      </g>
    </Fundo>
  );
}

const ALIEN_A = ["..X..X..", "...XX...", ".XXXXXX.", "XX.XX.XX", "XXXXXXXX", ".X....X."];
const ALIEN_B = ["..X..X..", "...XX...", ".XXXXXX.", "XX.XX.XX", "XXXXXXXX", "X......X"];
const NAVE = ["....XX....", "...XXXX...", ".XXXXXXXX.", "XXXXXXXXXX", "XX.XXXX.XX"];

function Pixels({ mapa, px, cor }: { mapa: string[]; px: number; cor: string }) {
  return (
    <>
      {mapa.flatMap((linha, y) =>
        Array.from(linha).map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x * px} y={y * px} width={px} height={px} fill={cor} /> : null))
      )}
    </>
  );
}

function Arcade() {
  const cores = ["#f472b6", "#22d3ee", "#a3e635"];
  return (
    <Fundo className="bg-black">
      {Array.from({ length: 11 }, (_, i) => (
        <line key={i} x1={200 + (i - 5) * 12} y1="88" x2={200 + (i - 5) * 70} y2="120" stroke="#7e22ce" strokeWidth="0.8" opacity="0.7" />
      ))}
      {[90, 96, 104, 114].map((y) => (
        <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#7e22ce" strokeWidth="0.8" opacity="0.7" />
      ))}
      <Estrelas n={25} seed={44} alturaMax={80} />
      <text x="70" y="12" fontFamily="monospace" fontSize="7" fill="#fff">SCORE 013370</text>
      <text x="270" y="12" fontFamily="monospace" fontSize="7" fill="#f472b6">
        1UP
        <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1s" repeatCount={INF} />
      </text>
      <text x="300" y="12" fontFamily="monospace" fontSize="7" fill="#fff">HI 99999</text>
      {/* invasores */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="-24 0;-16 0;-8 0;0 0;8 0;16 0;24 0;16 0;8 0;0 0;-8 0;-16 0" calcMode="discrete" dur="4.8s" repeatCount={INF} />
        {cores.map((cor, r) =>
          Array.from({ length: 7 }, (_, c) => (
            <g key={`${r}-${c}`} transform={`translate(${118 + c * 24} ${20 + r * 16})`}>
              <g>
                <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="0.8s" repeatCount={INF} />
                <Pixels mapa={ALIEN_A} px={1.6} cor={cor} />
              </g>
              <g opacity="0">
                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.5;0.5;1" dur="0.8s" repeatCount={INF} />
                <Pixels mapa={ALIEN_B} px={1.6} cor={cor} />
              </g>
            </g>
          ))
        )}
      </g>
      {/* explosões */}
      {[
        [150, 40, 0],
        [230, 26, 1.1],
        [190, 56, 2.2],
      ].map(([x, y, a], i) => (
        <g key={i} transform={`translate(${x} ${y})`} opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.6;0.65;0.75;1" dur="3.3s" begin={`${-a}s`} repeatCount={INF} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((g) => (
            <rect key={g} x="-0.8" y="-7" width="1.6" height="3" fill="#fde047" transform={`rotate(${g})`} />
          ))}
        </g>
      ))}
      {/* nave atirando */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="130 96;270 96;130 96" dur="5s" repeatCount={INF} />
        <rect x="7" y="-4" width="2" height="6" fill="#fde047">
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -90" dur="0.7s" repeatCount={INF} />
        </rect>
        <Pixels mapa={NAVE} px={1.6} cor="#4ade80" />
      </g>
    </Fundo>
  );
}

function Aura() {
  const chama = "M0 4 C-22 2 -26 -30 -14 -46 C-12 -36 -8 -40 -6 -56 C-2 -48 0 -52 2 -62 C4 -50 8 -50 10 -58 C12 -44 18 -42 16 -32 C26 -24 22 0 0 4Z";
  const pele = "#d6a77a";
  return (
    <Fundo className="bg-[radial-gradient(ellipse_at_50%_85%,#78350f_0%,#1c1917_55%,#000_100%)]">
      {/* clarão */}
      <rect x="0" y="0" width="400" height="120" fill="#fef9c3" opacity="0">
        <animate attributeName="opacity" values="0;0;0.35;0;0" keyTimes="0;0.8;0.82;0.9;1" dur="5s" repeatCount={INF} />
      </rect>
      {/* pedras subindo */}
      {Array.from({ length: 10 }, (_, i) => {
        const x = 40 + pr(i + 1) * 320;
        const d = 4 + pr(i + 2) * 4;
        return (
          <polygon key={i} points="-3,-2 0,-4 4,-1 2,3 -2,3" fill="#57534e">
            <animateMotion path={`M${n2(x)} 118 L${n2(x + (pr(i) - 0.5) * 20)} -10`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 3) * d)}s`} repeatCount={INF} />
          </polygon>
        );
      })}
      {/* chão rachado */}
      <rect x="0" y="108" width="400" height="12" fill="#1c1917" />
      <path d="M200 108 L180 114 L170 112 L150 118 M200 108 L222 113 L236 111 L256 118 M200 108 L198 118" stroke="#fbbf24" strokeWidth="1.2" fill="none">
        <animate attributeName="opacity" values="0.3;1;0.3" dur="0.8s" repeatCount={INF} />
      </path>
      {/* partículas de energia */}
      {Array.from({ length: 18 }, (_, i) => {
        const x = 170 + pr(i + 20) * 60;
        const d = 1 + pr(i + 21) * 1.5;
        return (
          <circle key={`e${i}`} r="1" fill="#fde047">
            <animateMotion path={`M${n2(x)} 108 L${n2(x + (pr(i) - 0.5) * 30)} 10`} dur={`${n2(d)}s`} begin={`${n2(-pr(i + 22) * d)}s`} repeatCount={INF} />
            <animate attributeName="opacity" values="1;0" dur={`${n2(d)}s`} begin={`${n2(-pr(i + 22) * d)}s`} repeatCount={INF} />
          </circle>
        );
      })}
      <g transform="translate(200 108) scale(1.6)">
        {/* aura */}
        {[
          { s: 1.3, c: "#f59e0b", o: 0.28, d: 0.5 },
          { s: 1.05, c: "#fde047", o: 0.42, d: 0.42 },
        ].map((a, i) => (
          <g key={i} transform={`scale(${a.s})`}>
            <path d={chama} fill={a.c} opacity={a.o}>
              <animateTransform attributeName="transform" type="scale" values="1 1;1.06 1.1;0.97 0.95;1 1" dur={`${a.d}s`} repeatCount={INF} />
              <animate attributeName="opacity" values={`${a.o};${n2(a.o + 0.15)};${a.o}`} dur={`${a.d}s`} repeatCount={INF} />
            </path>
          </g>
        ))}
        {/* raios em volta */}
        {[
          { p: "M-16 -40 L-12 -34 L-15 -32 L-10 -26", a: 0 },
          { p: "M15 -20 L11 -14 L14 -12 L10 -6", a: 0.4 },
          { p: "M12 -46 L16 -40 L13 -38 L17 -32", a: 0.9 },
        ].map((r, i) => (
          <path key={i} d={r.p} stroke="#e0f2fe" strokeWidth="0.9" fill="none" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;0.5;0.55;0.6;0.65;0.7;1" dur="1.3s" begin={`${-r.a}s`} repeatCount={INF} />
          </path>
        ))}
        {/* lutador */}
        <path d="M-9 0 L-5 -18 L5 -18 L9 0 L6 0 L2 -12 L-2 -12 L-6 0Z" fill="#7f1d1d" />
        <rect x="-5.5" y="-20" width="11" height="2.6" fill="#111" />
        <path d="M-5 -18 L-7 -32 C-4 -35 4 -35 7 -32 L5 -18Z" fill="#991b1b" />
        <path d="M-2 -33 L0 -26 L2 -33" stroke="#7f1d1d" strokeWidth="0.8" fill="none" />
        <path d="M-7 -31 L-11 -23 L-9 -17" stroke={pele} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M7 -31 L11 -23 L9 -17" stroke={pele} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="-9" cy="-16.5" r="2" fill={pele} />
        <circle cx="9" cy="-16.5" r="2" fill={pele} />
        <circle cy="-38" r="3.8" fill={pele} />
        <polygon points="-5,-38 -9,-46 -4,-43 -3,-50 0,-45 3,-51 4,-43 9,-47 5,-38 0,-41" fill="#facc15">
          <animate attributeName="fill" values="#facc15;#fef08a;#facc15" dur="0.5s" repeatCount={INF} />
        </polygon>
        <path d="M-2 -38.5 L-0.6 -38 M2 -38.5 L0.6 -38" stroke="#0e7490" strokeWidth="0.9" />
      </g>
    </Fundo>
  );
}

export const BANNERS_PERSONAGENS: Record<string, () => ReactNode> = {
  borboletas: Borboletas,
  castelo: Castelo,
  sereia: Sereia,
  coracoes: Coracoes,
  unicornio: Unicornio,
  fada: Fada,
  gata_lua: GataLua,
  sakura: Sakura,
  bailarina: Bailarina,
  show_pop: ShowPop,
  heroi_teia: HeroiTeia,
  corrida: Corrida,
  futebol: Futebol,
  ninja: Ninja,
  dragao: Dragao,
  astronauta: Astronauta,
  hacker: Hacker,
  skate: Skate,
  arcade: Arcade,
  aura: Aura,
};

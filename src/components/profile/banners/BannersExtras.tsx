"use client";

import type { ReactNode } from "react";

/**
 * Mais 20 banners animados (10 paisagens, 5 femininos, 5 masculinos).
 * Mesmo padrão de BannersPersonagens: SVG 400×120 com animações SMIL, sem CSS extra.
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

function Estrelas({ n, seed, alturaMax = 120 }: { n: number; seed: number; alturaMax?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={n2(pr(i + seed) * 400)} cy={n2(pr(i * 3 + seed + 7) * alturaMax)} r={n2(0.4 + pr(i + seed + 3) * 1.1)} fill="#fff">
          <animate attributeName="opacity" values="0.2;1;0.2" dur={`${n2(1.5 + pr(i + seed) * 3)}s`} begin={`${n2(-pr(i + seed + 1) * 3)}s`} repeatCount={INF} />
        </circle>
      ))}
    </>
  );
}

/** Partículas caindo (neve, chuva, granulado, pétalas). */
function Cai({ n, seed, dur, children, de = -10, ate = 130, vento = 0 }: { n: number; seed: number; dur: number; children: (i: number) => ReactNode; de?: number; ate?: number; vento?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const x = n2(pr(i + seed) * 420 - 10);
        const d = n2(dur * (0.7 + pr(i + seed + 5) * 0.6));
        return (
          <g key={i}>
            <animateTransform attributeName="transform" type="translate" values={`${x} ${de};${n2(x + vento)} ${ate}`} dur={`${d}s`} begin={`${n2(-pr(i + seed + 9) * d)}s`} repeatCount={INF} />
            {children(i)}
          </g>
        );
      })}
    </>
  );
}

/** Algo que sobe (bolhas, lanternas, balões). */
function Sobe({ n, seed, dur, children, de = 130, ate = -30 }: { n: number; seed: number; dur: number; children: (i: number) => ReactNode; de?: number; ate?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const x = n2(20 + pr(i + seed) * 360);
        const d = n2(dur * (0.7 + pr(i + seed + 5) * 0.6));
        return (
          <g key={i}>
            <animateTransform attributeName="transform" type="translate" values={`${x} ${de};${n2(x + (pr(i + seed + 2) - 0.5) * 40)} ${ate}`} dur={`${d}s`} begin={`${n2(-pr(i + seed + 9) * d)}s`} repeatCount={INF} />
            {children(i)}
          </g>
        );
      })}
    </>
  );
}

function Passa({ y, dur, atraso = 0, de = 440, ate = -100, children }: { y: number; dur: number; atraso?: number; de?: number; ate?: number; children: ReactNode }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" values={`${de} ${y};${ate} ${y}`} dur={`${dur}s`} begin={`${n2(-atraso)}s`} repeatCount={INF} />
      {children}
    </g>
  );
}

// ════════════════════════════ PAISAGENS ════════════════════════════

function Cachoeira() {
  return (
    <Fundo className="bg-gradient-to-b from-sky-300 via-emerald-300 to-emerald-700">
      <path d="M0 50 L60 30 L110 46 L150 20 L250 20 L290 44 L340 26 L400 40 L400 120 L0 120Z" fill="#166534" />
      <path d="M150 20 L250 20 L246 96 L154 96Z" fill="#57534e" />
      {/* cortina d'água */}
      {[160, 176, 192, 208, 224].map((x, i) => (
        <rect key={x} x={x} y="20" width="14" height="80" fill="#e0f2fe" opacity="0.85">
          <animate attributeName="opacity" values="0.6;0.95;0.6" dur={`${0.6 + i * 0.13}s`} repeatCount={INF} />
        </rect>
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <rect key={i} x={n2(156 + pr(i + 3) * 84)} width="1.6" height="9" fill="#fff" opacity="0.8">
          <animate attributeName="y" values="20;96" dur={`${n2(0.6 + pr(i + 4) * 0.5)}s`} begin={`${n2(-pr(i + 5))}s`} repeatCount={INF} />
        </rect>
      ))}
      <ellipse cx="200" cy="102" rx="90" ry="12" fill="#38bdf8" />
      {/* névoa subindo */}
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={170 + i * 20} cy="96" rx="22" ry="8" fill="#fff" opacity="0.5">
          <animate attributeName="cy" values="100;80;100" dur={`${2.4 + i * 0.4}s`} begin={`${-i * 0.6}s`} repeatCount={INF} />
          <animate attributeName="opacity" values="0.6;0;0.6" dur={`${2.4 + i * 0.4}s`} begin={`${-i * 0.6}s`} repeatCount={INF} />
        </ellipse>
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={`translate(${i < 4 ? 10 + i * 34 : 262 + (i - 4) * 30} ${70 + (i % 3) * 8})`}>
          <rect x="-2" y="0" width="4" height="22" fill="#422006" />
          <circle r="13" cy="-4" fill={i % 2 ? "#15803d" : "#16a34a"} />
        </g>
      ))}
    </Fundo>
  );
}

function Vulcao() {
  return (
    <Fundo className="bg-gradient-to-b from-red-950 via-orange-900 to-stone-900">
      <Cai n={26} seed={8} dur={6} de={-10} ate={120} vento={-30}>
        {() => <circle r="1" fill="#a8a29e" opacity="0.7" />}
      </Cai>
      {/* fumaça */}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="200" cy="40" r="14" fill="#44403c" opacity="0.7">
          <animate attributeName="cy" values="42;-10" dur="4s" begin={`${-i * 1.3}s`} repeatCount={INF} />
          <animate attributeName="r" values="10;34" dur="4s" begin={`${-i * 1.3}s`} repeatCount={INF} />
          <animate attributeName="opacity" values="0.8;0" dur="4s" begin={`${-i * 1.3}s`} repeatCount={INF} />
        </circle>
      ))}
      <path d="M60 120 L180 44 L220 44 L340 120Z" fill="#292524" />
      <path d="M180 44 L220 44 L214 56 L186 56Z" fill="#f97316" />
      {/* rios de lava */}
      <path d="M196 54 C190 74 176 90 160 120" stroke="#f97316" strokeWidth="5" fill="none">
        <animate attributeName="stroke" values="#f97316;#fde047;#f97316" dur="1.4s" repeatCount={INF} />
      </path>
      <path d="M206 54 C214 78 230 96 248 120" stroke="#ea580c" strokeWidth="4" fill="none">
        <animate attributeName="stroke" values="#ea580c;#facc15;#ea580c" dur="1.8s" repeatCount={INF} />
      </path>
      {/* gotas de lava saltando */}
      {Array.from({ length: 8 }, (_, i) => {
        const dx = n2((pr(i) - 0.5) * 120);
        return (
          <circle key={i} r={n2(2 + pr(i + 3) * 2)} fill="#fbbf24">
            <animateMotion dur={`${n2(1.4 + pr(i + 5))}s`} begin={`${n2(-pr(i + 7) * 2)}s`} repeatCount={INF} path={`M200 46 Q${200 + dx / 2} ${n2(-10 - pr(i + 2) * 20)} ${200 + dx} 70`} />
          </circle>
        );
      })}
      <path d="M0 110 C80 100 140 116 200 108 C280 100 340 116 400 106 L400 120 L0 120Z" fill="#1c1917" />
    </Fundo>
  );
}

function PraiaLua() {
  return (
    <Fundo className="bg-gradient-to-b from-indigo-950 via-blue-900 to-blue-800">
      <Estrelas n={40} seed={21} alturaMax={60} />
      <circle cx="300" cy="28" r="15" fill="#fef9c3" />
      <circle cx="300" cy="28" r="26" fill="#fef9c3" opacity="0.15" />
      <rect x="0" y="64" width="400" height="40" fill="#1e3a8a" />
      {/* reflexo da lua */}
      {[70, 76, 82, 88, 94].map((y, i) => (
        <rect key={y} x={n2(292 - i * 3)} y={y} width={n2(16 + i * 6)} height="2" rx="1" fill="#fef9c3" opacity="0.7">
          <animate attributeName="width" values={`${16 + i * 6};${8 + i * 4};${16 + i * 6}`} dur={`${1.6 + i * 0.3}s`} repeatCount={INF} />
        </rect>
      ))}
      {/* ondas chegando */}
      {[0, 1].map((i) => (
        <path key={i} d="M-20 102 C40 96 80 106 140 100 C200 94 260 106 320 100 C360 96 400 104 420 100" stroke="#e0f2fe" strokeWidth="2" fill="none" opacity="0.7">
          <animateTransform attributeName="transform" type="translate" values="0 0;0 6;0 0" dur="3s" begin={`${-i * 1.5}s`} repeatCount={INF} />
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="3s" begin={`${-i * 1.5}s`} repeatCount={INF} />
        </path>
      ))}
      <path d="M0 106 C100 100 200 112 400 104 L400 120 L0 120Z" fill="#fde68a" opacity="0.85" />
      {/* coqueiro */}
      <path d="M88 120 C92 96 98 80 110 62" stroke="#422006" strokeWidth="5" fill="none" />
      <g transform="translate(110 62)">
        <animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="4s" additive="sum" repeatCount={INF} />
        {[-70, -30, 10, 50, 100].map((a) => (
          <path key={a} d="M0 0 C10 -6 26 -4 36 6" stroke="#14532d" strokeWidth="4" fill="none" transform={`rotate(${a})`} />
        ))}
      </g>
    </Fundo>
  );
}

function PicoNevado() {
  return (
    <Fundo className="bg-gradient-to-b from-slate-400 via-slate-300 to-slate-100">
      <path d="M0 120 L80 40 L130 76 L200 14 L270 70 L320 36 L400 100 L400 120Z" fill="#64748b" />
      <path d="M80 40 L96 56 L88 54 L74 62Z M200 14 L222 34 L208 30 L196 40 L186 28Z M320 36 L336 52 L322 50 L312 56Z" fill="#fff" />
      <path d="M0 120 L60 84 L120 104 L190 70 L260 100 L330 78 L400 104 L400 120Z" fill="#e2e8f0" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${20 + i * 40} 112 l7 -18 l7 18Z`} fill="#166534" />
      ))}
      <Cai n={46} seed={12} dur={5} vento={-24}>
        {(i) => <circle r={n2(0.8 + pr(i) * 1.4)} fill="#fff" />}
      </Cai>
    </Fundo>
  );
}

function Camelo() {
  return (
    <g fill="#78350f">
      <ellipse cx="0" cy="0" rx="12" ry="5" />
      <ellipse cx="-3" cy="-5" rx="5" ry="4" />
      <ellipse cx="5" cy="-4" rx="4" ry="3" />
      <path d="M-11 -1 C-15 -5 -16 -10 -14 -14 L-11 -14 C-12 -10 -10 -6 -8 -2Z" />
      {[-8, -4, 5, 9].map((x, i) => (
        <rect key={x} x={x} y="2" width="2" height="10">
          <animateTransform attributeName="transform" type="rotate" values={`${i % 2 ? 12 : -12} ${x + 1} 2;${i % 2 ? -12 : 12} ${x + 1} 2;${i % 2 ? 12 : -12} ${x + 1} 2`} dur="1s" repeatCount={INF} />
        </rect>
      ))}
    </g>
  );
}

function Deserto() {
  return (
    <Fundo className="bg-gradient-to-b from-orange-300 via-amber-200 to-yellow-100">
      <circle cx="320" cy="30" r="18" fill="#fef08a" />
      <circle cx="320" cy="30" r="30" fill="#fde047" opacity="0.25">
        <animate attributeName="r" values="28;34;28" dur="3s" repeatCount={INF} />
      </circle>
      <path d="M0 80 C60 60 120 70 180 78 C250 86 300 62 400 70 L400 120 L0 120Z" fill="#f59e0b" />
      <path d="M0 98 C80 84 160 104 240 92 C300 84 350 96 400 90 L400 120 L0 120Z" fill="#d97706" />
      <Passa y={84} dur={22} de={-60} ate={460}>
        <g transform="scale(-1 1)">
          <Camelo />
        </g>
        <g transform="translate(-32 2) scale(-0.85 0.85)">
          <Camelo />
        </g>
        <g transform="translate(-62 3) scale(-0.75 0.75)">
          <Camelo />
        </g>
      </Passa>
      <g transform="translate(96 92)" fill="#15803d">
        <rect x="-3" y="-26" width="6" height="26" rx="3" />
        <path d="M-3 -14 h-6 v-8" stroke="#15803d" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M3 -18 h6 v-6" stroke="#15803d" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </Fundo>
  );
}

function CidadeChuva() {
  const predios = Array.from({ length: 14 }, (_, i) => ({ x: i * 30 - 6, w: 24 + pr(i) * 8, h: 40 + pr(i + 4) * 50 }));
  const letreiros = ["#f472b6", "#22d3ee", "#a3e635", "#f97316"];
  return (
    <Fundo className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-950">
      {predios.map((b, i) => (
        <g key={i}>
          <rect x={n2(b.x)} y={n2(100 - b.h)} width={n2(b.w)} height={n2(b.h)} fill={i % 2 ? "#111827" : "#1f2937"} />
          {i % 3 === 0 && (
            <rect x={n2(b.x + 3)} y={n2(104 - b.h)} width={n2(b.w - 6)} height="6" rx="2" fill={letreiros[i % 4]}>
              <animate attributeName="opacity" values="1;0.3;1;1" dur={`${1.4 + pr(i) * 2}s`} repeatCount={INF} />
            </rect>
          )}
        </g>
      ))}
      <rect y="100" width="400" height="20" fill="#0f172a" />
      {/* reflexos no chão molhado */}
      {predios.filter((_, i) => i % 3 === 0).map((b, i) => (
        <rect key={i} x={n2(b.x + 3)} y="104" width={n2(b.w - 6)} height="12" fill={letreiros[(i * 3) % 4]} opacity="0.3">
          <animate attributeName="opacity" values="0.35;0.1;0.35" dur="1.2s" begin={`${-i * 0.3}s`} repeatCount={INF} />
        </rect>
      ))}
      <Cai n={60} seed={30} dur={0.9} vento={-12}>
        {() => <line x1="0" y1="0" x2="-2" y2="8" stroke="#bae6fd" strokeWidth="0.8" opacity="0.6" />}
      </Cai>
    </Fundo>
  );
}

function Vagalumes() {
  return (
    <Fundo className="bg-gradient-to-b from-indigo-950 via-slate-900 to-emerald-950">
      <Estrelas n={30} seed={41} alturaMax={50} />
      <path d="M0 92 C80 80 150 96 220 88 C300 80 350 92 400 86 L400 120 L0 120Z" fill="#052e16" />
      {Array.from({ length: 40 }, (_, i) => (
        <path key={i} d={`M${n2(i * 10 + pr(i) * 6)} 120 q${n2((pr(i + 2) - 0.5) * 6)} -14 ${n2((pr(i + 3) - 0.5) * 10)} ${n2(-18 - pr(i + 4) * 14)}`} stroke="#14532d" strokeWidth="1.4" fill="none" />
      ))}
      {Array.from({ length: 22 }, (_, i) => {
        const x = n2(20 + pr(i + 50) * 360);
        const y = n2(40 + pr(i + 60) * 60);
        return (
          <g key={i}>
            <animateTransform attributeName="transform" type="translate" values={`${x} ${y};${n2(x + (pr(i) - 0.5) * 30)} ${n2(y - 10)};${x} ${y}`} dur={`${n2(4 + pr(i + 1) * 4)}s`} repeatCount={INF} />
            <circle r="4" fill="#bef264" opacity="0.25">
              <animate attributeName="opacity" values="0;0.4;0" dur={`${n2(1.5 + pr(i + 2) * 2)}s`} begin={`${n2(-pr(i + 3) * 2)}s`} repeatCount={INF} />
            </circle>
            <circle r="1.3" fill="#ecfccb">
              <animate attributeName="opacity" values="0.1;1;0.1" dur={`${n2(1.5 + pr(i + 2) * 2)}s`} begin={`${n2(-pr(i + 3) * 2)}s`} repeatCount={INF} />
            </circle>
          </g>
        );
      })}
    </Fundo>
  );
}

function Baleia() {
  return (
    <Fundo className="bg-gradient-to-b from-sky-200 via-sky-500 to-blue-900">
      <rect y="44" width="400" height="76" fill="#0369a1" opacity="0.6" />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={n2(pr(i) * 400)} y={n2(60 + pr(i + 1) * 60)} width="80" height="2" fill="#7dd3fc" opacity="0.25" transform={`rotate(-20 ${n2(pr(i) * 400)} ${n2(60 + pr(i + 1) * 60)})`}>
          <animate attributeName="opacity" values="0.05;0.3;0.05" dur={`${3 + pr(i) * 3}s`} repeatCount={INF} />
        </rect>
      ))}
      <Passa y={78} dur={20} de={460} ate={-120}>
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="3s" repeatCount={INF} />
          <path d="M-40 0 C-40 -18 -10 -24 20 -18 C40 -14 50 -4 56 0 C40 8 0 14 -30 10 C-38 8 -40 4 -40 0Z" fill="#1e3a8a" />
          <path d="M-30 6 C-10 12 20 12 46 4 C30 10 0 14 -26 10Z" fill="#bfdbfe" />
          <path d="M56 0 L74 -12 L70 0 L74 12Z" fill="#1e3a8a">
            <animateTransform attributeName="transform" type="rotate" values="-10 56 0;10 56 0;-10 56 0" dur="1.6s" repeatCount={INF} />
          </path>
          <circle cx="-26" cy="-4" r="1.6" fill="#fff" />
          {/* jato d'água */}
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cx="-14" cy="-22" r="2.2" fill="#e0f2fe">
              <animate attributeName="cy" values="-22;-44;-30" dur="1.6s" begin={`${-k * 0.3}s`} repeatCount={INF} />
              <animate attributeName="cx" values={`-14;${-20 + k * 3};${-24 + k * 5}`} dur="1.6s" begin={`${-k * 0.3}s`} repeatCount={INF} />
              <animate attributeName="opacity" values="1;0.8;0" dur="1.6s" begin={`${-k * 0.3}s`} repeatCount={INF} />
            </circle>
          ))}
        </g>
      </Passa>
      <Sobe n={10} seed={70} dur={6} de={120} ate={46}>
        {() => <circle r="1.6" fill="none" stroke="#e0f2fe" strokeWidth="0.6" />}
      </Sobe>
    </Fundo>
  );
}

function Eclipse() {
  return (
    <Fundo className="bg-[radial-gradient(ellipse_at_50%_45%,#1e1b4b_0%,#020617_70%)]">
      <Estrelas n={50} seed={81} />
      <g transform="translate(200 56)">
        <circle r="40" fill="#fde68a" opacity="0.18">
          <animate attributeName="r" values="36;46;36" dur="4s" repeatCount={INF} />
        </circle>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="30s" repeatCount={INF} />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} d={`M-2 -30 L0 ${-38 - (i % 3) * 6} L2 -30Z`} fill="#fef3c7" transform={`rotate(${i * 15})`} opacity="0.8" />
          ))}
        </g>
        <circle r="29" fill="#fff7ed" />
        <circle r="28" fill="#020617">
          <animate attributeName="cx" values="-60;0;0;60" keyTimes="0;0.4;0.6;1" dur="12s" repeatCount={INF} />
        </circle>
        <circle cx="-20" cy="-20" r="2.4" fill="#fff">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.4;0.5;0.6;1" dur="12s" repeatCount={INF} />
        </circle>
      </g>
      <path d="M0 108 C100 100 300 112 400 104 L400 120 L0 120Z" fill="#0f172a" />
    </Fundo>
  );
}

function Baloes() {
  const cores = [
    ["#ef4444", "#facc15"],
    ["#3b82f6", "#f8fafc"],
    ["#a855f7", "#f472b6"],
    ["#22c55e", "#fde047"],
    ["#f97316", "#38bdf8"],
  ];
  return (
    <Fundo className="bg-gradient-to-b from-orange-200 via-rose-200 to-sky-300">
      <circle cx="80" cy="96" r="22" fill="#fde047" opacity="0.8" />
      <path d="M0 104 C60 96 120 108 200 100 C280 92 340 106 400 98 L400 120 L0 120Z" fill="#65a30d" />
      <Sobe n={7} seed={90} dur={16} de={130} ate={-40}>
        {(i) => {
          const [c1, c2] = cores[i % cores.length]!;
          const s = n2(0.7 + pr(i + 91) * 0.6);
          return (
            <g transform={`scale(${s})`}>
              <path d="M0 -24 C-16 -24 -18 -6 -8 4 L-4 10 L4 10 L8 4 C18 -6 16 -24 0 -24Z" fill={c1} />
              <path d="M0 -24 C-6 -24 -6 -4 -3 10 L3 10 C6 -4 6 -24 0 -24Z" fill={c2} />
              <path d="M-4 10 L-3 16 M4 10 L3 16" stroke="#78350f" strokeWidth="0.8" />
              <rect x="-4" y="16" width="8" height="6" rx="1" fill="#92400e" />
            </g>
          );
        }}
      </Sobe>
    </Fundo>
  );
}

// ════════════════════════════ FEMININOS ════════════════════════════

function Panda() {
  return (
    <Fundo className="bg-gradient-to-b from-lime-200 via-emerald-200 to-emerald-400">
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} transform={`translate(${10 + i * 46} 0)`}>
          <rect x="0" y="0" width="7" height="120" fill={i % 2 ? "#65a30d" : "#4d7c0f"} />
          {[24, 56, 88].map((y) => (
            <rect key={y} x="-1" y={y} width="9" height="2" fill="#365314" />
          ))}
          <path d={`M7 ${30 + (i % 3) * 20} C20 ${24 + (i % 3) * 20} 28 ${28 + (i % 3) * 20} 34 ${22 + (i % 3) * 20}`} stroke="#4d7c0f" strokeWidth="3" fill="none" />
        </g>
      ))}
      <Cai n={14} seed={100} dur={7} vento={30}>
        {(i) => (
          <ellipse rx="5" ry="1.8" fill="#84cc16">
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${2 + pr(i) * 2}s`} repeatCount={INF} />
          </ellipse>
        )}
      </Cai>
      {/* panda sentado */}
      <g transform="translate(200 82)">
        <ellipse cx="0" cy="18" rx="30" ry="22" fill="#fff" />
        <ellipse cx="-20" cy="34" rx="10" ry="7" fill="#111" />
        <ellipse cx="20" cy="34" rx="10" ry="7" fill="#111" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4 0 0;4 0 0;-4 0 0" dur="2.4s" repeatCount={INF} />
          <circle cx="0" cy="-12" r="20" fill="#fff" />
          <circle cx="-15" cy="-28" r="7" fill="#111" />
          <circle cx="15" cy="-28" r="7" fill="#111" />
          <ellipse cx="-8" cy="-13" rx="5" ry="6" fill="#111" transform="rotate(-20 -8 -13)" />
          <ellipse cx="8" cy="-13" rx="5" ry="6" fill="#111" transform="rotate(20 8 -13)" />
          <circle cx="-7" cy="-13" r="1.6" fill="#fff" />
          <circle cx="9" cy="-13" r="1.6" fill="#fff" />
          <ellipse cx="0" cy="-4" rx="3" ry="2" fill="#111" />
          <ellipse cx="-13" cy="-3" rx="3" ry="2" fill="#f9a8d4" opacity="0.7" />
          <ellipse cx="13" cy="-3" rx="3" ry="2" fill="#f9a8d4" opacity="0.7" />
        </g>
        {/* braço com bambu indo à boca */}
        <g>
          <animateTransform attributeName="transform" type="rotate" values="20 18 8;-10 18 8;20 18 8" dur="1.8s" repeatCount={INF} />
          <rect x="16" y="-30" width="4" height="40" fill="#65a30d" transform="rotate(30 18 -10)" />
          <ellipse cx="18" cy="10" rx="8" ry="11" fill="#111" />
        </g>
        <ellipse cx="-20" cy="12" rx="8" ry="11" fill="#111" />
      </g>
    </Fundo>
  );
}

function Bolhas() {
  const cores = ["#f9a8d4", "#a5b4fc", "#67e8f9", "#fde68a", "#c4b5fd"];
  return (
    <Fundo className="bg-gradient-to-br from-sky-200 via-pink-100 to-violet-200">
      <Sobe n={22} seed={110} dur={9} de={130} ate={-30}>
        {(i) => {
          const r = n2(5 + pr(i + 111) * 12);
          return (
            <g>
              <animateTransform attributeName="transform" type="translate" values={`0 0;${n2((pr(i) - 0.5) * 16)} 0;0 0`} dur="2.6s" additive="sum" repeatCount={INF} />
              <circle r={r} fill={cores[i % cores.length]} opacity="0.25" stroke="#fff" strokeWidth="1" />
              <ellipse cx={n2(-r * 0.35)} cy={n2(-r * 0.4)} rx={n2(r * 0.3)} ry={n2(r * 0.18)} fill="#fff" opacity="0.8" transform={`rotate(-30 ${n2(-r * 0.35)} ${n2(-r * 0.4)})`} />
            </g>
          );
        }}
      </Sobe>
    </Fundo>
  );
}

function Doceria() {
  const cores = ["#f472b6", "#a78bfa", "#38bdf8", "#facc15", "#4ade80", "#fb7185"];
  const cupcake = (x: number, cobertura: string, i: number) => (
    <g key={x} transform={`translate(${x} 98)`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur={`${1.6 + i * 0.2}s`} repeatCount={INF} />
        <path d="M-14 0 L-10 18 L10 18 L14 0Z" fill="#fcd34d" />
        {[-8, -3, 2, 7].map((xx) => (
          <line key={xx} x1={xx} y1="2" x2={xx + 1} y2="17" stroke="#d97706" strokeWidth="1" />
        ))}
        <path d="M-16 1 C-18 -8 -8 -10 -6 -14 C-2 -22 6 -20 6 -14 C12 -12 18 -8 16 1Z" fill={cobertura} />
        <circle cx="0" cy="-20" r="3.4" fill="#dc2626" />
      </g>
    </g>
  );
  return (
    <Fundo className="bg-gradient-to-b from-pink-200 via-rose-100 to-amber-100">
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={i * 30} y="0" width="15" height="14" fill="#fda4af" opacity="0.6" />
      ))}
      <path d="M0 14 Q15 26 30 14 Q45 26 60 14 Q75 26 90 14 Q105 26 120 14 Q135 26 150 14 Q165 26 180 14 Q195 26 210 14 Q225 26 240 14 Q255 26 270 14 Q285 26 300 14 Q315 26 330 14 Q345 26 360 14 Q375 26 390 14 Q405 26 420 14" fill="#fda4af" opacity="0.6" />
      <Cai n={40} seed={120} dur={5}>
        {(i) => (
          <rect width="1.6" height="5" rx="0.8" fill={cores[i % cores.length]}>
            <animateTransform attributeName="transform" type="rotate" values="0;360" dur={`${1 + pr(i) * 2}s`} repeatCount={INF} />
          </rect>
        )}
      </Cai>
      <rect y="116" width="400" height="4" fill="#fbcfe8" />
      {[70, 140, 200, 260, 330].map((x, i) => cupcake(x, cores[i % cores.length]!, i))}
    </Fundo>
  );
}

function Patinadora() {
  return (
    <Fundo className="bg-gradient-to-b from-indigo-300 via-sky-200 to-cyan-100">
      <Cai n={28} seed={130} dur={6} vento={-10}>
        {(i) => <circle r={n2(0.8 + pr(i) * 1.2)} fill="#fff" />}
      </Cai>
      <path d="M0 64 L60 40 L120 60 L190 34 L260 58 L330 38 L400 56 L400 80 L0 80Z" fill="#94a3b8" />
      <ellipse cx="200" cy="100" rx="220" ry="26" fill="#e0f2fe" />
      <ellipse cx="200" cy="100" rx="180" ry="18" fill="#bae6fd" opacity="0.7" />
      {/* rastro no gelo */}
      <ellipse cx="200" cy="100" rx="40" ry="8" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="6 4">
        <animate attributeName="stroke-dashoffset" from="0" to="-40" dur="1s" repeatCount={INF} />
      </ellipse>
      <g transform="translate(200 64)">
        <g>
          <animateTransform attributeName="transform" type="scale" values="1 1;-1 1;1 1" dur="1.2s" repeatCount={INF} />
          {/* saia rodando */}
          <path d="M-12 10 L12 10 L18 22 L-18 22Z" fill="#f472b6" />
          <rect x="-4" y="-10" width="8" height="22" rx="3" fill="#ec4899" />
          <path d="M-4 -6 L-20 -14 M4 -6 L18 -18" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" />
          <circle cy="-16" r="6" fill="#fde68a" />
          <path d="M-6 -18 C-6 -26 6 -26 6 -18 L8 -12 C4 -16 -2 -18 -6 -14Z" fill="#7c2d12" />
          <circle cx="6" cy="-24" r="3" fill="#7c2d12" />
          <path d="M-3 22 L-3 34 M3 22 L4 34" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" />
          <path d="M-7 35 L1 35 M0 35 L8 35" stroke="#94a3b8" strokeWidth="1.5" />
        </g>
      </g>
      {[150, 250, 180, 230].map((x, i) => (
        <path key={i} d="M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z" fill="#fff" transform={`translate(${x} ${54 + (i % 2) * 22})`}>
          <animate attributeName="opacity" values="0;1;0" dur="1.4s" begin={`${-i * 0.35}s`} repeatCount={INF} />
        </path>
      ))}
    </Fundo>
  );
}

function Lanternas() {
  return (
    <Fundo className="bg-gradient-to-b from-indigo-950 via-purple-900 to-indigo-900">
      <Estrelas n={30} seed={140} alturaMax={70} />
      <path d="M0 84 L50 70 L110 82 L170 66 L240 80 L300 64 L360 78 L400 70 L400 96 L0 96Z" fill="#1e1b4b" />
      <rect y="94" width="400" height="26" fill="#312e81" />
      <Sobe n={16} seed={141} dur={14} de={110} ate={-20}>
        {(i) => {
          const s = n2(0.6 + pr(i + 142) * 0.7);
          return (
            <g transform={`scale(${s})`}>
              <circle r="12" fill="#fb923c" opacity="0.25">
                <animate attributeName="opacity" values="0.15;0.4;0.15" dur={`${1.4 + pr(i) * 1.2}s`} repeatCount={INF} />
              </circle>
              <path d="M-6 -8 L6 -8 L8 6 L-8 6Z" fill="#fdba74" />
              <rect x="-4" y="6" width="8" height="2" fill="#c2410c" />
              <circle cy="2" r="2" fill="#fef3c7" />
            </g>
          );
        }}
      </Sobe>
      {/* reflexos no lago */}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={n2(30 + pr(i + 150) * 340)} y={n2(98 + pr(i + 151) * 18)} width="10" height="1.6" rx="0.8" fill="#fdba74" opacity="0.5">
          <animate attributeName="opacity" values="0.1;0.6;0.1" dur={`${2 + pr(i) * 2}s`} repeatCount={INF} />
        </rect>
      ))}
      {/* menina num barquinho */}
      <g transform="translate(110 100)">
        <animateTransform attributeName="transform" type="translate" values="110 100;110 98;110 100" dur="3s" repeatCount={INF} />
        <path d="M-22 0 L22 0 L16 8 L-16 8Z" fill="#78350f" />
        <rect x="-3" y="-14" width="7" height="14" rx="3" fill="#f472b6" />
        <circle cx="0" cy="-18" r="5" fill="#fcd34d" />
        <path d="M-5 -20 C-5 -26 6 -26 6 -20 L7 -10 L3 -14 C1 -17 -3 -18 -5 -14Z" fill="#1c1917" />
        <path d="M4 -10 L14 -22" stroke="#fcd34d" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </Fundo>
  );
}

// ════════════════════════════ MASCULINOS ════════════════════════════

function Foguete() {
  return (
    <Fundo className="bg-gradient-to-b from-slate-950 via-indigo-950 to-sky-800">
      <Estrelas n={40} seed={160} alturaMax={80} />
      <rect y="104" width="400" height="16" fill="#334155" />
      <rect x="150" y="40" width="8" height="64" fill="#64748b" />
      <rect x="150" y="56" width="40" height="3" fill="#64748b" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -170" keyTimes="0;0.35;1" dur="6s" calcMode="spline" keySplines="0 0 1 1;0.6 0 1 1" repeatCount={INF} />
        <g transform="translate(200 70)">
          <animateTransform attributeName="transform" type="translate" values="199 70;201 70;199 70" dur="0.12s" repeatCount={INF} />
          <path d="M0 -36 C10 -26 12 -8 12 18 L-12 18 C-12 -8 -10 -26 0 -36Z" fill="#f8fafc" />
          <path d="M0 -36 C6 -30 8 -24 9 -18 L-9 -18 C-8 -24 -6 -30 0 -36Z" fill="#ef4444" />
          <circle cy="-6" r="5" fill="#38bdf8" stroke="#94a3b8" strokeWidth="2" />
          <path d="M-12 6 L-22 22 L-12 18Z M12 6 L22 22 L12 18Z" fill="#ef4444" />
          <path d="M-8 18 Q0 46 8 18Z" fill="#f97316">
            <animate attributeName="d" values="M-8 18 Q0 46 8 18Z;M-8 18 Q0 58 8 18Z;M-8 18 Q0 46 8 18Z" dur="0.15s" repeatCount={INF} />
          </path>
          <path d="M-4 18 Q0 32 4 18Z" fill="#fde047" />
        </g>
      </g>
      {/* fumaça na base */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={200 + (i - 2.5) * 16} cy="104" r="10" fill="#e2e8f0" opacity="0.7">
          <animate attributeName="r" values="4;4;18;4" keyTimes="0;0.3;0.7;1" dur="6s" repeatCount={INF} />
          <animate attributeName="opacity" values="0;0;0.8;0" keyTimes="0;0.3;0.6;1" dur="6s" repeatCount={INF} />
        </circle>
      ))}
    </Fundo>
  );
}

function Basquete() {
  return (
    <Fundo className="bg-gradient-to-b from-orange-900 via-amber-800 to-amber-950">
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={20 + i * 34} cy="14" r="6" fill="#fef3c7" opacity="0.5">
          <animate attributeName="opacity" values="0.3;0.8;0.3" dur={`${1.4 + pr(i) * 2}s`} repeatCount={INF} />
        </circle>
      ))}
      <rect y="96" width="400" height="24" fill="#b45309" />
      {Array.from({ length: 10 }, (_, i) => (
        <line key={i} x1={i * 44} y1="96" x2={i * 44 - 20} y2="120" stroke="#92400e" strokeWidth="1" />
      ))}
      {/* tabela e cesta */}
      <rect x="292" y="18" width="4" height="78" fill="#94a3b8" />
      <rect x="268" y="18" width="50" height="32" rx="2" fill="#f8fafc" stroke="#ef4444" strokeWidth="2" />
      <rect x="284" y="32" width="18" height="14" fill="none" stroke="#ef4444" strokeWidth="1.5" />
      <ellipse cx="292" cy="52" rx="13" ry="3" fill="none" stroke="#f97316" strokeWidth="2.4" />
      <path d="M280 52 L284 66 L300 66 L304 52 M286 52 L290 66 M298 52 L294 66" stroke="#fff" strokeWidth="0.8" fill="none">
        <animate attributeName="d" values="M280 52 L284 66 L300 66 L304 52 M286 52 L290 66 M298 52 L294 66;M280 52 L284 66 L300 66 L304 52 M286 52 L290 66 M298 52 L294 66;M280 52 L282 70 L302 70 L304 52 M286 52 L288 70 M298 52 L296 70;M280 52 L284 66 L300 66 L304 52 M286 52 L290 66 M298 52 L294 66" keyTimes="0;0.6;0.66;1" dur="3s" repeatCount={INF} />
      </path>
      {/* bola em arco até a cesta */}
      <g>
        <animateMotion dur="3s" repeatCount={INF} keyPoints="0;1;1" keyTimes="0;0.66;1" calcMode="linear" path="M90 80 Q190 -30 292 52 L292 96" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;360" dur="0.8s" repeatCount={INF} />
          <circle r="8" fill="#f97316" stroke="#7c2d12" strokeWidth="1" />
          <path d="M-8 0 H8 M0 -8 V8 M-6 -5 C-2 -2 -2 2 -6 5 M6 -5 C2 -2 2 2 6 5" stroke="#7c2d12" strokeWidth="0.8" fill="none" />
        </g>
      </g>
      {/* jogador */}
      <g transform="translate(80 92)">
        <rect x="-6" y="-26" width="12" height="18" rx="3" fill="#1d4ed8" />
        <text x="0" y="-13" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">23</text>
        <circle cy="-31" r="6" fill="#92400e" />
        <path d="M-5 -8 L-7 4 M5 -8 L7 4" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M-6 -24 L-12 -14 M6 -24 L12 -38" stroke="#92400e" strokeWidth="3" strokeLinecap="round" />
      </g>
    </Fundo>
  );
}

function Robo() {
  return (
    <Fundo className="bg-gradient-to-b from-slate-800 via-slate-700 to-zinc-900">
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 42} y={n2(70 + pr(i) * 20)} width="36" height="60" fill="#1e293b" />
      ))}
      <g transform="translate(200 0)">
        <animateTransform attributeName="transform" type="translate" values="200 0;200 -3;200 0" dur="2s" repeatCount={INF} />
        {/* antena */}
        <line x1="0" y1="14" x2="0" y2="4" stroke="#94a3b8" strokeWidth="2" />
        <circle cy="3" r="3" fill="#ef4444">
          <animate attributeName="fill" values="#ef4444;#fca5a5;#ef4444" dur="0.8s" repeatCount={INF} />
        </circle>
        <rect x="-22" y="14" width="44" height="30" rx="6" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        <rect x="-16" y="22" width="12" height="9" rx="2" fill="#0f172a" />
        <rect x="4" y="22" width="12" height="9" rx="2" fill="#0f172a" />
        <rect x="-14" y="24" width="8" height="5" rx="1" fill="#22d3ee">
          <animate attributeName="height" values="5;5;0.6;5" keyTimes="0;0.85;0.9;1" dur="3s" repeatCount={INF} />
        </rect>
        <rect x="6" y="24" width="8" height="5" rx="1" fill="#22d3ee">
          <animate attributeName="height" values="5;5;0.6;5" keyTimes="0;0.85;0.9;1" dur="3s" repeatCount={INF} />
        </rect>
        <rect x="-10" y="35" width="20" height="4" rx="1" fill="#475569" />
        <rect x="-30" y="46" width="60" height="50" rx="6" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
        <circle cy="66" r="9" fill="#0f172a" />
        <circle cy="66" r="6" fill="#22d3ee">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.6s" repeatCount={INF} />
        </circle>
        {/* braços */}
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0 -32 50;-40 -32 50;0 -32 50" dur="2.4s" repeatCount={INF} />
          <rect x="-44" y="48" width="12" height="40" rx="5" fill="#64748b" />
        </g>
        <rect x="32" y="48" width="12" height="40" rx="5" fill="#64748b" />
        <rect x="-24" y="96" width="16" height="24" fill="#475569" />
        <rect x="8" y="96" width="16" height="24" fill="#475569" />
      </g>
    </Fundo>
  );
}

function Pirata() {
  return (
    <Fundo className="bg-gradient-to-b from-orange-300 via-rose-400 to-indigo-800">
      <circle cx="80" cy="60" r="20" fill="#fde68a" opacity="0.9" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 3;0 0" dur="3s" repeatCount={INF} />
        <g transform="translate(220 78)">
          <animateTransform attributeName="transform" type="rotate" values="-4 0 12;4 0 12;-4 0 12" dur="4s" additive="sum" repeatCount={INF} />
          <path d="M-60 6 L60 6 L48 26 L-48 26Z" fill="#78350f" />
          <rect x="-60" y="2" width="120" height="5" fill="#92400e" />
          {[-36, -18, 0, 18, 36].map((x) => (
            <circle key={x} cx={x} cy="16" r="3" fill="#1c1917" />
          ))}
          <rect x="-2" y="-58" width="4" height="62" fill="#451a03" />
          <rect x="-34" y="-30" width="3" height="34" fill="#451a03" />
          <path d="M2 -54 C26 -46 26 -18 2 -12Z" fill="#f5f5f4" />
          <path d="M-31 -28 C-14 -22 -14 -6 -31 -2Z" fill="#e7e5e4" />
          {/* bandeira */}
          <path d="M2 -58 L22 -58 L22 -48 L2 -48Z" fill="#111">
            <animate attributeName="d" values="M2 -58 L22 -58 L22 -48 L2 -48Z;M2 -58 L22 -56 L22 -46 L2 -48Z;M2 -58 L22 -58 L22 -48 L2 -48Z" dur="0.8s" repeatCount={INF} />
          </path>
          <circle cx="12" cy="-54" r="2" fill="#fff" />
          <path d="M9 -51 L15 -51" stroke="#fff" strokeWidth="1" />
        </g>
      </g>
      {[0, 1, 2].map((i) => (
        <svg key={i} x="0" y={96 + i * 7} width="400" height="30" viewBox="0 0 400 30" preserveAspectRatio="none" overflow="visible">
          <g>
            <animateTransform attributeName="transform" type="translate" values={`0 0;${i % 2 ? 40 : -40} 0;0 0`} dur={`${3 + i}s`} repeatCount={INF} />
            <path d="M-60 6 C-30 0 0 12 30 6 C60 0 90 12 120 6 C150 0 180 12 210 6 C240 0 270 12 300 6 C330 0 360 12 390 6 C420 0 450 12 460 6 L460 30 L-60 30Z" fill={["#3730a3", "#312e81", "#1e1b4b"][i]} />
          </g>
        </svg>
      ))}
    </Fundo>
  );
}

function Trem() {
  return (
    <Fundo className="bg-gradient-to-b from-sky-300 via-sky-200 to-lime-200">
      <path d="M0 80 L70 36 L130 70 L200 28 L270 66 L340 34 L400 64 L400 100 L0 100Z" fill="#a3a3a3" opacity="0.7" />
      <path d="M0 100 C80 86 160 100 240 92 C320 84 360 96 400 90 L400 120 L0 120Z" fill="#65a30d" />
      <rect y="104" width="400" height="3" fill="#57534e" />
      {Array.from({ length: 20 }, (_, i) => (
        <rect key={i} x={i * 21} y="106" width="10" height="3" fill="#78350f" />
      ))}
      <Passa y={84} dur={14} de={-200} ate={480}>
        {[-150, -100, -50].map((x, i) => (
          <g key={x}>
            <rect x={x} y="0" width="44" height="18" rx="2" fill={["#b91c1c", "#1d4ed8", "#15803d"][i]} />
            <rect x={x + 6} y="4" width="10" height="7" fill="#fef3c7" />
            <rect x={x + 26} y="4" width="10" height="7" fill="#fef3c7" />
            {[x + 9, x + 35].map((cx) => (
              <circle key={cx} cx={cx} cy="20" r="4" fill="#1c1917" />
            ))}
          </g>
        ))}
        <rect x="0" y="-6" width="40" height="24" rx="3" fill="#1c1917" />
        <rect x="-4" y="-14" width="22" height="14" rx="2" fill="#7f1d1d" />
        <rect x="0" y="-10" width="9" height="7" fill="#fde68a" />
        <rect x="28" y="-16" width="7" height="12" fill="#1c1917" />
        <path d="M40 18 L50 18 L46 8 L40 8Z" fill="#b91c1c" />
        {[6, 22, 34].map((cx) => (
          <g key={cx} transform={`translate(${cx} 20)`}>
            <circle r="5" fill="#292524" stroke="#a8a29e" strokeWidth="1" />
            <line x1="-5" y1="0" x2="5" y2="0" stroke="#a8a29e" strokeWidth="1">
              <animateTransform attributeName="transform" type="rotate" values="0;360" dur="0.5s" repeatCount={INF} />
            </line>
          </g>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <circle key={k} cx="31" cy="-18" r="5" fill="#e5e7eb">
            <animate attributeName="cy" values="-18;-50" dur="1.6s" begin={`${-k * 0.4}s`} repeatCount={INF} />
            <animate attributeName="cx" values="31;10" dur="1.6s" begin={`${-k * 0.4}s`} repeatCount={INF} />
            <animate attributeName="r" values="4;12" dur="1.6s" begin={`${-k * 0.4}s`} repeatCount={INF} />
            <animate attributeName="opacity" values="0.9;0" dur="1.6s" begin={`${-k * 0.4}s`} repeatCount={INF} />
          </circle>
        ))}
      </Passa>
    </Fundo>
  );
}

export const BANNERS_EXTRAS: Record<string, () => ReactNode> = {
  cachoeira: Cachoeira,
  vulcao: Vulcao,
  praia_lua: PraiaLua,
  pico_nevado: PicoNevado,
  deserto: Deserto,
  cidade_chuva: CidadeChuva,
  vagalumes: Vagalumes,
  baleia: Baleia,
  eclipse: Eclipse,
  baloes: Baloes,
  panda: Panda,
  bolhas: Bolhas,
  doceria: Doceria,
  patinadora: Patinadora,
  lanternas: Lanternas,
  foguete: Foguete,
  basquete: Basquete,
  robo: Robo,
  pirata: Pirata,
  trem: Trem,
};

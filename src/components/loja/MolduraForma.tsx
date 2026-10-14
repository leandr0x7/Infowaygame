"use client";

import type { ReactNode } from "react";
import { FORMAS_EXTRAS } from "@/components/loja/MolduraFormasExtras";

/**
 * Molduras com forma (flor, sol, espinhos, árvore…). Ficam gravadas como cssClass "moldura-forma-<nome>".
 * O desenho tem duas camadas: uma atrás do avatar (pétalas, raios, asas) e outra na frente (anel, coroa, louros).
 * O SVG ocupa 150% do avatar; no viewBox (-100..100) o avatar tem raio ~67.
 */
export function formaDaMoldura(cssClass?: string | null): string | null {
  const m = cssClass?.match(/moldura-forma-([a-z_]+)/);
  return m ? m[1]! : null;
}

const n2 = (v: number) => Math.round(v * 100) / 100;
/** Ponto em coordenadas polares: 0° = topo, sentido horário. */
const P = (r: number, graus: number): [number, number] => {
  const a = (graus * Math.PI) / 180;
  return [n2(r * Math.sin(a)), n2(-r * Math.cos(a))];
};
const pr = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1e4) / 1e4;
};

const Anel = ({ cor, largura = 4, opacidade = 1 }: { cor: string; largura?: number; opacidade?: number }) => (
  <circle r="67" fill="none" stroke={cor} strokeWidth={largura} opacity={opacidade} />
);

const FOLHA = "M0 0 C-5 -6 -5 -16 0 -22 C5 -16 5 -6 0 0Z";

type Camadas = { tras?: ReactNode; frente?: ReactNode };

function flor(): Camadas {
  return {
    tras: (
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cy="-82" rx="14" ry="21" transform={`rotate(${i * 30})`} fill="#f9a8d4" stroke="#db2777" strokeWidth="1.5" />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={`b${i}`} cy="-74" rx="10" ry="14" transform={`rotate(${i * 30 + 15})`} fill="#fce7f3" stroke="#f472b6" strokeWidth="1" />
        ))}
      </>
    ),
    frente: (
      <>
        <Anel cor="#ec4899" />
        {[45, 135, 225, 315].map((a) => {
          const [x, y] = P(67, a);
          return (
            <g key={a} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((r) => (
                <ellipse key={r} cy="-4" rx="2.6" ry="4" fill="#fff" transform={`rotate(${r})`} />
              ))}
              <circle r="2" fill="#facc15" />
            </g>
          );
        })}
      </>
    ),
  };
}

function girassol(): Camadas {
  const petala = "M-8 -64 C-10 -82 -4 -94 0 -100 C4 -94 10 -82 8 -64Z";
  return {
    tras: (
      <>
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={petala} transform={`rotate(${i * 20})`} fill="#facc15" stroke="#ca8a04" strokeWidth="1.2" />
        ))}
        {Array.from({ length: 18 }, (_, i) => (
          <path key={`b${i}`} d={petala} transform={`rotate(${i * 20 + 10}) scale(0.88)`} fill="#fde047" stroke="#eab308" strokeWidth="1" />
        ))}
      </>
    ),
    frente: (
      <>
        <Anel cor="#78350f" largura={8} />
        {Array.from({ length: 36 }, (_, i) => {
          const [x, y] = P(69, i * 10);
          return <circle key={i} cx={x} cy={y} r="1.6" fill="#fbbf24" opacity="0.85" />;
        })}
      </>
    ),
  };
}

function coracao(): Camadas {
  return {
    tras: (
      <g>
        <animateTransform attributeName="transform" type="scale" values="1;1.06;1;1.04;1" keyTimes="0;0.15;0.3;0.45;1" dur="1.3s" repeatCount="indefinite" />
        <defs>
          <linearGradient id="mf-coracao-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fb7185" />
            <stop offset="1" stopColor="#be123c" />
          </linearGradient>
        </defs>
        <path
          d="M0 -52 C-18 -96 -98 -92 -96 -30 C-94 20 -40 58 0 98 C40 58 94 20 96 -30 C98 -92 18 -96 0 -52Z"
          fill="url(#mf-coracao-g)"
          stroke="#fecdd3"
          strokeWidth="3"
        />
      </g>
    ),
    frente: <Anel cor="#fda4af" largura={3} />,
  };
}

function estrela(): Camadas {
  const pts = Array.from({ length: 10 }, (_, i) => P(i % 2 ? 58 : 100, i * 36).join(",")).join(" ");
  return {
    tras: (
      <>
        <defs>
          <linearGradient id="mf-estrela-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fef08a" />
            <stop offset="0.5" stopColor="#facc15" />
            <stop offset="1" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <polygon points={pts} fill="url(#mf-estrela-g)" stroke="#b45309" strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
    frente: <Anel cor="#fbbf24" />,
  };
}

function engrenagem(): Camadas {
  return {
    tras: (
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite" />
        {Array.from({ length: 16 }, (_, i) => (
          <rect key={i} x="-8" y="-99" width="16" height="20" rx="2" transform={`rotate(${i * 22.5})`} fill="#64748b" stroke="#334155" strokeWidth="1.5" />
        ))}
        <circle r="84" fill="#64748b" stroke="#334155" strokeWidth="2" />
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = P(76, i * 45 + 22.5);
          return <circle key={i} cx={x} cy={y} r="4" fill="#1e293b" />;
        })}
      </g>
    ),
    frente: (
      <>
        <Anel cor="#cbd5e1" />
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = P(67, i * 45);
          return <circle key={i} cx={x} cy={y} r="3" fill="#94a3b8" stroke="#475569" strokeWidth="1" />;
        })}
      </>
    ),
  };
}

function espinhos(): Camadas {
  const n = 22;
  return {
    tras: (
      <>
        {Array.from({ length: n }, (_, i) => {
          const L = i % 2 ? 86 : 99;
          return (
            <g key={i} transform={`rotate(${n2((i * 360) / n)})`}>
              <polygon points={`-6,-62 0,-${L} 6,-62`} fill="#292524" stroke="#0c0a09" strokeWidth="1" />
              <polygon points={`-1.8,-${L - 11} 0,-${L} 1.8,-${L - 11}`} fill="#dc2626" />
            </g>
          );
        })}
      </>
    ),
    frente: (
      <>
        <Anel cor="#3f2a1d" largura={6} />
        <circle r="67" fill="none" stroke="#78716c" strokeWidth="2" strokeDasharray="8 6" />
        {Array.from({ length: 24 }, (_, i) => (
          <polygon key={i} points="-2.2,-69 0,-77 2.2,-69" transform={`rotate(${i * 15 + 7.5})`} fill="#1c1917" />
        ))}
        {[30, 150, 260].map((a) => {
          const [x, y] = P(70, a);
          return <circle key={a} cx={x} cy={y} r="2" fill="#b91c1c" />;
        })}
      </>
    ),
  };
}

function sol(): Camadas {
  return {
    tras: (
      <>
        <circle r="88" fill="#fde047" opacity="0.25">
          <animate attributeName="opacity" values="0.15;0.38;0.15" dur="3s" repeatCount="indefinite" />
        </circle>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="40s" repeatCount="indefinite" />
          {Array.from({ length: 16 }, (_, i) =>
            i % 2 ? (
              <polygon key={i} points="-6,-64 0,-86 6,-64" transform={`rotate(${i * 22.5})`} fill="#fbbf24" />
            ) : (
              <polygon key={i} points="-9,-64 0,-102 9,-64" transform={`rotate(${i * 22.5})`} fill="#f59e0b" stroke="#fde68a" strokeWidth="0.8" />
            )
          )}
        </g>
      </>
    ),
    frente: (
      <>
        <Anel cor="#f59e0b" largura={5} />
        <circle r="63.5" fill="none" stroke="#fde68a" strokeWidth="1.5" />
      </>
    ),
  };
}

function cristal(): Camadas {
  const n = 14;
  return {
    tras: (
      <>
        <defs>
          <linearGradient id="mf-gelo-g" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#7dd3fc" />
            <stop offset="1" stopColor="#f0f9ff" />
          </linearGradient>
        </defs>
        {Array.from({ length: n }, (_, i) => {
          const L = n2(84 + pr(i) * 16);
          return (
            <polygon
              key={i}
              points={`-8,-62 -3,-${L} 4,-${n2(L - 7)} 8,-62`}
              transform={`rotate(${n2((i * 360) / n + (pr(i + 5) - 0.5) * 8)})`}
              fill="url(#mf-gelo-g)"
              stroke="#e0f2fe"
              strokeWidth="1"
              opacity="0.95"
            />
          );
        })}
        {Array.from({ length: 6 }, (_, i) => {
          const [x, y] = P(90, i * 60 + 20);
          return (
            <path key={`s${i}`} d={`M${x} ${y - 4} L${x + 1} ${y - 1} L${x + 4} ${y} L${x + 1} ${y + 1} L${x} ${y + 4} L${x - 1} ${y + 1} L${x - 4} ${y} L${x - 1} ${y - 1}Z`} fill="#fff">
              <animate attributeName="opacity" values="0.1;1;0.1" dur={`${2 + (i % 3) * 0.6}s`} begin={`${-i * 0.5}s`} repeatCount="indefinite" />
            </path>
          );
        })}
      </>
    ),
    frente: (
      <>
        <Anel cor="#bae6fd" />
        <circle r="64" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="2 5" opacity="0.8" />
      </>
    ),
  };
}

function arvore(): Camadas {
  const cores = ["#22c55e", "#16a34a", "#4ade80", "#15803d"];
  const [x0, y0] = P(76, 205);
  const [x1, y1] = P(76, 155);
  return {
    tras: (
      <>
        <path d={`M${x0} ${y0} A76 76 0 1 1 ${x1} ${y1}`} fill="none" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
        {[240, 300, 345, 30, 70, 120].map((a, i) => {
          const [ax, ay] = P(76, a);
          const [bx, by] = P(94, a + (i % 2 ? 10 : -10));
          return <line key={a} x1={ax} y1={ay} x2={bx} y2={by} stroke="#78350f" strokeWidth="3" strokeLinecap="round" />;
        })}
        <path d="M-14 100 C-10 90 -8 80 -6 66 L6 66 C8 80 10 90 14 100 Z" fill="#78350f" />
        <path d="M-12 99 C-22 97 -30 103 -40 99 M12 99 C22 97 30 103 40 99 M-4 100 C-6 104 -10 106 -14 108" stroke="#78350f" strokeWidth="3" fill="none" strokeLinecap="round" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-1.5;1.5;-1.5" dur="6s" repeatCount="indefinite" />
          {Array.from({ length: 30 }, (_, i) => {
            const a = 212 + i * 9.6;
            const [lx, ly] = P(i % 2 ? 86 : 74, a);
            return <path key={i} d={FOLHA} transform={`translate(${lx} ${ly}) rotate(${n2(a + (i % 2 ? 50 : -50))})`} fill={cores[i % cores.length]} stroke="#14532d" strokeWidth="0.8" />;
          })}
        </g>
      </>
    ),
    frente: (
      <>
        <Anel cor="#78350f" largura={3} />
        {[230, 270, 315, 0, 45, 90, 130].map((a, i) => {
          const [lx, ly] = P(66, a);
          return <path key={a} d={FOLHA} transform={`translate(${lx} ${ly}) rotate(${a + (i % 2 ? 35 : -35)}) scale(0.75)`} fill="#4ade80" stroke="#15803d" strokeWidth="1" />;
        })}
      </>
    ),
  };
}

function hexagono(): Camadas {
  const hex = (r: number) => Array.from({ length: 6 }, (_, i) => P(r, i * 60).join(",")).join(" ");
  return {
    tras: (
      <>
        <polygon points={hex(98)} fill="#0b1120" stroke="#22d3ee" strokeWidth="3" strokeLinejoin="round" />
        <polygon points={hex(86)} fill="none" stroke="#0e7490" strokeWidth="1.5" />
        {Array.from({ length: 6 }, (_, i) => {
          const a = i * 60 + 30;
          const [ax, ay] = P(66, a);
          const [bx, by] = P(80, a);
          return (
            <g key={i}>
              <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#22d3ee" strokeWidth="2" />
              <circle cx={bx} cy={by} r="3" fill="#67e8f9" />
            </g>
          );
        })}
        <polygon points={hex(92)} fill="none" stroke="#a5f3fc" strokeWidth="2.5" strokeDasharray="14 40" strokeLinecap="round">
          <animate attributeName="stroke-dashoffset" from="0" to="-108" dur="2.4s" repeatCount="indefinite" />
        </polygon>
        <polygon points={hex(92)} fill="none" stroke="#e879f9" strokeWidth="2" strokeDasharray="8 46" strokeLinecap="round">
          <animate attributeName="stroke-dashoffset" from="0" to="108" dur="3.2s" repeatCount="indefinite" />
        </polygon>
      </>
    ),
    frente: (
      <>
        <Anel cor="#22d3ee" largura={7} opacidade={0.25} />
        <Anel cor="#22d3ee" largura={3} />
      </>
    ),
  };
}

function chamas(): Camadas {
  const n = 14;
  return {
    tras: (
      <>
        <defs>
          <linearGradient id="mf-chama-g" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#dc2626" />
            <stop offset="0.5" stopColor="#f97316" />
            <stop offset="1" stopColor="#fde047" />
          </linearGradient>
        </defs>
        {Array.from({ length: n }, (_, i) => (
          <g key={i} transform={`rotate(${n2((i * 360) / n)}) translate(0 -60)`}>
            <g>
              <animateTransform
                attributeName="transform"
                type="scale"
                values="1 1;1.08 1.28;0.95 0.88;1 1"
                dur={`${0.6 + (i % 3) * 0.15}s`}
                begin={`${n2(-i * 0.13)}s`}
                repeatCount="indefinite"
              />
              <path d="M-11 0 C-14 -14 -5 -22 0 -40 C5 -22 14 -14 11 0Z" fill="url(#mf-chama-g)" />
              <path d="M-6 0 C-7 -8 -2 -14 0 -24 C2 -14 7 -8 6 0Z" fill="#fde047" opacity="0.75" />
            </g>
          </g>
        ))}
      </>
    ),
    frente: <Anel cor="#f97316" />,
  };
}

function louros(): Camadas {
  const folhas: ReactNode[] = [];
  for (let k = 0; k < 11; k++) {
    const aE = 205 + k * 12.5; // ramo esquerdo, subindo no sentido horário
    const aD = 155 - k * 12.5; // ramo direito, subindo no sentido anti-horário
    const [ex, ey] = P(80, aE);
    const [dx, dy] = P(80, aD);
    const s = 1 - k * 0.035;
    folhas.push(
      <path key={`e${k}a`} d={FOLHA} transform={`translate(${ex} ${ey}) rotate(${n2(aE + 60)}) scale(${n2(s)})`} fill="url(#mf-louro-g)" stroke="#92400e" strokeWidth="0.8" />,
      <path key={`e${k}b`} d={FOLHA} transform={`translate(${ex} ${ey}) rotate(${n2(aE + 120)}) scale(${n2(s)})`} fill="url(#mf-louro-g)" stroke="#92400e" strokeWidth="0.8" />,
      <path key={`d${k}a`} d={FOLHA} transform={`translate(${dx} ${dy}) rotate(${n2(aD - 60)}) scale(${n2(s)})`} fill="url(#mf-louro-g)" stroke="#92400e" strokeWidth="0.8" />,
      <path key={`d${k}b`} d={FOLHA} transform={`translate(${dx} ${dy}) rotate(${n2(aD - 120)}) scale(${n2(s)})`} fill="url(#mf-louro-g)" stroke="#92400e" strokeWidth="0.8" />
    );
  }
  const [a0x, a0y] = P(80, 200);
  const [a1x, a1y] = P(80, 342);
  const [b0x, b0y] = P(80, 160);
  const [b1x, b1y] = P(80, 18);
  return {
    frente: (
      <>
        <defs>
          <linearGradient id="mf-louro-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fef08a" />
            <stop offset="1" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <Anel cor="#fbbf24" largura={3} />
        <path d={`M${a0x} ${a0y} A80 80 0 0 1 ${a1x} ${a1y}`} fill="none" stroke="#b45309" strokeWidth="2.5" />
        <path d={`M${b0x} ${b0y} A80 80 0 0 0 ${b1x} ${b1y}`} fill="none" stroke="#b45309" strokeWidth="2.5" />
        {folhas}
        <path d="M0 84 L-14 76 L-12 92 Z M0 84 L14 76 L12 92 Z" fill="#dc2626" />
        <path d="M0 84 L-8 100 M0 84 L8 100" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" />
        <circle cy="84" r="4" fill="#ef4444" />
      </>
    ),
  };
}

function coroa(): Camadas {
  return {
    tras: <circle r="80" fill="#fbbf24" opacity="0.3" />,
    frente: (
      <>
        <defs>
          <linearGradient id="mf-ouro-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fef08a" />
            <stop offset="0.6" stopColor="#facc15" />
            <stop offset="1" stopColor="#b45309" />
          </linearGradient>
        </defs>
        <Anel cor="#fbbf24" largura={4} />
        <polygon points="-36,-62 -42,-98 -21,-80 0,-106 21,-80 42,-98 36,-62" fill="url(#mf-ouro-g)" stroke="#92400e" strokeWidth="1.5" strokeLinejoin="round" />
        <rect x="-37" y="-69" width="74" height="10" rx="2" fill="#b45309" stroke="#78350f" strokeWidth="1" />
        <circle cx="0" cy="-64" r="3.6" fill="#ef4444" stroke="#fff" strokeWidth="0.6" />
        <circle cx="-21" cy="-64" r="2.6" fill="#3b82f6" stroke="#fff" strokeWidth="0.5" />
        <circle cx="21" cy="-64" r="2.6" fill="#22c55e" stroke="#fff" strokeWidth="0.5" />
        {[
          [-42, -98],
          [0, -106],
          [42, -98],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3.4" fill="#fef3c7" stroke="#b45309" strokeWidth="0.8" />
        ))}
        {[
          [-52, -86],
          [54, -82],
          [12, -112],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 5} L${x + 1.2} ${y - 1.2} L${x + 5} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 5} L${x - 1.2} ${y + 1.2} L${x - 5} ${y} L${x - 1.2} ${y - 1.2}Z`} fill="#fff">
            <animate attributeName="opacity" values="0;1;0" dur="1.8s" begin={`${-i * 0.6}s`} repeatCount="indefinite" />
          </path>
        ))}
      </>
    ),
  };
}

function asas(): Camadas {
  const pena = "M0 0 C-8 -6 -30 -8 -46 -2 C-30 4 -8 4 0 0Z";
  const asa = (
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-6 -52 -10;12 -52 -10;-6 -52 -10" dur="2.4s" repeatCount="indefinite" />
      <g transform="translate(-52 -10)">
        {Array.from({ length: 8 }, (_, k) => (
          <path key={k} d={pena} transform={`rotate(${-38 + k * 11}) scale(${n2(1.75 - k * 0.12)} ${n2(1.5 - k * 0.08)})`} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.7" />
        ))}
        {Array.from({ length: 6 }, (_, k) => (
          <path key={`c${k}`} d={pena} transform={`rotate(${-30 + k * 11}) scale(${n2(1 - k * 0.07)} ${n2(1.1 - k * 0.06)})`} fill="#fff" stroke="#e2e8f0" strokeWidth="0.6" />
        ))}
      </g>
    </g>
  );
  return {
    tras: (
      <>
        {asa}
        <g transform="scale(-1 1)">{asa}</g>
      </>
    ),
    frente: (
      <>
        <Anel cor="#f8fafc" largura={3} opacidade={0.9} />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="2.4s" repeatCount="indefinite" />
          <ellipse cy="-86" rx="30" ry="7" fill="none" stroke="#fde047" strokeWidth="9" opacity="0.3" />
          <ellipse cy="-86" rx="30" ry="7" fill="none" stroke="#fde047" strokeWidth="3.5" />
        </g>
      </>
    ),
  };
}

const FORMAS: Record<string, () => Camadas> = {
  flor,
  girassol,
  coracao,
  estrela,
  engrenagem,
  espinhos,
  sol,
  cristal,
  arvore,
  hexagono,
  chamas,
  louros,
  coroa,
  asas,
  ...FORMAS_EXTRAS,
};

function Camada({ children, frente }: { children: ReactNode; frente?: boolean }) {
  return (
    <svg
      className={`pointer-events-none absolute overflow-visible ${frente ? "z-[1]" : ""}`}
      style={{ left: "-25%", top: "-25%", width: "150%", height: "150%" }}
      viewBox="-100 -100 200 200"
      aria-hidden
    >
      {children}
    </svg>
  );
}

/** Avatar redondo com a moldura (anel por CSS ou forma desenhada em SVG). */
export function MolduraAvatar({
  cssClass,
  size,
  className = "",
  innerClassName = "",
  children,
  extra,
}: {
  cssClass?: string | null;
  size: number;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
  /** Algo a mais por cima (ex.: selo de professor). */
  extra?: ReactNode;
}) {
  const forma = formaDaMoldura(cssClass);
  const camadas = forma ? FORMAS[forma]?.() : null;
  const anel = forma ? "" : cssClass?.trim() || "";
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      {camadas?.tras && <Camada>{camadas.tras}</Camada>}
      <div className={`relative h-full w-full overflow-hidden rounded-full ${anel} ${innerClassName}`}>{children}</div>
      {camadas?.frente && <Camada frente>{camadas.frente}</Camada>}
      {extra}
    </div>
  );
}

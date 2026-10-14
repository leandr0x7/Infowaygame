import type { ReactNode } from "react";

/**
 * Mais 20 molduras com forma. Mesmo contrato de MolduraForma: viewBox -100..100,
 * avatar com raio ~67, camada "tras" (atrás do avatar) e "frente" (por cima).
 */

export type Camadas = { tras?: ReactNode; frente?: ReactNode };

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
const INF = "indefinite";

const Anel = ({ cor, largura = 4, opacidade = 1 }: { cor: string; largura?: number; opacidade?: number }) => (
  <circle r="67" fill="none" stroke={cor} strokeWidth={largura} opacity={opacidade} />
);
const BRILHO = "M0 -5 L1.2 -1.2 L5 0 L1.2 1.2 L0 5 L-1.2 1.2 L-5 0 L-1.2 -1.2Z";
const Gira = ({ dur, inverso, children }: { dur: number; inverso?: boolean; children: ReactNode }) => (
  <g>
    <animateTransform attributeName="transform" type="rotate" from="0" to={inverso ? "-360" : "360"} dur={`${dur}s`} repeatCount={INF} />
    {children}
  </g>
);

function lua(): Camadas {
  return {
    tras: (
      <>
        <path d="M-30 -92 A96 96 0 1 0 92 30 A78 78 0 1 1 -30 -92Z" fill="#fde68a" stroke="#f59e0b" strokeWidth="2" />
        {[
          [70, -70],
          [86, -40],
          [50, -88],
        ].map(([x, y], i) => (
          <path key={i} d={BRILHO} transform={`translate(${x} ${y})`} fill="#fff">
            <animate attributeName="opacity" values="0.1;1;0.1" dur={`${1.6 + i * 0.5}s`} repeatCount={INF} />
          </path>
        ))}
      </>
    ),
    frente: <Anel cor="#fcd34d" largura={3} />,
  };
}

function bolhas(): Camadas {
  return {
    tras: (
      <>
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = P(82, i * 30);
          const r = n2(7 + pr(i) * 8);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <animateTransform attributeName="transform" type="translate" values={`${x} ${y};${x} ${n2(y - 6)};${x} ${y}`} dur={`${n2(2 + pr(i + 1) * 2)}s`} repeatCount={INF} />
              <circle r={r} fill="#a5f3fc" opacity="0.3" stroke="#e0f2fe" strokeWidth="1.5" />
              <circle cx={n2(-r * 0.35)} cy={n2(-r * 0.35)} r={n2(r * 0.25)} fill="#fff" opacity="0.85" />
            </g>
          );
        })}
      </>
    ),
    frente: <Anel cor="#67e8f9" largura={3} />,
  };
}

function Floco({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`} stroke="#f0f9ff" strokeWidth="1.8" strokeLinecap="round">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1="0" y1="-10" x2="0" y2="10" />
          <path d="M-3 -7 L0 -4 L3 -7 M-3 7 L0 4 L3 7" fill="none" />
        </g>
      ))}
    </g>
  );
}

function neve(): Camadas {
  return {
    tras: (
      <Gira dur={30}>
        <circle r="82" fill="#e0f2fe" opacity="0.15" />
        {Array.from({ length: 10 }, (_, i) => {
          const [x, y] = P(i % 2 ? 80 : 88, i * 36);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <Floco s={i % 2 ? 0.9 : 1.3} />
            </g>
          );
        })}
      </Gira>
    ),
    frente: (
      <>
        <Anel cor="#bae6fd" />
        <circle r="64" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="1 6" />
      </>
    ),
  };
}

function trevo(): Camadas {
  const folha = "M0 0 C-10 -4 -14 -16 -6 -20 C-2 -22 0 -18 0 -14 C0 -18 2 -22 6 -20 C14 -16 10 -4 0 0Z";
  const Trevo = ({ s = 1 }: { s?: number }) => (
    <g transform={`scale(${s})`}>
      {[0, 90, 180, 270].map((a) => (
        <path key={a} d={folha} transform={`rotate(${a})`} fill="#22c55e" stroke="#14532d" strokeWidth="1" />
      ))}
      <circle r="2.4" fill="#86efac" />
    </g>
  );
  return {
    tras: (
      <>
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = P(82, i * 45 + 22.5);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i * 45})`}>
              <Trevo s={0.85} />
            </g>
          );
        })}
      </>
    ),
    frente: (
      <>
        <Anel cor="#16a34a" largura={5} />
        <circle r="67" fill="none" stroke="#facc15" strokeWidth="1.4" strokeDasharray="3 7" />
      </>
    ),
  };
}

function relampago(): Camadas {
  const raio = "M2 -64 L-6 -78 L1 -78 L-5 -96 L8 -74 L1 -74 L6 -64Z";
  return {
    tras: (
      <>
        <circle r="84" fill="#facc15" opacity="0.12">
          <animate attributeName="opacity" values="0.05;0.3;0.05;0.05" dur="2s" repeatCount={INF} />
        </circle>
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={raio} transform={`rotate(${i * 45})`} fill="#fde047" stroke="#ca8a04" strokeWidth="1">
            <animate attributeName="opacity" values="1;0.15;1;1;0.4;1" keyTimes="0;0.1;0.2;0.6;0.7;1" dur={`${1.2 + (i % 3) * 0.4}s`} begin={`${-i * 0.2}s`} repeatCount={INF} />
          </path>
        ))}
      </>
    ),
    frente: (
      <>
        <Anel cor="#facc15" largura={4} />
        <Anel cor="#fef9c3" largura={1.2} />
      </>
    ),
  };
}

function orbita(): Camadas {
  const planetas = [
    { r: 78, cor: "#f97316", tam: 7, dur: 8, anel: false },
    { r: 90, cor: "#38bdf8", tam: 5.5, dur: 12, anel: false },
    { r: 84, cor: "#eab308", tam: 8, dur: 18, anel: true },
  ];
  return {
    tras: (
      <>
        {planetas.map((p) => (
          <circle key={p.r} r={p.r} fill="none" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="2 4" opacity="0.6" />
        ))}
      </>
    ),
    frente: (
      <>
        <Anel cor="#6366f1" largura={3} />
        {planetas.map((p, i) => (
          <Gira key={i} dur={p.dur} inverso={i === 1}>
            <g transform={`translate(0 ${-p.r})`}>
              {p.anel && <ellipse rx={p.tam * 1.9} ry={p.tam * 0.55} fill="none" stroke="#fde68a" strokeWidth="1.6" />}
              <circle r={p.tam} fill={p.cor} stroke="#fff" strokeWidth="0.8" />
            </g>
          </Gira>
        ))}
      </>
    ),
  };
}

function escamas(): Camadas {
  return {
    tras: (
      <>
        {[90, 80].map((r, k) =>
          Array.from({ length: 22 }, (_, i) => {
            const a = i * (360 / 22) + k * 8;
            return (
              <path
                key={`${k}${i}`}
                d="M-9 0 C-9 -10 9 -10 9 0 C4 4 -4 4 -9 0Z"
                transform={`rotate(${n2(a)}) translate(0 ${-r + 6})`}
                fill={k ? "#16a34a" : "#15803d"}
                stroke="#052e16"
                strokeWidth="1"
              />
            );
          })
        )}
        {/* chifres */}
        {[-1, 1].map((s) => (
          <path key={s} d={`M${s * 30} -78 C${s * 40} -96 ${s * 58} -104 ${s * 70} -100 C${s * 56} -92 ${s * 46} -82 ${s * 44} -70Z`} fill="#fef3c7" stroke="#78350f" strokeWidth="1.5" />
        ))}
      </>
    ),
    frente: (
      <>
        <Anel cor="#166534" largura={5} />
        <circle r="67" fill="none" stroke="#facc15" strokeWidth="1" />
      </>
    ),
  };
}

function cometa(): Camadas {
  return {
    tras: <circle r="80" fill="none" stroke="#1e293b" strokeWidth="14" opacity="0.6" />,
    frente: (
      <>
        <Anel cor="#38bdf8" largura={3} />
        <Gira dur={3.5}>
          <circle r="80" fill="none" stroke="url(#mf-cometa-g)" strokeWidth="5" strokeDasharray="120 400" strokeLinecap="round" transform="rotate(-90)" />
          <circle cx="0" cy="-80" r="6" fill="#fff" />
          <circle cx="0" cy="-80" r="11" fill="#7dd3fc" opacity="0.4" />
        </Gira>
        <defs>
          <linearGradient id="mf-cometa-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="1" stopColor="#e0f2fe" />
          </linearGradient>
        </defs>
      </>
    ),
  };
}

function notas(): Camadas {
  const Nota = ({ dupla }: { dupla?: boolean }) => (
    <g fill="#c084fc" stroke="#6b21a8" strokeWidth="0.8">
      <ellipse cx="-4" cy="6" rx="5" ry="3.6" transform="rotate(-20 -4 6)" />
      <rect x="0" y="-12" width="1.8" height="18" />
      {dupla ? (
        <>
          <ellipse cx="10" cy="3" rx="5" ry="3.6" transform="rotate(-20 10 3)" />
          <rect x="14" y="-15" width="1.8" height="18" />
          <rect x="0" y="-15" width="15.8" height="3.4" />
        </>
      ) : (
        <path d="M1.8 -12 C8 -10 10 -4 6 0" fill="none" strokeWidth="2" />
      )}
    </g>
  );
  return {
    tras: (
      <>
        {Array.from({ length: 8 }, (_, i) => {
          const [x, y] = P(84, i * 45 + 10);
          return (
            <g key={i}>
              <animateTransform attributeName="transform" type="translate" values={`${x} ${y};${x} ${n2(y - 8)};${x} ${y}`} dur={`${n2(1.6 + pr(i) * 1.4)}s`} repeatCount={INF} />
              <Nota dupla={i % 2 === 0} />
            </g>
          );
        })}
      </>
    ),
    frente: (
      <>
        <Anel cor="#a855f7" largura={4} />
        {[-6, 0, 6].map((d) => (
          <circle key={d} r={67 + d / 3} fill="none" stroke="#e9d5ff" strokeWidth="0.5" opacity="0.6" />
        ))}
      </>
    ),
  };
}

function pixel(): Camadas {
  const blocos: ReactNode[] = [];
  const cores = ["#22c55e", "#3b82f6", "#ef4444", "#facc15"];
  for (let gx = -96; gx < 96; gx += 12) {
    for (let gy = -96; gy < 96; gy += 12) {
      const d = Math.hypot(gx + 6, gy + 6);
      if (d > 68 && d < 92) blocos.push(<rect key={`${gx}${gy}`} x={gx} y={gy} width="11" height="11" fill={cores[Math.abs(gx * 7 + gy * 3) % 4]} stroke="#0f172a" strokeWidth="1" />);
    }
  }
  return {
    tras: <>{blocos}</>,
    frente: <Anel cor="#0f172a" largura={4} />,
  };
}

function escudo(): Camadas {
  return {
    tras: (
      <>
        <defs>
          <linearGradient id="mf-escudo-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e2e8f0" />
            <stop offset="0.5" stopColor="#94a3b8" />
            <stop offset="1" stopColor="#475569" />
          </linearGradient>
        </defs>
        <path d="M0 -98 C30 -88 64 -86 92 -80 C92 -10 70 60 0 100 C-70 60 -92 -10 -92 -80 C-64 -86 -30 -88 0 -98Z" fill="url(#mf-escudo-g)" stroke="#1e293b" strokeWidth="3" />
        <path d="M0 -88 C26 -80 56 -78 82 -73 C82 -12 62 52 0 88" fill="none" stroke="#b91c1c" strokeWidth="6" />
        {[
          [0, -90],
          [-78, -72],
          [78, -72],
          [-62, 46],
          [62, 46],
          [0, 90],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="3.4" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
        ))}
      </>
    ),
    frente: <Anel cor="#334155" largura={5} />,
  };
}

function ondas(): Camadas {
  const onda = (r: number, cor: string) => {
    const pts = Array.from({ length: 73 }, (_, i) => {
      const a = i * 5;
      const [x, y] = P(r + Math.sin((a * Math.PI) / 30) * 5, a);
      return `${i ? "L" : "M"}${x} ${y}`;
    }).join(" ");
    return <path d={`${pts}Z`} fill="none" stroke={cor} strokeWidth="5" strokeLinejoin="round" />;
  };
  return {
    tras: (
      <>
        <circle r="88" fill="#0c4a6e" opacity="0.5" />
        <Gira dur={10}>{onda(86, "#0ea5e9")}</Gira>
        <Gira dur={14} inverso>
          {onda(76, "#38bdf8")}
        </Gira>
      </>
    ),
    frente: <Anel cor="#e0f2fe" largura={3} />,
  };
}

function abobora(): Camadas {
  return {
    tras: (
      <>
        {[-56, -30, 0, 30, 56].map((x, i) => (
          <ellipse key={x} cx={x} cy="8" rx={i === 2 ? 46 : 40} ry="88" fill={i % 2 ? "#ea580c" : "#f97316"} stroke="#9a3412" strokeWidth="2" />
        ))}
        <path d="M-4 -78 C-6 -92 0 -100 10 -102 L12 -96 C6 -94 4 -88 6 -78Z" fill="#65a30d" stroke="#365314" strokeWidth="1.5" />
        <path d="M8 -90 C24 -100 36 -92 40 -84 C30 -90 20 -88 12 -84Z" fill="#84cc16" />
        <path d="M-60 72 L-46 80 L-34 70 L-22 82 L-8 72 L6 82 L20 70 L32 82 L46 72 L60 80" stroke="#7c2d12" strokeWidth="3" fill="none" />
      </>
    ),
    frente: <Anel cor="#c2410c" largura={4} />,
  };
}

function portal(): Camadas {
  return {
    tras: (
      <>
        <defs>
          <radialGradient id="mf-portal-g">
            <stop offset="0.6" stopColor="#7c3aed" />
            <stop offset="0.85" stopColor="#c026d3" />
            <stop offset="1" stopColor="#c026d3" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="98" fill="url(#mf-portal-g)" />
        <Gira dur={6}>
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d="M0 -70 C30 -80 60 -60 72 -30" fill="none" stroke="#f0abfc" strokeWidth="4" strokeLinecap="round" opacity="0.8" transform={`rotate(${i * 60})`} />
          ))}
        </Gira>
        <Gira dur={9} inverso>
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d="M0 -86 C26 -94 50 -80 64 -60" fill="none" stroke="#a5b4fc" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" transform={`rotate(${i * 60 + 30})`} />
          ))}
        </Gira>
      </>
    ),
    frente: (
      <>
        <Anel cor="#e879f9" largura={4} />
        <circle r="67" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.6">
          <animate attributeName="opacity" values="0.2;0.9;0.2" dur="1.6s" repeatCount={INF} />
        </circle>
      </>
    ),
  };
}

function joias(): Camadas {
  const cores = ["#ef4444", "#3b82f6", "#22c55e", "#a855f7", "#f59e0b", "#06b6d4"];
  return {
    tras: <circle r="80" fill="none" stroke="#b45309" strokeWidth="12" />,
    frente: (
      <>
        <Anel cor="#fbbf24" largura={6} />
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = P(76, i * 30);
          const cor = cores[i % cores.length];
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i * 30})`}>
              <path d="M0 -9 L7 -2 L0 9 L-7 -2Z" fill={cor} stroke="#fef3c7" strokeWidth="1.2" />
              <path d="M0 -9 L3 -2 L0 9 L-3 -2Z" fill="#fff" opacity="0.35" />
              <path d={BRILHO} fill="#fff" transform="translate(4 -6) scale(0.7)">
                <animate attributeName="opacity" values="0;1;0" dur={`${n2(1.2 + pr(i) * 1.4)}s`} begin={`${n2(-pr(i + 3) * 2)}s`} repeatCount={INF} />
              </path>
            </g>
          );
        })}
      </>
    ),
  };
}

function sakura(): Camadas {
  const petala = "M0 0 C-5 -4 -5 -11 0 -14 C5 -11 5 -4 0 0Z";
  return {
    tras: (
      <>
        <path d="M-96 40 C-70 10 -60 -30 -30 -60 C-10 -80 20 -90 50 -86" stroke="#57534e" strokeWidth="5" fill="none" strokeLinecap="round" />
        {Array.from({ length: 16 }, (_, i) => {
          const [x, y] = P(84, 200 + i * 9);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <path key={a} d={petala} transform={`rotate(${a}) scale(0.55)`} fill={i % 2 ? "#fbcfe8" : "#f9a8d4"} />
              ))}
            </g>
          );
        })}
      </>
    ),
    frente: (
      <>
        <Anel cor="#f9a8d4" largura={3} />
        {Array.from({ length: 6 }, (_, i) => {
          const x = n2(-70 + i * 28);
          return (
            <path key={i} d={petala} fill="#fbcfe8" opacity="0.9">
              <animateTransform attributeName="transform" type="translate" values={`${x} -90;${n2(x + 14)} 96`} dur={`${n2(4 + pr(i) * 3)}s`} begin={`${n2(-pr(i + 2) * 4)}s`} repeatCount={INF} />
              <animate attributeName="opacity" values="0;1;1;0" dur={`${n2(4 + pr(i) * 3)}s`} begin={`${n2(-pr(i + 2) * 4)}s`} repeatCount={INF} />
            </path>
          );
        })}
      </>
    ),
  };
}

function teia(): Camadas {
  const raios = Array.from({ length: 12 }, (_, i) => i * 30);
  return {
    tras: (
      <g stroke="#22d3ee" fill="none" strokeWidth="1.6" opacity="0.9">
        {raios.map((a) => {
          const [x, y] = P(98, a);
          return <line key={a} x1="0" y1="0" x2={x} y2={y} />;
        })}
        {[76, 88, 98].map((r) => (
          <path key={r} d={raios.map((a, i) => { const [x, y] = P(r, a); return `${i ? "L" : "M"}${x} ${y}`; }).join(" ") + "Z"} />
        ))}
        <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount={INF} />
      </g>
    ),
    frente: (
      <>
        <Anel cor="#0891b2" largura={4} />
        <line x1="54" y1="-98" x2="54" y2="-72" stroke="#e0f2fe" strokeWidth="1" />
        <g transform="translate(54 -66)">
          <animateTransform attributeName="transform" type="translate" values="54 -66;54 -60;54 -66" dur="2.4s" repeatCount={INF} />
          <ellipse rx="5" ry="6" fill="#0f172a" stroke="#22d3ee" strokeWidth="1" />
          {[-1, 1].flatMap((s) => [0, 1, 2].map((k) => <path key={`${s}${k}`} d={`M${s * 4} ${-2 + k * 3} q${s * 7} -3 ${s * 9} 4`} stroke="#0f172a" strokeWidth="1.4" fill="none" />))}
        </g>
      </>
    ),
  };
}

function galaxia(): Camadas {
  return {
    tras: (
      <>
        <circle r="96" fill="#1e1b4b" opacity="0.85" />
        <Gira dur={24}>
          {Array.from({ length: 3 }, (_, k) =>
            Array.from({ length: 22 }, (_, i) => {
              const a = k * 120 + i * 9;
              const [x, y] = P(70 + i * 1.2, a);
              return <circle key={`${k}${i}`} cx={x} cy={y} r={n2(0.8 + pr(i + k * 30) * 1.8)} fill={i % 4 ? "#e0e7ff" : "#f0abfc"} opacity={n2(0.4 + pr(i + k) * 0.6)} />;
            })
          )}
          {Array.from({ length: 3 }, (_, k) => (
            <path key={k} d="M0 -70 C40 -74 74 -50 92 -14" fill="none" stroke="#a78bfa" strokeWidth="6" opacity="0.35" strokeLinecap="round" transform={`rotate(${k * 120})`} />
          ))}
        </Gira>
      </>
    ),
    frente: (
      <>
        <Anel cor="#818cf8" largura={3} />
        {[
          [-80, -50],
          [70, 60],
          [40, -86],
        ].map(([x, y], i) => (
          <path key={i} d={BRILHO} fill="#fff" transform={`translate(${x} ${y})`}>
            <animate attributeName="opacity" values="0;1;0" dur={`${1.4 + i * 0.6}s`} repeatCount={INF} />
          </path>
        ))}
      </>
    ),
  };
}

function fenix(): Camadas {
  const pena = "M0 0 C-10 -6 -34 -10 -50 -4 C-34 4 -10 4 0 0Z";
  const asa = (
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-8 -50 0;14 -50 0;-8 -50 0" dur="1.8s" repeatCount={INF} />
      <g transform="translate(-50 0)">
        {Array.from({ length: 7 }, (_, k) => (
          <path key={k} d={pena} transform={`rotate(${-34 + k * 12}) scale(${n2(1.7 - k * 0.12)} 1.4)`} fill={["#fde047", "#facc15", "#fb923c", "#f97316", "#ea580c", "#dc2626", "#b91c1c"][k]} stroke="#7f1d1d" strokeWidth="0.5" />
        ))}
      </g>
    </g>
  );
  return {
    tras: (
      <>
        <circle r="84" fill="#f97316" opacity="0.2">
          <animate attributeName="opacity" values="0.1;0.35;0.1" dur="1.8s" repeatCount={INF} />
        </circle>
        {asa}
        <g transform="scale(-1 1)">{asa}</g>
        {/* cauda de chamas */}
        {[-16, 0, 16].map((x, i) => (
          <path key={x} d={`M${x} 64 C${x - 10} 80 ${x + 6} 88 ${x} 104 C${x + 14} 90 ${x + 10} 76 ${x} 64Z`} fill={i === 1 ? "#facc15" : "#f97316"}>
            <animate attributeName="opacity" values="1;0.5;1" dur={`${0.6 + i * 0.2}s`} repeatCount={INF} />
          </path>
        ))}
      </>
    ),
    frente: (
      <>
        <Anel cor="#f97316" largura={4} />
        <path d="M0 -66 C-6 -78 -2 -88 0 -96 C2 -88 6 -78 0 -66Z" fill="#fde047">
          <animate attributeName="d" values="M0 -66 C-6 -78 -2 -88 0 -96 C2 -88 6 -78 0 -66Z;M0 -66 C-8 -80 -2 -92 0 -102 C2 -92 8 -80 0 -66Z;M0 -66 C-6 -78 -2 -88 0 -96 C2 -88 6 -78 0 -66Z" dur="0.7s" repeatCount={INF} />
        </path>
      </>
    ),
  };
}

function arco_iris(): Camadas {
  const cores = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#8b5cf6"];
  const Nuvem = ({ x, y }: { x: number; y: number }) => (
    <g transform={`translate(${x} ${y})`} fill="#fff" stroke="#e2e8f0" strokeWidth="1">
      <ellipse cx="0" cy="0" rx="22" ry="11" />
      <ellipse cx="-10" cy="-7" rx="11" ry="10" />
      <ellipse cx="8" cy="-9" rx="13" ry="11" />
    </g>
  );
  return {
    tras: (
      <>
        {cores.map((c, i) => (
          <path key={c} d={`M${-96 + i * 5} 20 A${96 - i * 5} ${96 - i * 5} 0 0 1 ${96 - i * 5} 20`} fill="none" stroke={c} strokeWidth="5.5" />
        ))}
      </>
    ),
    frente: (
      <>
        <Anel cor="#fff" largura={3} />
        <Nuvem x={-78} y={30} />
        <Nuvem x={78} y={30} />
      </>
    ),
  };
}

export const FORMAS_EXTRAS: Record<string, () => Camadas> = {
  lua,
  bolhas,
  neve,
  trevo,
  relampago,
  orbita,
  escamas,
  cometa,
  notas,
  pixel,
  escudo,
  ondas,
  abobora,
  portal,
  joias,
  sakura,
  teia,
  galaxia,
  fenix,
  arco_iris,
};

"use client";

type Lugar = 1 | 2 | 3;

const COR: Record<Lugar, { claro: string; meio: string; escuro: string; brilho: string }> = {
  1: { claro: "#fff7c2", meio: "#facc15", escuro: "#a16207", brilho: "rgba(250,204,21,0.8)" },
  2: { claro: "#ffffff", meio: "#cbd5e1", escuro: "#64748b", brilho: "rgba(203,213,225,0.65)" },
  3: { claro: "#fed7aa", meio: "#f97316", escuro: "#9a3412", brilho: "rgba(249,115,22,0.65)" },
};

/** Altura do topo de cada degrau (1º mais alto, 3º mais baixo). */
const TOPO: Record<Lugar, number> = { 1: 19, 2: 27, 3: 33 };
const CHAO = 46;
const LARGO = 20; // degrau aceso (mais largo, para ler o número em tamanho pequeno)
const ESTREITO = 12;

/** Degraus da esquerda para a direita (2º, 1º, 3º), com o aceso mais largo. */
function degraus(lugar: Lugar) {
  let x = 2;
  return ([2, 1, 3] as Lugar[]).map((l) => {
    const largura = l === lugar ? LARGO : ESTREITO;
    const d = { l, x, largura, topo: TOPO[l] };
    x += largura + 1;
    return d;
  });
}

/** Coroa (1º) ou estrela (2º e 3º) flutuando em cima do degrau aceso. */
function Simbolo({ lugar, cx, y, grad }: { lugar: Lugar; cx: number; y: number; grad: string }) {
  if (lugar === 1) {
    return (
      <path
        d={`M${cx - 7} ${y} L${cx - 8} ${y - 8} L${cx - 3.5} ${y - 4.5} L${cx} ${y - 10} L${cx + 3.5} ${y - 4.5} L${cx + 8} ${y - 8} L${cx + 7} ${y}Z`}
        fill={grad}
        stroke="#713f12"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
    );
  }
  const r1 = 6;
  const r2 = 2.6;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i * 36 * Math.PI) / 180;
    const r = i % 2 ? r2 : r1;
    return `${Math.round((cx + r * Math.sin(a)) * 100) / 100},${Math.round((y - 5 - r * Math.cos(a)) * 100) / 100}`;
  }).join(" ");
  return <polygon points={pts} fill={grad} stroke="#00000055" strokeWidth="0.6" strokeLinejoin="round" />;
}

/** Ícone de 1º, 2º e 3º lugar: um mini pódio em que o degrau da posição acende, com coroa ou estrela em cima. */
export function PodioIcone({ lugar, size = 44 }: { lugar: Lugar; size?: number }) {
  const c = COR[lugar];
  const id = `podio-${lugar}`;
  const lista = degraus(lugar);
  const meu = lista.find((d) => d.l === lugar)!;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      style={{ filter: `drop-shadow(0 2px 2px rgba(0,0,0,0.5))` }}
      role="img"
      aria-label={`${lugar}º lugar`}
    >
      <defs>
        <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.claro} />
          <stop offset="0.45" stopColor={c.meio} />
          <stop offset="1" stopColor={c.escuro} />
        </linearGradient>
        <radialGradient id={`${id}-luz`}>
          <stop offset="0" stopColor={c.brilho} />
          <stop offset="1" stopColor={c.brilho} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* luz atrás do degrau aceso */}
      <circle cx={meu.x + meu.largura / 2} cy={meu.topo - 4} r="16" fill={`url(#${id}-luz)`} opacity="0.7" />

      {/* degraus apagados e o aceso */}
      {lista.map((d) => {
        const l = d.l;
        const aceso = l === lugar;
        return (
          <g key={l}>
            <rect
              x={d.x}
              y={d.topo}
              width={d.largura}
              height={CHAO - d.topo}
              rx="2"
              fill={aceso ? `url(#${id}-metal)` : "#334155"}
              stroke={aceso ? c.escuro : "#1e293b"}
              strokeWidth="0.8"
              opacity={aceso ? 1 : 0.55}
            />
            {aceso && <rect x={d.x + 1.5} y={d.topo + 1.5} width={d.largura - 3} height="2.2" rx="1" fill="#fff" opacity="0.55" />}
            <text
              x={d.x + d.largura / 2}
              y={d.topo + (aceso ? 14 : 10)}
              textAnchor="middle"
              fontSize={aceso ? 14 : 7}
              className="font-game"
              fill={aceso ? "#fff" : "#64748b"}
              stroke={aceso ? c.escuro : "none"}
              strokeWidth="0.9"
              paintOrder="stroke"
            >
              {l}
            </text>
          </g>
        );
      })}

      {/* símbolo flutuando */}
      <g className="podio-flutua">
        <Simbolo lugar={lugar} cx={meu.x + meu.largura / 2} y={meu.topo - 2.5} grad={`url(#${id}-metal)`} />
      </g>
    </svg>
  );
}

"use client";

import { useReducedMotion } from "framer-motion";

/**
 * Chama da ofensiva: 3 camadas que tremulam (ponta balança, língua lateral vai e volta)
 * com um núcleo claro na base. Morph via SMIL — sem JS por quadro.
 */

// Todas as formas têm a mesma sequência de comandos (requisito do morph).
const FORMAS = [
  "M58 4C64 24 88 42 88 72C88 95 71 112 50 112C29 112 12 95 12 72C12 56 20 44 28 32C30 42 36 48 42 50C42 32 48 16 58 4Z",
  "M44 6C58 22 88 40 88 72C88 95 71 112 50 112C29 112 12 95 12 72C12 58 16 50 22 44C26 50 30 54 34 56C32 36 36 20 44 6Z",
  "M52 2C60 22 88 42 88 72C88 95 71 112 50 112C29 112 12 95 12 72C12 54 18 40 24 28C28 40 34 46 40 48C40 30 44 14 52 2Z",
];
const VALORES = [...FORMAS, FORMAS[0]].join(";");
const SPLINE = "0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1";
const NUCLEO =
  "M50 72C56 81 63 87 63 95C63 102 57 107 50 107C43 107 37 102 37 95C37 87 44 81 50 72Z";

const TONS = {
  laranja: { cores: ["#ef3b2d", "#fb8a2e", "#fdc58f", "#fff7ed"], brilho: "rgba(251,120,50,0.7)" },
  azul: { cores: ["#0284c7", "#38bdf8", "#bae6fd", "#f0f9ff"], brilho: "rgba(56,189,248,0.7)" },
  apagada: { cores: ["#475569", "#64748b", "#94a3b8", "#cbd5e1"], brilho: "" },
} as const;

// [escala, espelhar, duração s, atraso s] por camada
const CAMADAS = [
  [1, false, 1.6, 0],
  [0.7, true, 1.25, -0.5],
  [0.44, false, 1.05, -0.3],
] as const;

export function ChamaOfensiva({
  tom = "laranja",
  size = 24,
  className = "",
}: {
  tom?: keyof typeof TONS;
  /** Altura em px. */
  size?: number;
  className?: string;
}) {
  const reduzir = useReducedMotion();
  const { cores, brilho } = TONS[tom];
  const animar = tom !== "apagada" && !reduzir;

  return (
    <svg
      viewBox="0 0 100 116"
      width={Math.round((size * 100) / 116)}
      height={size}
      className={className}
      style={{
        overflow: "visible",
        filter: brilho ? `drop-shadow(0 0 ${Math.max(2, size / 8)}px ${brilho})` : undefined,
        opacity: tom === "apagada" ? 0.55 : 1,
      }}
      aria-hidden
    >
      {CAMADAS.map(([escala, espelhar, dur, atraso], i) => (
        <path
          key={i}
          d={FORMAS[0]}
          fill={cores[i]}
          transform={`translate(50 112) scale(${espelhar ? -escala : escala} ${escala}) translate(-50 -112)`}
        >
          {animar && (
            <animate
              attributeName="d"
              values={VALORES}
              keyTimes="0;0.33;0.66;1"
              calcMode="spline"
              keySplines={SPLINE}
              dur={`${dur}s`}
              begin={`${atraso}s`}
              repeatCount="indefinite"
            />
          )}
        </path>
      ))}
      {/* escala animada em torno da base (origem do <g> = base da chama) */}
      <g transform="translate(50 112) scale(0.62)">
        <path d={NUCLEO} fill={cores[3]} transform="translate(-50 -112)" />
        {animar && (
          <animateTransform
            attributeName="transform"
            type="scale"
            additive="sum"
            values="1 1;0.96 1.06;1 1"
            dur="1.05s"
            repeatCount="indefinite"
          />
        )}
      </g>
    </svg>
  );
}

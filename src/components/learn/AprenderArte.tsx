"use client";

import { TrilhaIcone } from "@/components/learn/TrilhaVisual";

/** Fundo sóbrio: painel escuro, grade fina e um brilho discreto da cor do modo. */
function Painel({ cor }: { cor: string }) {
  return (
    <>
      <div className="absolute inset-0 bg-[var(--fundo-card)]" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div className="absolute inset-0" style={{ background: `radial-gradient(70% 90% at 85% 50%, ${cor}33, transparent 70%)` }} />
    </>
  );
}

/** Trilhas: mapa de progresso (módulos concluídos com check, o atual em destaque, próximos bloqueados). */
export function ArteTrilhas() {
  const nos: [number, number, "feita" | "atual" | "fechada"][] = [
    [232, 132, "feita"],
    [276, 108, "feita"],
    [242, 80, "feita"],
    [288, 54, "atual"],
    [252, 26, "fechada"],
  ];
  const linha = (n: typeof nos) => n.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <Painel cor="#84cc16" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice">
        <polyline points={linha(nos)} fill="none" stroke="#334155" strokeWidth="3" strokeDasharray="2 6" strokeLinecap="round" />
        <polyline points={linha(nos.slice(0, 4))} fill="none" stroke="#84cc16" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {nos.map(([x, y, st], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {st === "atual" && (
              <rect x="-17" y="-17" width="34" height="34" rx="10" fill="none" stroke="#bef264" strokeWidth="1.5">
                <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2.2s" repeatCount="indefinite" />
              </rect>
            )}
            <rect
              x="-12" y="-12" width="24" height="24" rx="7"
              fill={st === "feita" ? "#365314" : st === "atual" ? "#65a30d" : "#1e293b"}
              stroke={st === "fechada" ? "#334155" : "#a3e635"}
              strokeWidth="1.5"
            />
            {st === "feita" && <path d="M-5 0 L-1.5 3.5 L5.5 -4" fill="none" stroke="#d9f99d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
            {st === "atual" && <path d="M-3 -5 L5 0 L-3 5Z" fill="#fff" />}
            {st === "fechada" && <rect x="-4" y="-2" width="8" height="7" rx="1.5" fill="#64748b" />}
          </g>
        ))}
      </svg>
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-1.5 opacity-90">
        {(["word", "excel", "seguranca_informacao"] as const).map((s) => (
          <span key={s} className="rounded-lg bg-white/5 p-1 ring-1 ring-white/10">
            <TrilhaIcone slug={s} size={20} />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Computador Online: monitor com janelas e o cursor passeando. */
export function ArteComputador() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <Painel cor="#38bdf8" />
      <svg className="absolute right-[4%] top-[10%] h-[80%]" viewBox="0 0 140 110">
        <rect x="6" y="6" width="128" height="78" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="2" />
        <rect x="12" y="12" width="116" height="66" rx="4" fill="#111c33" />
        <rect x="18" y="18" width="56" height="36" rx="3" fill="#e2e8f0" />
        <rect x="18" y="18" width="56" height="7" rx="3" fill="#2563eb" />
        {[30, 36, 42, 48].map((y) => (
          <rect key={y} x="23" y={y} width={y === 48 ? 26 : 44} height="2.5" rx="1" fill="#94a3b8" />
        ))}
        <rect x="70" y="36" width="52" height="36" rx="3" fill="#ecfdf5" />
        <rect x="70" y="36" width="52" height="7" rx="3" fill="#16a34a" />
        {[47, 54, 61].map((y) => (
          <line key={y} x1="74" y1={y} x2="118" y2={y} stroke="#86efac" strokeWidth="1.5" />
        ))}
        <rect x="58" y="84" width="24" height="12" fill="#475569" />
        <rect x="40" y="96" width="60" height="6" rx="3" fill="#475569" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="40 30;92 50;64 62;40 30" dur="6s" repeatCount="indefinite" />
          <path d="M0 0 L0 14 L4 10 L7 16 L9.5 15 L6.5 9 L12 9Z" fill="#fff" stroke="#0f172a" strokeWidth="1" />
        </g>
      </svg>
    </div>
  );
}

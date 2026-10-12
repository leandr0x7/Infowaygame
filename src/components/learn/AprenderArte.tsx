"use client";

import { Brilhos, ChaoHex, Raios } from "@/components/arena/ArenaArte";
import { TrilhaIcone } from "@/components/learn/TrilhaVisual";

const INF = "indefinite";

/** Trilhas: caminho em zigue-zague de lições (estrelas nas feitas, a atual pulsando) e ícones das trilhas flutuando. */
export function ArteTrilhas() {
  const nos: [number, number, "feita" | "atual" | "fechada"][] = [
    [250, 130, "feita"],
    [292, 100, "feita"],
    [262, 68, "feita"],
    [304, 38, "atual"],
    [340, 10, "fechada"],
  ];
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(120%_140%_at_78%_40%,#3f8f0f_0%,#14370a_45%,#07130a_100%)]" />
      <Raios cor="rgba(163,230,53,0.16)" x="76%" y="50%" tamanho={360} />
      <ChaoHex cor="#84cc16" opacidade={0.35} />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice">
        <polyline points={nos.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#365314" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={nos.slice(0, 4).map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#a3e635" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {nos.map(([x, y, st], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {st === "atual" && (
              <circle r="20" fill="none" stroke="#bef264" strokeWidth="2">
                <animate attributeName="r" values="16;24;16" dur="1.6s" repeatCount={INF} />
                <animate attributeName="opacity" values="1;0;1" dur="1.6s" repeatCount={INF} />
              </circle>
            )}
            <circle r="15" fill={st === "fechada" ? "#334155" : st === "atual" ? "#58cc02" : "#facc15"} stroke="#0b1a03" strokeOpacity="0.35" strokeWidth="3" />
            <circle r="15" cy="-3" fill="#fff" opacity="0.15" />
            {st === "fechada" ? (
              <rect x="-4.5" y="-3" width="9" height="8" rx="1.5" fill="#94a3b8" />
            ) : (
              <path d="M0 -8 L2.4 -2.6 L8 -2.2 L3.7 1.5 L5 7.2 L0 4.2 L-5 7.2 L-3.7 1.5 L-8 -2.2 L-2.4 -2.6Z" fill="#fff" />
            )}
          </g>
        ))}
      </svg>
      <span className="arena-flutua absolute right-[4%] top-[58%]">
        <TrilhaIcone slug="excel" size={34} />
      </span>
      <span className="arena-flutua absolute right-[33%] top-[8%]" style={{ animationDelay: "-1.2s" }}>
        <TrilhaIcone slug="word" size={30} />
      </span>
      <span className="arena-flutua absolute right-[2%] top-[6%]" style={{ animationDelay: "-2s" }}>
        <TrilhaIcone slug="seguranca_informacao" size={28} />
      </span>
      <Brilhos
        cor="#d9f99d"
        pontos={[
          [210, 30, 0.9],
          [370, 80, 0.8],
          [230, 110, 0.6],
        ]}
      />
    </div>
  );
}

/** Computador Online: monitor com janelas e o cursor passeando. */
export function ArteComputador() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(120%_140%_at_78%_40%,#1d4ed8_0%,#172554_45%,#020617_100%)]" />
      <Raios cor="rgba(56,189,248,0.16)" x="76%" y="48%" tamanho={340} />
      <ChaoHex cor="#38bdf8" opacidade={0.35} />
      <svg className="arena-flutua absolute right-[4%] top-[8%] h-[84%]" viewBox="0 0 140 110">
        <rect x="6" y="6" width="128" height="78" rx="8" fill="#0f172a" stroke="#93c5fd" strokeWidth="3" />
        <rect x="12" y="12" width="116" height="66" rx="4" fill="#1e3a8a" />
        <rect x="18" y="18" width="56" height="36" rx="3" fill="#eff6ff" />
        <rect x="18" y="18" width="56" height="7" rx="3" fill="#2563eb" />
        {[30, 36, 42, 48].map((y) => (
          <rect key={y} x="23" y={y} width={y === 48 ? 26 : 44} height="2.5" rx="1" fill="#93c5fd" />
        ))}
        <rect x="70" y="36" width="52" height="36" rx="3" fill="#f0fdf4" />
        <rect x="70" y="36" width="52" height="7" rx="3" fill="#16a34a" />
        {[47, 54, 61].map((y) => (
          <line key={y} x1="74" y1={y} x2="118" y2={y} stroke="#86efac" strokeWidth="1.5" />
        ))}
        <rect x="12" y="70" width="116" height="8" fill="#0b1220" opacity="0.6" />
        <rect x="58" y="84" width="24" height="12" fill="#93c5fd" />
        <rect x="40" y="96" width="60" height="6" rx="3" fill="#93c5fd" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="40 30;92 50;64 62;40 30" dur="5s" repeatCount={INF} />
          <path d="M0 0 L0 14 L4 10 L7 16 L9.5 15 L6.5 9 L12 9Z" fill="#fff" stroke="#0f172a" strokeWidth="1" />
        </g>
      </svg>
      <Brilhos
        cor="#bae6fd"
        pontos={[
          [210, 34, 0.8],
          [380, 120, 0.7],
        ]}
      />
    </div>
  );
}

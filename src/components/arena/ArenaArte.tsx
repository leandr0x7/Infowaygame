"use client";

import type { ReactNode } from "react";

/**
 * Artes desenhadas da Arena (SVG + CSS), no mesmo espírito do card do INFO ICE:
 * cada modo tem a sua cena. Os valores são fixos (sem Math.random) para não dar diferença de hidratação.
 */

const INF = "indefinite";

/** Grade de hexágonos em perspectiva (chão da arena). */
export function ChaoHex({ cor, opacidade = 0.35 }: { cor: string; opacidade?: number }) {
  return (
    <svg className="absolute inset-x-0 bottom-0 h-1/2 w-full" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={`chao-fade-${cor.replace(/[^a-z0-9]/gi, "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={cor} stopOpacity="0" />
          <stop offset="1" stopColor={cor} stopOpacity={opacidade} />
        </linearGradient>
      </defs>
      <g stroke={`url(#chao-fade-${cor.replace(/[^a-z0-9]/gi, "")})`} strokeWidth="1" fill="none">
        {Array.from({ length: 17 }, (_, i) => (
          <line key={`v${i}`} x1={200 + (i - 8) * 6} y1="0" x2={200 + (i - 8) * 60} y2="100" />
        ))}
        {[8, 20, 36, 58, 86].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>
    </svg>
  );
}

/** Raios de luz girando atrás do destaque. */
export function Raios({ cor, x = "70%", y = "45%", tamanho = 340 }: { cor: string; x?: string; y?: string; tamanho?: number }) {
  return (
    <div
      className="arena-raios pointer-events-none absolute"
      aria-hidden
      style={{
        left: x,
        top: y,
        width: tamanho,
        height: tamanho,
        marginLeft: -tamanho / 2,
        marginTop: -tamanho / 2,
        background: `repeating-conic-gradient(from 0deg, ${cor} 0deg 7deg, transparent 7deg 22deg)`,
        maskImage: "radial-gradient(circle, #000 0%, transparent 68%)",
        WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 68%)",
      }}
    />
  );
}

export function Brilhos({ pontos, cor = "#fff" }: { pontos: [number, number, number][]; cor?: string }) {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {pontos.map(([x, y, s], i) => (
        <path
          key={i}
          d={`M${x} ${y - 5 * s} L${x + 1.2 * s} ${y - 1.2 * s} L${x + 5 * s} ${y} L${x + 1.2 * s} ${y + 1.2 * s} L${x} ${y + 5 * s} L${x - 1.2 * s} ${y + 1.2 * s} L${x - 5 * s} ${y} L${x - 1.2 * s} ${y - 1.2 * s}Z`}
          fill={cor}
        >
          <animate attributeName="opacity" values="0;1;0" dur={`${1.6 + (i % 3) * 0.5}s`} begin={`${-i * 0.45}s`} repeatCount={INF} />
        </path>
      ))}
    </svg>
  );
}

/** Troféu dourado desenhado. */
export function Trofeu({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 140" aria-hidden>
      <defs>
        <linearGradient id="trofeu-ouro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff7c2" />
          <stop offset="0.35" stopColor="#fcd34d" />
          <stop offset="0.7" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="trofeu-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4c1d95" />
          <stop offset="1" stopColor="#1e1b4b" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="133" rx="40" ry="5" fill="#000" opacity="0.35" />
      <rect x="28" y="112" width="64" height="20" rx="4" fill="url(#trofeu-base)" stroke="#a78bfa" strokeWidth="1.5" />
      <rect x="40" y="117" width="40" height="9" rx="2" fill="#fcd34d" opacity="0.85" />
      <rect x="44" y="100" width="32" height="13" rx="3" fill="url(#trofeu-ouro)" />
      <path d="M53 86 L67 86 L64 101 L56 101Z" fill="url(#trofeu-ouro)" />
      <path d="M22 20 C4 20 4 52 34 58" stroke="url(#trofeu-ouro)" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M98 20 C116 20 116 52 86 58" stroke="url(#trofeu-ouro)" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M24 12 L96 12 C96 52 84 82 60 88 C36 82 24 52 24 12Z" fill="url(#trofeu-ouro)" stroke="#fde68a" strokeWidth="1.5" />
      <path d="M34 18 C34 46 42 68 54 78" stroke="#fff" strokeOpacity="0.55" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M60 30 L65 41 L77 42 L68 50 L71 62 L60 56 L49 62 L52 50 L43 42 L55 41Z" fill="#fff" opacity="0.9" />
      <rect x="20" y="8" width="80" height="7" rx="3.5" fill="#fde68a" />
    </svg>
  );
}

/** Ranqueada: arena dourada com raios girando e o troféu. `rgb` = cor da patente do jogador. */
export function ArteRanqueada({ rgb }: { rgb: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 140% at 78% 40%, rgba(${rgb},0.55) 0%, rgba(${rgb},0.15) 35%, #0b0a1a 75%)`,
        }}
      />
      <Raios cor={`rgba(${rgb},0.22)`} x="76%" y="48%" tamanho={360} />
      <ChaoHex cor={`rgb(${rgb})`} opacidade={0.45} />
      <div className="arena-flutua absolute bottom-3 right-5 h-[82%]">
        <Trofeu className="h-full w-auto drop-shadow-[0_0_22px_rgba(252,211,77,0.55)]" />
      </div>
      <Brilhos
        pontos={[
          [290, 30, 1.1],
          [372, 48, 0.8],
          [318, 118, 0.7],
          [250, 70, 0.6],
        ]}
      />
    </div>
  );
}

/** Treino: alvo com flechas cravadas, campo verde. */
export function ArteTreino({ direita = false }: { direita?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(130%_120%_at_50%_30%,#3f8f0f_0%,#14370a_45%,#07130a_100%)]" />
      <Raios cor="rgba(163,230,53,0.16)" x="50%" y="42%" tamanho={300} />
      <ChaoHex cor="#84cc16" opacidade={0.4} />
      <svg className={`arena-flutua absolute top-[4%] -translate-x-1/2 ${direita ? "left-[76%] h-[86%]" : "left-1/2 h-[56%]"}`} viewBox="0 0 120 120">
        <ellipse cx="60" cy="114" rx="34" ry="4" fill="#000" opacity="0.35" />
        <rect x="56" y="78" width="8" height="36" rx="2" fill="#78350f" />
        {[
          [48, "#f8fafc"],
          [40, "#dc2626"],
          [31, "#f8fafc"],
          [22, "#dc2626"],
          [12, "#facc15"],
        ].map(([r, cor]) => (
          <circle key={r as number} cx="60" cy="52" r={r as number} fill={cor as string} stroke="#00000033" strokeWidth="1" />
        ))}
        <circle cx="60" cy="52" r="4" fill="#7c2d12" />
        {/* flechas cravadas */}
        {[
          [62, 50, -35],
          [70, 44, -20],
          [52, 60, -50],
        ].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}>
            <line x1="0" y1="0" x2="34" y2="0" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M30 0 L38 -5 L36 0 L38 5Z" fill="#22c55e" />
          </g>
        ))}
      </svg>
      <Brilhos
        cor="#d9f99d"
        pontos={[
          [120, 40, 0.8],
          [290, 34, 1],
          [270, 110, 0.6],
        ]}
      />
    </div>
  );
}

/** Duelo: tela dividida rosa x azul, espadas cruzadas soltando faíscas. */
export function ArteDuelo({ direita = false }: { direita?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(118deg,#86198f_0%,#4c1d95_49.5%,#1e3a8a_50.5%,#0c4a6e_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.35)_0%,transparent_45%)]" />
      <Raios cor="rgba(255,255,255,0.12)" x="50%" y="45%" tamanho={300} />
      <svg className={`absolute top-[3%] -translate-x-1/2 ${direita ? "left-[76%] h-[88%]" : "left-1/2 h-[58%]"}`} viewBox="0 0 120 120">
        <defs>
          <linearGradient id="lamina" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#94a3b8" />
            <stop offset="0.5" stopColor="#f8fafc" />
            <stop offset="1" stopColor="#94a3b8" />
          </linearGradient>
        </defs>
        {[-1, 1].map((lado) => (
          <g key={lado} transform={`translate(60 62) rotate(${lado * 45})`}>
            <path d="M-3 -52 L3 -52 L4 18 L0 26 L-4 18Z" fill="url(#lamina)" stroke="#475569" strokeWidth="0.6" />
            <rect x="-14" y="18" width="28" height="5" rx="2" fill={lado < 0 ? "#f472b6" : "#38bdf8"} />
            <rect x="-3" y="23" width="6" height="16" rx="2" fill="#3f2a1d" />
            <circle cx="0" cy="42" r="4" fill={lado < 0 ? "#f472b6" : "#38bdf8"} />
          </g>
        ))}
        {/* faíscas no cruzamento */}
        <g transform="translate(60 44)">
          {Array.from({ length: 10 }, (_, i) => (
            <line key={i} x1="0" y1="0" x2="0" y2="-14" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${i * 36})`}>
              <animate attributeName="y2" values="-4;-16;-4" dur="0.9s" begin={`${-i * 0.09}s`} repeatCount={INF} />
              <animate attributeName="opacity" values="1;0.2;1" dur="0.9s" begin={`${-i * 0.09}s`} repeatCount={INF} />
            </line>
          ))}
          <circle r="5" fill="#fff">
            <animate attributeName="r" values="3;7;3" dur="0.9s" repeatCount={INF} />
          </circle>
        </g>
      </svg>
    </div>
  );
}

/** Fundo do topo da Arena: holofotes varrendo, chão de hexágonos e brilho na cor da patente. */
export function ArteArenaTopo({ rgb }: { rgb: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <div
        className="absolute inset-0"
        style={{ background: `radial-gradient(90% 120% at 22% 55%, rgba(${rgb},0.5) 0%, rgba(${rgb},0.12) 40%, #0a0b18 78%)` }}
      />
      {[18, 82].map((x, i) => (
        <div
          key={x}
          className="arena-holofote pointer-events-none absolute -top-6 h-[140%] w-24 origin-top"
          style={{
            left: `${x}%`,
            background: `linear-gradient(180deg, rgba(${rgb},0.35), transparent 75%)`,
            clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)",
            animationDelay: `${-i * 2.5}s`,
          }}
        />
      ))}
      <Raios cor={`rgba(${rgb},0.18)`} x="22%" y="58%" tamanho={300} />
      <ChaoHex cor={`rgb(${rgb})`} opacidade={0.4} />
    </div>
  );
}

/** Cartaz do topo de cada modo (Treino, Ranqueada, Duelo): arte + título de jogo + conteúdo extra. */
export function ModoHero({
  arte,
  titulo,
  subtitulo,
  borda,
  sombra,
  children,
}: {
  arte: ReactNode;
  titulo: string;
  subtitulo: string;
  borda: string;
  sombra: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden rounded-3xl border-2 ${borda} ${sombra}`}>
      {arte}
      <div className="relative flex min-h-[9.5rem] flex-col justify-end gap-2 bg-gradient-to-r from-black/75 via-black/40 to-transparent p-4">
        <div>
          <p className="font-game texto-jogo text-[2.4rem] uppercase italic leading-none text-white">{titulo}</p>
          <p className="mt-1 max-w-[15rem] text-xs font-semibold text-white/80">{subtitulo}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useAreasApp } from "@/hooks/useAreasApp";
import { springBounce } from "@/lib/motion/presets";
import { Brilhos, Raios } from "@/components/arena/ArenaArte";

const INF = "indefinite";

/** Silhueta encapuzada (x = centro, s = escala). */
function Encapuzado({ x, s = 1, cor = "#1a0b2e", olhos }: { x: number; s?: number; cor?: string; olhos?: boolean }) {
  return (
    <g transform={`translate(${x} 160) scale(${s})`}>
      <path
        d="M-34 0 C-34 -40 -26 -62 -18 -70 C-24 -82 -22 -104 0 -112 C22 -104 24 -82 18 -70 C26 -62 34 -40 34 0 Z"
        fill={cor}
        stroke={olhos ? "#ef4444" : "#a78bfa"}
        strokeOpacity={olhos ? 0.7 : 0.25}
        strokeWidth={olhos ? 1.6 : 1.2}
      />
      {/* abertura do capuz */}
      <ellipse cx="0" cy="-86" rx="11" ry="13" fill="#05010a" />
      {olhos && (
        <g>
          <ellipse cx="-4.5" cy="-87" rx="2.6" ry="1.7" fill="#ff2d2d">
            <animate attributeName="ry" values="1.7;1.7;0.2;1.7;1.7" keyTimes="0;0.9;0.93;0.96;1" dur="4s" repeatCount={INF} />
          </ellipse>
          <ellipse cx="4.5" cy="-87" rx="2.6" ry="1.7" fill="#ff2d2d">
            <animate attributeName="ry" values="1.7;1.7;0.2;1.7;1.7" keyTimes="0;0.9;0.93;0.96;1" dur="4s" repeatCount={INF} />
          </ellipse>
        </g>
      )}
    </g>
  );
}

/** Cena: holofote, grupo de encapuzados e um impostor de olhos vermelhos. */
function ArteImpostor() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-gradient-to-br from-[#2a0a3d] via-[#3b0a1e] to-[#12051f]" />
      <Raios cor="rgba(239,68,68,0.16)" x="74%" y="58%" tamanho={360} />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 160" preserveAspectRatio="xMaxYMax slice">
        <defs>
          <linearGradient id="imp-holofote" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fecaca" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ef4444" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="imp-brilho" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ef4444" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* holofote em cima do impostor */}
        <path d="M282 0 L318 0 L350 160 L250 160 Z" fill="url(#imp-holofote)">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="3s" repeatCount={INF} />
        </path>
        <ellipse cx="300" cy="158" rx="60" ry="8" fill="#ef4444" opacity="0.35" />
        <circle cx="300" cy="74" r="46" fill="url(#imp-brilho)">
          <animate attributeName="r" values="40;50;40" dur="3s" repeatCount={INF} />
        </circle>

        {/* tripulação ao fundo */}
        <Encapuzado x={214} s={0.78} cor="#24103a" />
        <Encapuzado x={384} s={0.82} cor="#24103a" />
        <Encapuzado x={250} s={0.92} cor="#1c0c30" />
        <Encapuzado x={350} s={0.95} cor="#1c0c30" />
        {/* impostor */}
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="3s" repeatCount={INF} />
          <Encapuzado x={300} s={1.12} cor="#0d0414" olhos />
        </g>
        {/* "?" flutuando */}
        <text x="330" y="30" fontSize="26" fontWeight="900" fill="#fca5a5" opacity="0.9" fontFamily="system-ui, sans-serif">
          ?
          <animate attributeName="y" values="32;24;32" dur="2.6s" repeatCount={INF} />
          <animate attributeName="opacity" values="0.5;1;0.5" dur="2.6s" repeatCount={INF} />
        </text>
        <text x="236" y="46" fontSize="16" fontWeight="900" fill="#c4b5fd" opacity="0.6" fontFamily="system-ui, sans-serif">
          ?
          <animate attributeName="y" values="48;42;48" dur="3.4s" repeatCount={INF} />
        </text>
      </svg>
      <Brilhos pontos={[[40, 30, 1], [120, 18, 0.7], [180, 120, 0.6], [372, 52, 0.8]]} cor="#fecaca" />
      {/* leitura do texto à esquerda */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
    </div>
  );
}

/** Card do Jogo do Impostor no hub da Arena (some se a área "impostor" estiver bloqueada no painel). */
export function ArenaImpostorCard() {
  const { map, loading } = useAreasApp();
  if (loading || map.impostor) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22, ...springBounce }}>
      <Link
        href="/pratica/impostor"
        className="group relative block min-h-[8.5rem] w-full overflow-hidden rounded-3xl border-2 border-red-400/60 text-left shadow-[0_10px_30px_-10px_rgba(239,68,68,0.7)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
        aria-label="Jogo do Impostor — jogar"
      >
        <ArteImpostor />
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
          style={{
            background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.14) 50%, transparent 60%)",
            backgroundSize: "200% 100%",
            animation: "arena-shimmer 3s ease-in-out infinite",
          }}
        />
        <div className="relative flex min-h-[8.5rem] flex-col justify-between p-4">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-red-200 ring-1 ring-red-400/40">
            Novo · Local ou online
          </span>
          <div>
            <p className="font-game texto-jogo text-[1.7rem] uppercase italic leading-none text-white">Quem é o</p>
            <p className="font-game texto-jogo text-[2rem] uppercase italic leading-none text-red-400">Impostor?</p>
            <p className="mt-1 max-w-[13rem] text-xs font-semibold text-white/80">Descubra quem não sabe a palavra secreta</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

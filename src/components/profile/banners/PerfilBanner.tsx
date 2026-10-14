"use client";

import type { CSSProperties, ReactNode } from "react";
import { Raios } from "@/components/ranking/LendarioFundo";
import { BANNERS_PERSONAGENS } from "@/components/profile/banners/BannersPersonagens";
import { BANNERS_EXTRAS } from "@/components/profile/banners/BannersExtras";
import { FOCO_BANNER_Y } from "@/components/profile/banners/focosBanners";

/** Número pseudo-aleatório estável (mesmo resultado a cada render). */
const pr = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return Math.round((x - Math.floor(x)) * 1e4) / 1e4;
};
/** Arredonda para evitar diferença de casas decimais entre servidor e navegador (hidratação). */
const n2 = (v: number) => Math.round(v * 100) / 100;

type Props = {
  estilo: string;
  className?: string;
  /** Banners de imagem: achata a arte na vertical (0–1) para caber mais dela em faixas largas (ranking). */
  espremer?: number;
  /** Banners de imagem: mostra a arte inteira, sem cortar nem esticar (a altura segue a proporção da imagem). */
  inteiro?: boolean;
};

function Moldura({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`relative isolate h-full w-full overflow-hidden ${className}`}>{children}</div>;
}

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice">
      {children}
    </svg>
  );
}

function Flor({ x, y, r, cor, miolo = "#fde047" }: { x: number; y: number; r: number; cor: string; miolo?: string }) {
  return (
    <g transform={`translate(${n2(x)} ${n2(y)})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx={0} cy={-r * 0.62} rx={r * 0.42} ry={r * 0.66} fill={cor} transform={`rotate(${a})`} />
      ))}
      <circle r={r * 0.22} fill={miolo} />
    </g>
  );
}

const estrelas = (n: number, seed = 0) =>
  Array.from({ length: n }, (_, i) => ({ x: n2(pr(i + seed) * 400), y: n2(pr(i * 3 + seed + 7) * 120), r: n2(0.5 + pr(i + seed + 3) * 1.4), d: n2(pr(i + seed + 9) * 3) }));

// ── Estáticos ───────────────────────────────────────────────────────────────
function Flores() {
  return (
    <Moldura className="bg-gradient-to-br from-rose-100 via-pink-200 to-fuchsia-300">
      <Svg>
        <path d="M400 0 C340 18 300 10 250 40 C225 55 200 50 170 70" stroke="#7c4a3a" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M300 14 C310 36 300 52 322 70" stroke="#7c4a3a" strokeWidth="3" fill="none" strokeLinecap="round" />
        {Array.from({ length: 22 }, (_, i) => (
          <Flor key={i} x={150 + pr(i) * 250} y={6 + pr(i + 20) * 80} r={7 + pr(i + 40) * 8} cor={i % 3 ? "#fbcfe8" : "#f9a8d4"} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx={20 + pr(i + 60) * 220} cy={20 + pr(i + 70) * 90} rx="3" ry="5" fill="#f9a8d4" opacity="0.8" transform={`rotate(${pr(i) * 180} ${20 + pr(i + 60) * 220} ${20 + pr(i + 70) * 90})`} />
        ))}
      </Svg>
    </Moldura>
  );
}

function Jardim() {
  const cores = ["#f43f5e", "#facc15", "#a855f7", "#fb923c", "#38bdf8", "#f472b6"];
  return (
    <Moldura className="bg-gradient-to-b from-sky-300 via-sky-200 to-emerald-200">
      <Svg>
        <circle cx="340" cy="26" r="16" fill="#fde047" opacity="0.9" />
        <path d="M0 92 C60 70 120 82 200 74 C280 66 340 80 400 70 L400 120 L0 120 Z" fill="#4ade80" />
        <path d="M0 106 C80 90 160 102 240 94 C320 86 360 98 400 92 L400 120 L0 120 Z" fill="#16a34a" />
        {Array.from({ length: 24 }, (_, i) => {
          const x = 10 + pr(i) * 380;
          const y = 78 + pr(i + 30) * 34;
          return (
            <g key={i}>
              <line x1={x} y1={y} x2={x} y2={y + 14} stroke="#15803d" strokeWidth="1.6" />
              <Flor x={x} y={y} r={5 + pr(i + 50) * 4} cor={cores[i % cores.length]!} />
            </g>
          );
        })}
      </Svg>
    </Moldura>
  );
}

function Teia() {
  const raios = Array.from({ length: 9 }, (_, i) => (i / 8) * (Math.PI / 2) + Math.PI / 2);
  const ox = 400;
  const oy = 0;
  return (
    <Moldura className="bg-[linear-gradient(115deg,#7f1d1d_0%,#b91c1c_38%,#1e3a8a_62%,#0b1437_100%)]">
      <Svg>
        <g stroke="#fff" strokeOpacity="0.38" fill="none" strokeWidth="1.1">
          {raios.map((a, i) => (
            <line key={i} x1={ox} y1={oy} x2={n2(ox + Math.cos(a) * 340)} y2={n2(oy + Math.sin(a) * 340)} />
          ))}
          {[40, 80, 125, 175, 230, 290].map((r) => (
            <path key={r} d={raios.map((a, i) => `${i ? "L" : "M"}${n2(ox + Math.cos(a) * r)} ${n2(oy + Math.sin(a) * r * 0.95)}`).join(" ")} />
          ))}
        </g>
        {/* aranha pendurada */}
        <line x1="120" y1="0" x2="120" y2="52" stroke="#fff" strokeOpacity="0.7" strokeWidth="1" />
        <g transform="translate(120 58)" fill="#0b0b12" stroke="#ef4444" strokeWidth="0.8">
          <ellipse rx="7" ry="9" />
          <circle cy="-10" r="4.5" />
          {[-1, 1].flatMap((s) => [0, 1, 2, 3].map((k) => (
            <path key={`${s}${k}`} d={`M${s * 5} ${-3 + k * 4} q${s * 12} ${-6 + k * 2} ${s * 15} ${6 + k * 4}`} fill="none" stroke="#0b0b12" strokeWidth="1.6" />
          )))}
          <path d="M-3 -4 L0 4 L3 -4 Z" fill="#ef4444" stroke="none" />
        </g>
      </Svg>
    </Moldura>
  );
}

function Metropole() {
  const pred = Array.from({ length: 22 }, (_, i) => ({ x: i * 19 - 6, w: 14 + pr(i) * 12, h: 30 + pr(i + 5) * 62 }));
  return (
    <Moldura className="bg-gradient-to-b from-indigo-950 via-purple-900 to-fuchsia-800">
      <Svg>
        <circle cx="62" cy="28" r="14" fill="#fef9c3" opacity="0.95" />
        <circle cx="68" cy="25" r="14" fill="#312e81" opacity="0.55" />
        {estrelas(26, 4).map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y * 0.5} r={s.r * 0.7} fill="#fff" opacity="0.7" />
        ))}
        <polygon points="300,120 322,0 338,0 360,120" fill="#fef9c3" opacity="0.09" />
        {pred.map((b, i) => (
          <g key={i}>
            <rect x={b.x} y={120 - b.h} width={b.w} height={b.h} fill={i % 2 ? "#0f0a24" : "#150d33"} />
            {Array.from({ length: Math.floor(b.h / 9) }, (_, j) =>
              pr(i * 7 + j) > 0.55 ? <rect key={j} x={b.x + 3 + (j % 2) * 6} y={120 - b.h + 5 + j * 9} width="3" height="4" fill="#fde68a" opacity="0.85" /> : null
            )}
          </g>
        ))}
      </Svg>
    </Moldura>
  );
}

function Galaxia() {
  return (
    <Moldura className="bg-[radial-gradient(ellipse_at_70%_40%,#6d28d9_0%,#1e1b4b_45%,#020617_100%)]">
      <Svg>
        <ellipse cx="270" cy="55" rx="150" ry="34" fill="#a78bfa" opacity="0.18" transform="rotate(-18 270 55)" />
        <ellipse cx="290" cy="62" rx="90" ry="16" fill="#f0abfc" opacity="0.2" transform="rotate(-18 290 62)" />
        {estrelas(70, 11).map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={i % 7 === 0 ? "#fde68a" : "#fff"} opacity={0.5 + pr(i) * 0.5} />
        ))}
      </Svg>
    </Moldura>
  );
}

function PorDoSol() {
  return (
    <Moldura className="bg-gradient-to-b from-violet-700 via-rose-500 to-amber-300">
      <Svg>
        <circle cx="200" cy="82" r="34" fill="#fef08a" opacity="0.95" />
        <circle cx="200" cy="82" r="52" fill="#fde047" opacity="0.18" />
        <path d="M0 96 C50 84 90 98 150 90 C210 82 250 98 320 88 C360 82 380 90 400 86 L400 120 L0 120 Z" fill="#7c2d12" opacity="0.85" />
        <path d="M0 108 C70 98 130 110 200 104 C280 98 340 110 400 102 L400 120 L0 120 Z" fill="#431407" />
      </Svg>
    </Moldura>
  );
}

function Floresta() {
  const arv = Array.from({ length: 16 }, (_, i) => ({ x: i * 27 + pr(i) * 10, h: 44 + pr(i + 3) * 40 }));
  return (
    <Moldura className="bg-gradient-to-b from-emerald-900 via-emerald-700 to-emerald-950">
      <Svg>
        <circle cx="330" cy="22" r="14" fill="#d9f99d" opacity="0.7" />
        {arv.map((a, i) => (
          <g key={i} fill={i % 2 ? "#052e16" : "#064e3b"}>
            <polygon points={`${a.x},120 ${a.x + 13},${120 - a.h} ${a.x + 26},120`} />
            <polygon points={`${a.x + 3},${120 - a.h * 0.45} ${a.x + 13},${120 - a.h * 0.95} ${a.x + 23},${120 - a.h * 0.45}`} />
          </g>
        ))}
        <rect x="0" y="70" width="400" height="50" fill="url(#neblina)" />
        <defs>
          <linearGradient id="neblina" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#bbf7d0" stopOpacity="0" />
            <stop offset="1" stopColor="#bbf7d0" stopOpacity="0.4" />
          </linearGradient>
        </defs>
      </Svg>
    </Moldura>
  );
}

// ── Animados ────────────────────────────────────────────────────────────────
function Aurora() {
  const faixa = (cor: string, top: string, atraso: string, dur: string): CSSProperties => ({
    background: cor,
    top,
    animation: `banner-aurora-a ${dur} ease-in-out ${atraso} infinite`,
  });
  return (
    <Moldura className="bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-900">
      <Svg>
        {estrelas(40, 2).map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.7} fill="#fff" opacity="0.6" />
        ))}
      </Svg>
      <div className="banner-anim absolute -inset-x-10 h-16 blur-xl" style={faixa("linear-gradient(90deg,transparent,#34d399,#22d3ee,transparent)", "8%", "0s", "7s")} />
      <div className="banner-anim absolute -inset-x-10 h-14 blur-xl" style={faixa("linear-gradient(90deg,transparent,#a78bfa,#f0abfc,transparent)", "28%", "-2s", "9s")} />
      <div className="banner-anim absolute -inset-x-10 h-12 blur-xl" style={faixa("linear-gradient(90deg,transparent,#4ade80,#38bdf8,transparent)", "46%", "-4s", "11s")} />
    </Moldura>
  );
}

function Neon() {
  const blob = (cor: string, anim: string, tam: string, delay: string): CSSProperties => ({
    background: cor,
    width: tam,
    height: tam,
    animation: `${anim} 8s ease-in-out ${delay} infinite`,
  });
  return (
    <Moldura className="bg-slate-950">
      <div className="banner-anim absolute inset-0" style={{ animation: "banner-neon-troca 14s linear infinite" }}>
        <div className="absolute rounded-full blur-2xl" style={blob("#ec4899", "banner-blob-1", "9rem", "0s")} />
        <div className="absolute rounded-full blur-2xl" style={blob("#22d3ee", "banner-blob-2", "8rem", "-2.5s")} />
        <div className="absolute rounded-full blur-2xl" style={blob("#a855f7", "banner-blob-3", "7rem", "-5s")} />
      </div>
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.18) 1px,transparent 1px)", backgroundSize: "26px 26px" }} />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
    </Moldura>
  );
}

function Estrelas() {
  return (
    <Moldura className="bg-gradient-to-b from-slate-950 via-indigo-950 to-violet-950">
      <Svg>
        {estrelas(50, 20).map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" className="banner-anim" style={{ animation: `banner-pisca ${2 + s.d}s ease-in-out ${s.d}s infinite` }} />
        ))}
      </Svg>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="banner-anim absolute h-[2px] w-24 rounded-full bg-gradient-to-r from-white to-transparent"
          style={{ left: `${-10 + i * 28}%`, top: `${4 + i * 14}%`, opacity: 0, animation: `banner-estrela ${3.4 + i * 0.8}s ease-in ${i * 1.3}s infinite` }}
        />
      ))}
    </Moldura>
  );
}

function Fogo() {
  return (
    <Moldura className="bg-gradient-to-t from-red-800 via-orange-900 to-neutral-950">
      {[8, 22, 36, 50, 64, 78, 92].map((x, i) => (
        <div
          key={i}
          className="banner-anim absolute bottom-[-18px] origin-bottom rounded-full blur-md"
          style={{ left: `${x - 9}%`, width: "18%", height: `${60 + (i % 3) * 18}%`, background: "radial-gradient(ellipse at 50% 90%,#fde047,#f97316 55%,transparent 75%)", animation: `banner-chama ${0.9 + (i % 4) * 0.25}s ease-in-out ${i * -0.2}s infinite` }}
        />
      ))}
      {Array.from({ length: 18 }, (_, i) => (
        <span
          key={i}
          className="banner-anim absolute h-1 w-1 rounded-full bg-amber-300"
          style={{ left: `${pr(i) * 100}%`, bottom: 0, ["--dx" as string]: `${(pr(i + 9) - 0.5) * 40}px`, animation: `banner-brasa ${2.4 + pr(i + 4) * 2}s linear ${pr(i + 2) * 3}s infinite` }}
        />
      ))}
    </Moldura>
  );
}

function Ondas() {
  const onda = (cor: string, dur: string, topo: number, op: number) => (
    <svg className="banner-anim absolute left-0 h-full w-[200%]" viewBox="0 0 800 120" preserveAspectRatio="none" style={{ animation: `banner-onda ${dur} linear infinite`, opacity: op }}>
      <path d={`M0 ${topo} C100 ${topo - 22} 200 ${topo + 22} 300 ${topo} C400 ${topo - 22} 500 ${topo + 22} 600 ${topo} C700 ${topo - 22} 800 ${topo + 22} 800 ${topo} L800 120 L0 120 Z`} fill={cor} />
    </svg>
  );
  return (
    <Moldura className="bg-gradient-to-b from-sky-300 via-cyan-400 to-blue-700">
      <div className="absolute right-10 top-4 h-8 w-8 rounded-full bg-yellow-200/90 blur-[1px]" />
      {onda("#0ea5e9", "9s", 62, 0.7)}
      {onda("#0284c7", "6.5s", 74, 0.8)}
      {onda("#075985", "4.5s", 88, 0.9)}
    </Moldura>
  );
}

function Nebulosa() {
  return (
    <Moldura>
      <div
        className="banner-anim absolute inset-0"
        style={{ backgroundImage: "linear-gradient(120deg,#1e1b4b,#7c3aed,#db2777,#0ea5e9,#1e1b4b)", backgroundSize: "400% 400%", animation: "banner-nebulosa 14s ease-in-out infinite" }}
      />
      <Svg>
        {estrelas(34, 40).map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" className="banner-anim" style={{ animation: `banner-pisca ${2.4 + s.d}s ease-in-out ${s.d}s infinite` }} />
        ))}
      </Svg>
      <div className="banner-anim absolute left-[8%] top-[18%] h-16 w-16 rounded-full bg-fuchsia-300/30 blur-xl" style={{ animation: "banner-flutua 6s ease-in-out infinite" }} />
      <div className="banner-anim absolute bottom-[10%] right-[12%] h-20 w-20 rounded-full bg-cyan-300/25 blur-xl" style={{ animation: "banner-flutua 8s ease-in-out -3s infinite" }} />
    </Moldura>
  );
}

function Tempestade() {
  return (
    <Moldura className="bg-[radial-gradient(120%_140%_at_50%_0%,#1e293b_0%,#0b1020_55%,#000_100%)]">
      <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-slate-600/40 to-transparent blur-md" />
      <Raios />
    </Moldura>
  );
}

const MAPA: Record<string, () => ReactNode> = {
  flores: Flores,
  jardim: Jardim,
  teia: Teia,
  metropole: Metropole,
  galaxia: Galaxia,
  por_do_sol: PorDoSol,
  floresta: Floresta,
  raios: Tempestade,
  aurora: Aurora,
  neon: Neon,
  estrelas: Estrelas,
  fogo: Fogo,
  ondas: Ondas,
  nebulosa: Nebulosa,
  ...BANNERS_PERSONAGENS,
  ...BANNERS_EXTRAS,
};

/** Banner do perfil (estático ou animado). Preenche o contêiner pai. */
export function PerfilBanner({ estilo, className = "", espremer, inteiro }: Props) {
  // Banners de imagem: estilo "img:/banners/arquivo.webp"
  if (estilo.startsWith("img:/banners/")) {
    if (inteiro) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={estilo.slice(4)} alt="" className={`block h-auto w-full ${className}`} decoding="async" aria-hidden />
      );
    }
    const foco = FOCO_BANNER_Y[estilo.split("/").pop() ?? ""] ?? 40;
    if (espremer && espremer < 1) {
      // largura inteira da arte, achatada na vertical: mostra mais da imagem na faixa baixa
      return (
        <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={estilo.slice(4)}
            alt=""
            className="absolute left-0 w-full"
            style={{ top: `${foco}%`, transform: `translateY(-${foco}%) scaleY(${espremer})`, transformOrigin: `50% ${foco}%` }}
            loading="lazy"
            decoding="async"
          />
        </div>
      );
    }
    return (
      <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={estilo.slice(4)}
          alt=""
          className="h-full w-full object-cover"
          // recorte centrado no que importa de cada arte (rosto/personagem), calculado por banner
          style={{ objectPosition: `center ${foco}%` }}
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }
  const Comp = MAPA[estilo];
  if (!Comp) return null;
  return (
    <div className={`absolute inset-0 ${className}`} aria-hidden>
      <Comp />
    </div>
  );
}

export const ESTILOS_BANNER = Object.keys(MAPA);

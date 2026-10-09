"use client";

import type { IconType } from "react-icons";
import {
  GiCheckedShield,
  GiCoinsPile,
  GiFireShield,
  GiLightningFrequency,
  GiPresent,
  GiWindSlap,
} from "react-icons/gi";
import type { LojaItem, LojaRaridade } from "@/types/database";

const CORES_BAU: Record<LojaRaridade, { madeira: [string, string]; ferragem: string; brilho?: string }> = {
  comum: { madeira: ["#92400e", "#5c2a0a"], ferragem: "#c2773a" },
  raro: { madeira: ["#64748b", "#334155"], ferragem: "#e2e8f0", brilho: "#93c5fd" },
  epico: { madeira: ["#991b1b", "#450a0a"], ferragem: "#facc15", brilho: "#f0abfc" },
  lendario: { madeira: ["#6d28d9", "#2e1065"], ferragem: "#fde047", brilho: "#fde047" },
};

/** Baú desenhado com as cores da raridade (bronze, prata, ouro, lendário). */
export function BauIcone({ raridade = "comum", size = 72 }: { raridade?: LojaRaridade; size?: number }) {
  const c = CORES_BAU[raridade];
  const id = `bau-${raridade}`;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={`${id}-m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.madeira[0]} />
          <stop offset="1" stopColor={c.madeira[1]} />
        </linearGradient>
        <radialGradient id={`${id}-g`}>
          <stop offset="0" stopColor={c.brilho ?? "#000"} stopOpacity="0.55" />
          <stop offset="1" stopColor={c.brilho ?? "#000"} stopOpacity="0" />
        </radialGradient>
      </defs>
      {c.brilho && (
        <circle cx="32" cy="34" r="31" fill={`url(#${id}-g)`}>
          {raridade === "lendario" && <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite" />}
        </circle>
      )}
      <ellipse cx="32" cy="57" rx="22" ry="3" fill="#000" opacity="0.3" />
      <rect x="8" y="27" width="48" height="27" rx="3" fill={`url(#${id}-m)`} />
      <path d="M8 27 C8 13 18 11 32 11 C46 11 56 13 56 27Z" fill={`url(#${id}-m)`} />
      <path d="M12 20 C16 14 24 13.5 32 13.5" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" fill="none" strokeLinecap="round" />
      {[13, 47].map((x) => (
        <g key={x} fill={c.ferragem}>
          <rect x={x} y="14" width="4" height="40" rx="1" />
          <circle cx={x + 2} cy="34" r="1" fill="#00000055" />
          <circle cx={x + 2} cy="46" r="1" fill="#00000055" />
        </g>
      ))}
      <rect x="7" y="25" width="50" height="4" rx="1.5" fill={c.ferragem} />
      <rect x="7" y="51" width="50" height="3.5" rx="1.5" fill={c.ferragem} opacity="0.9" />
      <rect x="27.5" y="24" width="9" height="11" rx="2" fill={c.ferragem} stroke="#00000044" strokeWidth="0.8" />
      <circle cx="32" cy="28.5" r="1.6" fill="#1f1300" />
      <rect x="31.3" y="29" width="1.4" height="3" fill="#1f1300" />
      {raridade === "lendario" &&
        [
          [9, 10],
          [55, 14],
          [52, 44],
        ].map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 3.5} L${x + 1} ${y - 1} L${x + 3.5} ${y} L${x + 1} ${y + 1} L${x} ${y + 3.5} L${x - 1} ${y + 1} L${x - 3.5} ${y} L${x - 1} ${y - 1}Z`} fill="#fff">
            <animate attributeName="opacity" values="0;1;0" dur="1.6s" begin={`${-i * 0.5}s`} repeatCount="indefinite" />
          </path>
        ))}
    </svg>
  );
}

const COR_RARIDADE: Record<LojaRaridade, string> = {
  comum: "#cbd5e1",
  raro: "#38bdf8",
  epico: "#e879f9",
  lendario: "#fbbf24",
};

/** Ícone redondo (boost, escudo, salva-ofensiva, moedas...). */
export function IconeRedondo({ Icone, cor, size = 48 }: { Icone: IconType; cor: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full"
      style={{ width: size, height: size, background: `radial-gradient(circle at 30% 25%, ${cor}55, #0b0b1acc 75%)`, border: `2px solid ${cor}`, boxShadow: `0 0 12px ${cor}55` }}
    >
      <Icone size={size * 0.58} color={cor} />
    </span>
  );
}

/** Ícone do item de impulso / extra. */
export function IconeItemUso({ item, size = 48 }: { item: LojaItem; size?: number }) {
  const ef = String(item.payload.efeito ?? "");
  if (ef === "escudo_pa") return <IconeRedondo Icone={GiCheckedShield} cor="#38bdf8" size={size} />;
  if (ef === "restaurar_ofensiva") return <IconeRedondo Icone={GiFireShield} cor="#fb923c" size={size} />;
  return <IconeRedondo Icone={GiLightningFrequency} cor={Number(item.payload.fator) >= 3 ? "#f472b6" : "#fbbf24"} size={size} />;
}

export type PremioCfg = { peso: number; tipo: string; x_preco?: number; min?: number; max?: number; raridade?: LojaRaridade; slug?: string };

/** Ícone de um prêmio do baú (na lista de prêmios e na roleta). */
export function PremioIcone({ tipo, raridade, escudo, size = 36 }: { tipo: string; raridade?: string | null; escudo?: boolean; size?: number }) {
  if (tipo === "nada") return <IconeRedondo Icone={GiWindSlap} cor="#94a3b8" size={size} />;
  if (tipo === "moedas") return <IconeRedondo Icone={GiCoinsPile} cor="#facc15" size={size} />;
  if (tipo === "boost") return <IconeRedondo Icone={escudo ? GiCheckedShield : GiLightningFrequency} cor={escudo ? "#38bdf8" : "#fbbf24"} size={size} />;
  return <IconeRedondo Icone={GiPresent} cor={COR_RARIDADE[(raridade as LojaRaridade) ?? "comum"] ?? "#cbd5e1"} size={size} />;
}

/** Grade com o que pode sair do baú (ícone + quantidade + chance). */
export function ConteudoBauGrade({ item, nomeBoost }: { item: LojaItem; nomeBoost: (slug: string) => string }) {
  const premios = (Array.isArray(item.payload.premios) ? item.payload.premios : []) as PremioCfg[];
  const total = premios.reduce((s, p) => s + (p.peso || 0), 0) || 1;
  const fmt = (n: number) => n.toLocaleString("pt-BR");
  const ROT: Record<string, string> = { comum: "comum", raro: "raro", epico: "épico", lendario: "lendário" };
  return (
    <div className="grid grid-cols-3 gap-2">
      {premios.map((p, i) => {
        const chance = Math.max(1, Math.round((p.peso / total) * 100));
        let titulo = "";
        let sub = "";
        if (p.tipo === "nada") {
          titulo = "Nada";
          sub = "baú vazio";
        } else if (p.tipo === "moedas" && p.x_preco) {
          titulo = fmt(Math.round(item.preco_moedas * p.x_preco));
          sub = "moedas de volta";
        } else if (p.tipo === "moedas") {
          titulo = `${fmt(p.min ?? 0)}–${fmt(p.max ?? 0)}`;
          sub = "moedas";
        } else if (p.tipo === "boost") {
          titulo = nomeBoost(p.slug ?? "").split("·")[0]!.trim();
          sub = nomeBoost(p.slug ?? "").split("·")[1]?.trim() ?? "impulso";
        } else {
          titulo = `Item ${ROT[p.raridade ?? "comum"]}`;
          sub = "que você não tem";
        }
        return (
          <div key={i} className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-black/25 px-1.5 py-2.5 text-center">
            <PremioIcone tipo={p.tipo} raridade={p.raridade} escudo={p.slug?.startsWith("escudo")} size={40} />
            <p className={`text-[12px] font-black leading-tight ${p.tipo === "moedas" ? "text-yellow-300" : ""}`}>{titulo}</p>
            <p className="text-[10px] leading-tight text-muted">{sub}</p>
            <span className="mt-0.5 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-black tabular-nums">{chance}%</span>
          </div>
        );
      })}
    </div>
  );
}

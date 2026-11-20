"use client";

import { COTA_DESAFIANTE, RANQUEADA_SEM_LIMITE } from "@/lib/gamification/arena-rodadas";
import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { getPatente } from "@/lib/gamification/patentes";
import { springBounce } from "@/lib/motion/presets";
import { ArteDuelo, ArteRanqueada, ArteTreino } from "@/components/arena/ArenaArte";

export type ModoArena = "competicao" | "treino" | "duelo";

interface ArenaModeSelectorProps {
  /** Mantido por compatibilidade (o hub não tem modo ativo). */
  activeModo?: ModoArena | null;
  pontosTemporada?: number;
  isTop3Global?: number | boolean | null;
  /** Início/fim da temporada ativa (ISO date). */
  temporadaInicio?: string | null;
  temporadaFim?: string | null;
  /** false para Desafiante (cota diária). */
  semLimite?: boolean;
}

function formatDataCurta(iso: string) {
  const d = iso.slice(0, 10);
  const [y, m, day] = d.split("-").map(Number);
  if (!y || !m || !day) return iso;
  return `${String(day).padStart(2, "0")}/${String(m).padStart(2, "0")}`;
}

/** Cartão de modo com arte de fundo, título de jogo e botão JOGAR. */
function CartaoModo({
  href,
  arte,
  borda,
  sombra,
  delay,
  className = "",
  children,
}: {
  href: string;
  arte: ReactNode;
  borda: string;
  sombra: string;
  delay: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, ...springBounce }} className={className}>
      <Link
        href={href}
        className={`group relative block h-full overflow-hidden rounded-3xl border-2 ${borda} ${sombra} transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]`}
      >
        {arte}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
          style={{
            background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.16) 50%, transparent 60%)",
            backgroundSize: "200% 100%",
            animation: "arena-shimmer 3s ease-in-out infinite",
          }}
        />
        {children}
      </Link>
    </motion.div>
  );
}

export function ArenaModeSelector({
  pontosTemporada = 0,
  isTop3Global = false,
  temporadaInicio = null,
  temporadaFim = null,
  semLimite = RANQUEADA_SEM_LIMITE,
}: ArenaModeSelectorProps) {
  const patente = getPatente(pontosTemporada, isTop3Global);
  const regraRodadas = semLimite ? "rodadas sem limite" : `${COTA_DESAFIANTE} rodadas por dia`;
  const periodo =
    temporadaInicio && temporadaFim
      ? `${formatDataCurta(temporadaInicio)} – ${formatDataCurta(temporadaFim)}`
      : null;

  return (
    <div className="grid grid-cols-2 gap-3">
      <CartaoModo
        href="/pratica/competicao"
        arte={<ArteRanqueada rgb={patente.glowRgb} />}
        borda="border-amber-300/70"
        sombra="shadow-[0_10px_30px_-10px_rgba(251,191,36,0.7)]"
        delay={0}
        className="col-span-2"
      >
        <div className="relative flex min-h-[10.5rem] flex-col justify-between bg-gradient-to-r from-black/70 via-black/35 to-transparent p-4">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-amber-200 ring-1 ring-amber-300/40">
            <PatenteIcon patente={patente} size="sm" />{" "}
            {periodo ? `Temporada · ${periodo}` : "Temporada valendo"}
          </span>
          <div>
            <p className="font-game texto-jogo text-[2.1rem] uppercase italic leading-none text-white">Ranqueada</p>
            <p className="mt-1 max-w-[16rem] text-xs font-semibold text-white/80">
              {periodo
                ? `Encerra em ${formatDataCurta(temporadaFim!)} · ${regraRodadas}`
                : `Suba de patente · ${regraRodadas}`}
            </p>
          </div>
          <span className="botao-jogar w-fit">▶ Jogar</span>
        </div>
      </CartaoModo>

      <CartaoModo
        href="/pratica/treino"
        arte={<ArteTreino />}
        borda="border-[var(--jogo)]/60"
        sombra="shadow-[0_10px_26px_-10px_rgba(132,204,22,0.7)]"
        delay={0.07}
      >
        <div className="relative flex min-h-[12rem] flex-col justify-end bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3">
          <p className="font-game texto-jogo text-2xl uppercase italic leading-none text-white">Treino</p>
          <p className="mt-0.5 text-[11px] font-semibold text-white/75">Sem perder pontos</p>
          <span className="botao-jogar botao-jogar--verde mt-2 w-fit">▶ Treinar</span>
        </div>
      </CartaoModo>

      <CartaoModo
        href="/pratica/duelo"
        arte={<ArteDuelo />}
        borda="border-fuchsia-400/60"
        sombra="shadow-[0_10px_26px_-10px_rgba(217,70,239,0.7)]"
        delay={0.14}
      >
        <div className="relative flex min-h-[12rem] flex-col justify-end bg-gradient-to-t from-black/80 via-black/20 to-transparent p-3">
          <p className="font-game texto-jogo text-2xl uppercase italic leading-none text-white">Duelo</p>
          <p className="mt-0.5 text-[11px] font-semibold text-white/75">Amigos, salas e campeonatos</p>
          <span className="botao-jogar botao-jogar--rosa mt-2 w-fit">▶ Duelar</span>
        </div>
      </CartaoModo>
    </div>
  );
}

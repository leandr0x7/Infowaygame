"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ARCADE_GAMES } from "@/lib/games/arcade-catalog";
import { springBounce } from "@/lib/motion/presets";

const PREVIEW_GAMES = ARCADE_GAMES.filter((g) => g.thumbUrl).slice(0, 4);

const TODOS_COM_IMAGEM = ARCADE_GAMES.filter((g) => g.thumbUrl);

/** Todos os jogos espalhados e girados por trás do card, com opacidade baixa. */
function FundoJogos() {
  // repete a lista para cobrir o retângulo mesmo com poucos jogos
  const lista = [...TODOS_COM_IMAGEM, ...TODOS_COM_IMAGEM, ...TODOS_COM_IMAGEM].slice(0, 40);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute -inset-4 flex flex-wrap content-around justify-around gap-x-2 gap-y-1 opacity-[0.2]">
        {lista.map((g, i) => (
          <div
            key={i}
            className="relative h-11 w-11 overflow-hidden rounded-lg"
            style={{ transform: `rotate(${((i * 37) % 31) - 15}deg) translateY(${((i * 13) % 9) - 4}px)` }}
          >
            <Image src={g.thumbUrl!} alt="" fill unoptimized className="object-cover" sizes="44px" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DiversaoGameIcons() {
  return (
    <div
      className="grid h-[72px] w-[72px] shrink-0 grid-cols-2 grid-rows-2 gap-0.5 overflow-hidden rounded-xl bg-violet-950/80 p-0.5 ring-2 ring-violet-400/60"
      aria-hidden
    >
      {PREVIEW_GAMES.map((g) => (
        <div
          key={g.id}
          className="relative overflow-hidden rounded-[6px] bg-violet-900/80"
        >
          {g.thumbUrl ? (
            <Image
              src={g.thumbUrl}
              alt=""
              fill
              unoptimized
              className="object-cover"
              sizes="36px"
            />
          ) : null}
        </div>
      ))}
    </div>
  );
}

/** Card retangular no hub da Arena — abre `/pratica/diversao`. */
export function ArenaDiversaoCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, ...springBounce }}
    >
      <Link
        href="/pratica/diversao"
        className="arena-mode-glow-duel relative block w-full scale-[1.01] overflow-hidden rounded-2xl border-2 border-violet-400/70 bg-gradient-to-br from-violet-500/35 via-fuchsia-600/15 to-surface-elevated p-4 text-left shadow-[0_8px_28px_-8px_rgba(167,139,250,0.55)] transition-all duration-300 hover:border-violet-300/80"
        aria-label="Área Diversão — abrir jogos"
      >
        <FundoJogos />
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
          style={{
            background:
              "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.12) 50%, transparent 60%)",
            backgroundSize: "200% 100%",
            animation: "arena-shimmer 2.5s ease-in-out infinite",
          }}
        />

        <div className="relative flex items-center gap-4">
          <motion.div
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="shrink-0"
          >
            <DiversaoGameIcons />
          </motion.div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-foreground">
                Área Diversão
              </span>
              <span className="rounded-full bg-[var(--jogo)] px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[var(--jogo-texto)]">
                Abrir
              </span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-foreground">
                Arcade
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-snug text-foreground/70">
              Jogos online para o intervalo · sem XP da Arena
            </p>
          </div>

          <div className="h-3 w-3 shrink-0 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]" />
        </div>
      </Link>
    </motion.div>
  );
}

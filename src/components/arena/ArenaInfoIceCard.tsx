"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, Snowflake } from "lucide-react";
import { useAreasApp } from "@/hooks/useAreasApp";
import { springBounce } from "@/lib/motion/presets";

const BG_SRC = "/games/info-ice/bg.jpg";
const THUMB_SRC = "/games/info-ice/character-v2.jpg";

export function ArenaInfoIceCard() {
  const { map, loading } = useAreasApp();
  // Área "snowboard" bloqueada no painel = card nem aparece.
  const liberado = !map.snowboard;
  if (loading || !liberado) return null;

  const inner = (
    <div
      className={`relative block w-full overflow-hidden rounded-2xl border-2 border-cyan-400/50 text-left shadow-[0_8px_28px_-8px_rgba(34,211,238,0.45)] ${
        liberado
          ? "transition-all duration-300 hover:border-cyan-300/70 hover:shadow-[0_12px_32px_-8px_rgba(34,211,238,0.55)]"
          : "cursor-not-allowed"
      }`}
      aria-label={liberado ? "INFO ICE — jogar" : "INFO ICE — em breve"}
    >
      <div className="absolute inset-0">
        <Image
          src={BG_SRC}
          alt=""
          fill
          className="object-cover object-[50%_22%]"
          sizes="(max-width: 512px) 100vw, 512px"
          priority
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#1a0a2e]/92 via-[#2d1050]/78 to-[#4a1a12]/55"
          aria-hidden
        />
        {liberado && (
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            aria-hidden
            style={{
              background:
                "linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%)",
              backgroundSize: "200% 100%",
              animation: "arena-shimmer 3s ease-in-out infinite",
            }}
          />
        )}
      </div>

      <div className="absolute right-3 top-3 z-10 flex flex-wrap justify-end gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400 px-2 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#0c1820] shadow-sm">
          {!liberado && <Lock size={10} strokeWidth={2.75} aria-hidden />}
          Jogar
        </span>
        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/90 backdrop-blur-sm">
          Arcade
        </span>
      </div>

      <div className="relative flex min-h-[88px] items-center gap-4 p-4 pr-3">
        <motion.div
          animate={liberado ? { scale: [1, 1.04, 1] } : undefined}
          transition={
            liberado ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" } : undefined
          }
          className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl border-2 border-white/25 shadow-[0_0_18px_rgba(34,211,238,0.35)]"
        >
          <Image
            src={THUMB_SRC}
            alt="INFO ICE"
            fill
            unoptimized
            className="object-cover object-center"
            sizes="72px"
          />
        </motion.div>

        <div className="min-w-0 flex-1 pr-12">
          <span className="text-lg font-black tracking-tight text-white drop-shadow-sm">
            INFO ICE
          </span>
          <p className="mt-0.5 text-xs leading-snug text-white/75">
            {liberado
              ? "Desça a montanha · manobras, gelo e pontuação."
              : "Estará disponível em breve!!"}
          </p>
        </div>

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-400/20 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.5)]">
          <Snowflake size={18} strokeWidth={2.25} />
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.22, ...springBounce }}
    >
      {loading ? (
        <div className="cursor-wait">{inner}</div>
      ) : liberado ? (
        <Link href="/jogo/snowboard" className="block">
          {inner}
        </Link>
      ) : (
        <div>{inner}</div>
      )}
    </motion.div>
  );
}

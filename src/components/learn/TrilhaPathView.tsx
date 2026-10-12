"use client";

import type { CSSProperties } from "react";
import { ArrowLeft } from "@/lib/icons/game";
import { LearningPath } from "@/components/learn/LearningPath";
import { TrilhaIcone, temaTrilha } from "@/components/learn/TrilhaVisual";
import type { LearnPathData } from "@/lib/data/learn-core";

interface TrilhaPathViewProps {
  data: LearnPathData;
  onExit: () => void;
}

export function TrilhaPathView({ data, onExit }: TrilhaPathViewProps) {
  const { trilha, modulos, progressPercent } = data;
  const tema = temaTrilha(trilha.slug);
  const licoes = modulos.flatMap((m) => m.licoes).filter((l) => !l.comingSoon);
  const feitas = licoes.filter((l) => l.status === "completed").length;

  return (
    // --trilha-rgb pinta os cabeçalhos de módulo com a cor da trilha
    <div className="space-y-4" style={{ "--trilha-rgb": tema.rgb } as CSSProperties}>
      <button
        type="button"
        onClick={onExit}
        className="inline-flex items-center gap-1.5 py-1 text-sm text-muted transition-colors hover:text-accent"
      >
        <ArrowLeft size={16} /> Trilhas
      </button>

      <div
        className="relative overflow-hidden rounded-3xl border-2 p-4"
        style={{
          borderColor: `rgba(${tema.rgb},0.6)`,
          background: `radial-gradient(120% 140% at 85% 20%, rgba(${tema.rgb},0.45) 0%, rgba(${tema.rgb},0.12) 45%, var(--surface-elevated) 85%)`,
          boxShadow: `0 12px 30px -14px rgba(${tema.rgb},0.8)`,
        }}
      >
        <div
          className="arena-raios pointer-events-none absolute -right-20 -top-24 h-72 w-72"
          aria-hidden
          style={{
            background: `repeating-conic-gradient(from 0deg, rgba(${tema.rgb},0.18) 0deg 7deg, transparent 7deg 22deg)`,
            maskImage: "radial-gradient(circle, #000 0%, transparent 65%)",
            WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 65%)",
          }}
        />
        <div className="relative flex items-center gap-4">
          <span className="arena-flutua">
            <TrilhaIcone slug={trilha.slug} size={76} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted">Trilha</p>
            <h1 className="font-game texto-jogo text-2xl leading-tight">{trilha.nome}</h1>
            {trilha.descricao && <p className="mt-0.5 line-clamp-2 text-xs text-muted">{trilha.descricao}</p>}
          </div>
        </div>
        <div className="relative mt-3 flex items-center gap-2">
          <div className="relative h-3.5 flex-1 overflow-hidden rounded-full bg-black/35 ring-1 ring-white/10">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.max(progressPercent, 2)}%`,
                background: `linear-gradient(90deg, ${tema.de}, ${tema.ate})`,
                boxShadow: `0 0 10px rgba(${tema.rgb},0.8)`,
              }}
            />
          </div>
          <span className="font-game text-base tabular-nums">{progressPercent}%</span>
        </div>
        <p className="relative mt-1 text-[11px] font-semibold text-muted tabular-nums">
          {feitas}/{licoes.length} lições concluídas
        </p>
      </div>

      <div className="bg-dot-grid -mx-1 rounded-2xl px-2 py-4">
        <LearningPath modulos={modulos} />
      </div>
    </div>
  );
}

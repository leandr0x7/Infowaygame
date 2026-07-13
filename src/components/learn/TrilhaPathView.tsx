"use client";

import { ArrowLeft } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { LearningPath } from "@/components/learn/LearningPath";
import type { LearnPathData } from "@/lib/data/learn-core";

interface TrilhaPathViewProps {
  data: LearnPathData;
  onExit: () => void;
}

export function TrilhaPathView({ data, onExit }: TrilhaPathViewProps) {
  const { trilha, modulos, progressPercent } = data;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onExit} className="shrink-0 -ml-2">
          <ArrowLeft size={18} />
          Trilhas
        </Button>
      </div>

      <div className="flex items-center gap-3 px-1">
        <span className="text-3xl leading-none">{trilha.ilustracao ?? "📘"}</span>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold leading-tight">{trilha.nome}</h1>
          {trilha.descricao && (
            <p className="text-xs text-muted line-clamp-2 mt-0.5">{trilha.descricao}</p>
          )}
          <div className="mt-2 flex items-center gap-2">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-border">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-xs font-bold text-accent tabular-nums">
              {progressPercent}%
            </span>
          </div>
        </div>
      </div>

      <div className="bg-dot-grid rounded-2xl px-2 py-4 -mx-1">
        <LearningPath modulos={modulos} />
      </div>
    </div>
  );
}

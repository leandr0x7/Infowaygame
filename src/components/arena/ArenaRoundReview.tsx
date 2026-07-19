"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { Check } from "@/lib/icons/game";
import { Card } from "@/components/ui/Card";

export interface ArenaReviewItem {
  ordem: number;
  enunciado: string;
  correta: boolean;
  respostaCorreta: string | null;
  explicacao?: string | null;
}

interface ArenaRoundReviewProps {
  items: ArenaReviewItem[];
}

export function ArenaRoundReview({ items }: ArenaRoundReviewProps) {
  const [open, setOpen] = useState(true);

  if (items.length === 0) return null;

  return (
    <Card className="w-full max-w-md mx-auto space-y-3 text-left">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-left"
      >
        <span className="text-sm font-bold">Revisão rápida</span>
        {open ? (
          <ChevronUp size={18} className="shrink-0 text-muted" />
        ) : (
          <ChevronDown size={18} className="shrink-0 text-muted" />
        )}
      </button>

      {open && (
        <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {items.map((item) => (
            <li
              key={item.ordem}
              className={`rounded-xl border px-3 py-2 text-xs ${
                item.correta
                  ? "border-[#58cc02]/40 bg-[#58cc02]/10"
                  : "border-red-500/40 bg-red-500/10"
              }`}
            >
              <div className="mb-1 flex items-start gap-2">
                {item.correta ? (
                  <Check size={14} className="mt-0.5 shrink-0 text-[#58cc02]" />
                ) : (
                  <X size={14} className="mt-0.5 shrink-0 text-red-400" />
                )}
                <p className="min-w-0 flex-1 font-medium leading-snug text-foreground">
                  <span className="text-muted">{item.ordem}. </span>
                  {item.enunciado}
                </p>
              </div>
              {item.respostaCorreta && (
                <p className="pl-5 text-[11px] leading-snug text-muted">
                  <span className="font-semibold text-[#58cc02]/90">
                    Resposta correta:{" "}
                  </span>
                  {item.respostaCorreta}
                </p>
              )}
              {!item.correta && item.explicacao && (
                <p className="mt-1 pl-5 text-[11px] leading-snug text-muted/90">
                  {item.explicacao}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

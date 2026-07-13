"use client";

import type { ReactNode } from "react";
import { getPatente, type Patente } from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";

interface PatenteBadgeProps {
  pontos: number;
  isTop3Global?: boolean;
  size?: "sm" | "md" | "lg";
  showPoints?: boolean;
  className?: string;
  /** Se false, não abre popup ao clicar (default: true). */
  interactive?: boolean;
}

export function PatenteBadge({
  pontos,
  isTop3Global = false,
  size = "md",
  showPoints = false,
  className = "",
  interactive = true,
}: PatenteBadgeProps) {
  const patente = getPatente(pontos, isTop3Global);
  const textSize =
    size === "sm" ? "text-xs" : size === "md" ? "text-sm" : "text-base";

  const inner = (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-semibold ${textSize} ${patente.textClass} ${patente.borderClass} ${patente.badgeClass} ${className}`}
    >
      <PatenteIcon patente={patente} size={size} />
      <span>Patente {patente.nome}</span>
      {showPoints && (
        <span className="text-muted font-normal tabular-nums">
          · {pontos.toLocaleString("pt-BR")} PA
        </span>
      )}
    </span>
  );

  if (!interactive) return inner;

  return (
    <PatenteTrigger patente={patente} pontosAtuais={pontos} className="inline-flex">
      {inner}
    </PatenteTrigger>
  );
}

export function PatenteCard({
  pontos,
  isTop3Global = false,
  children,
  className = "",
}: {
  pontos: number;
  isTop3Global?: boolean;
  children?: ReactNode;
  className?: string;
}) {
  const patente = getPatente(pontos, isTop3Global);
  return (
    <div
      className={`rounded-2xl border p-4 ${patente.borderClass} ${patente.cardClass} ${patente.badgeClass} ${className}`}
    >
      {children ?? (
        <PatenteBadge
          pontos={pontos}
          isTop3Global={isTop3Global}
          size="md"
          showPoints
        />
      )}
    </div>
  );
}

/** @deprecated Prefer PatenteTrigger + PatenteDetailModal */
export type { Patente };

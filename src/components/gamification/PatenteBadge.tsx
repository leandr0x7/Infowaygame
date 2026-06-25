"use client";

import type { ReactNode } from "react";
import { Shield, Crown, Flame } from "lucide-react";
import { getPatente, type Patente } from "@/lib/gamification/patentes";

interface PatenteBadgeProps {
  pontos: number;
  isTop3Global?: boolean;
  size?: "sm" | "md" | "lg";
  showPoints?: boolean;
  className?: string;
}

function PatenteIcon({ patente, size }: { patente: Patente; size: "sm" | "md" | "lg" }) {
  const px = size === "sm" ? 14 : size === "md" ? 18 : 22;
  const cls = patente.iconClass;

  if (patente.slug === "desafiante") {
    return <Crown size={px} className={cls} />;
  }
  if (patente.slug === "mestre" || patente.slug === "elite") {
    return <Flame size={px} className={cls} />;
  }
  return <Shield size={px} className={cls} />;
}

export function PatenteBadge({
  pontos,
  isTop3Global = false,
  size = "md",
  showPoints = false,
  className = "",
}: PatenteBadgeProps) {
  const patente = getPatente(pontos, isTop3Global);
  const textSize =
    size === "sm" ? "text-xs" : size === "md" ? "text-sm" : "text-base";

  return (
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

"use client";

import Image from "next/image";
import {
  Award,
  Crown,
  Diamond,
  Flame,
  Gem,
  Medal,
  Sparkles,
  Star,
  type LucideIcon,
} from "lucide-react";
import type { Patente, PatenteFamilia, PatenteSlug } from "@/lib/gamification/patentes";
import { patenteFamiliaIcon } from "@/lib/gamification/patentes";

const ICON_BY_FAMILIA: Record<PatenteFamilia | "desafiante" | "lendario", LucideIcon> = {
  bronze: Medal,
  prata: Award,
  ouro: Star,
  platina: Gem,
  diamante: Diamond,
  mestre: Flame,
  elite: Sparkles,
  desafiante: Crown,
  lendario: Crown,
};

/** Arte por nível (prioridade sobre família). */
const IMAGE_BY_SLUG: Partial<Record<PatenteSlug, string>> = {
  bronze_i: "/patentes/bronze_i.png",
  bronze_ii: "/patentes/bronze_ii.png",
  bronze_iii: "/patentes/bronze_iii.png",
  prata_i: "/patentes/prata_i.png",
  prata_ii: "/patentes/prata_ii.png",
  prata_iii: "/patentes/prata_iii.png",
  ouro_i: "/patentes/ouro_i.png",
  ouro_ii: "/patentes/ouro_ii.png",
  ouro_iii: "/patentes/ouro_iii.png",
  diamante_i: "/patentes/diamante_i.png",
  diamante_ii: "/patentes/diamante_ii.png",
  diamante_iii: "/patentes/diamante_iii.png",
  platina_i: "/patentes/platina_i.png",
  platina_ii: "/patentes/platina_ii.png",
  platina_iii: "/patentes/platina_iii.png",
  mestre_i: "/patentes/mestre_i.png",
  mestre_ii: "/patentes/mestre_ii.png",
  mestre_iii: "/patentes/mestre_iii.png",
  elite_i: "/patentes/elite_i.png",
  elite_ii: "/patentes/elite_ii.png",
  elite_iii: "/patentes/elite_iii.png",
};

/** Ícones customizados por família em `public/patentes/`. */
const IMAGE_BY_FAMILIA: Partial<Record<PatenteFamilia | "desafiante" | "lendario", string>> = {
  desafiante: "/patentes/desafiante.png",
  lendario: "/patentes/lendario.png",
};

const SIZE_PX = { sm: 16, md: 20, lg: 26, xl: 48 } as const;
const IMAGE_SIZE_PX = { sm: 22, md: 28, lg: 36, xl: 96 } as const;

/**
 * Zoom da arte dentro da caixa fixa (object-contain + scale).
 * Famílias com PNG bem “vazado” (mestre/elite/platina) precisam de zoom
 * maior; a caixa NÃO cresce — senão sobra um vão enorme até o rótulo.
 */
const IMAGE_SCALE_BY_FAMILIA: Partial<Record<PatenteFamilia | "desafiante" | "lendario", number>> = {
  lendario: 1.12,
  platina: 1.55,
  mestre: 1.6,
  elite: 1.6,
};

function patenteImageSrc(slug: PatenteSlug): string | undefined {
  return IMAGE_BY_SLUG[slug] ?? IMAGE_BY_FAMILIA[patenteFamiliaIcon(slug)];
}

export function hasPatenteImage(slug: Patente["slug"]): boolean {
  return Boolean(patenteImageSrc(slug));
}

interface PatenteIconProps {
  patente: Patente;
  size?: "sm" | "md" | "lg" | "xl";
  showEmoji?: boolean;
  className?: string;
}

export function PatenteIcon({
  patente,
  size = "md",
  showEmoji = false,
  className = "",
}: PatenteIconProps) {
  const familia = patenteFamiliaIcon(patente.slug);
  const imageSrc = patenteImageSrc(patente.slug);

  if (imageSrc) {
    const px = IMAGE_SIZE_PX[size];
    const scale = IMAGE_SCALE_BY_FAMILIA[familia] ?? 1;
    return (
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden ${className}`}
        style={{ width: px, height: px }}
      >
        <Image
          src={imageSrc}
          alt={patente.nome}
          width={px}
          height={px}
          className="pointer-events-none object-contain"
          style={{
            width: px,
            height: px,
            transform: scale !== 1 ? `scale(${scale})` : undefined,
          }}
          loading="lazy"
          unoptimized
        />
      </span>
    );
  }

  const px = SIZE_PX[size];

  if (showEmoji) {
    return (
      <span
        className={`inline-flex items-center justify-center leading-none ${className}`}
        role="img"
        aria-hidden
        style={{ fontSize: px }}
      >
        {patente.emoji}
      </span>
    );
  }

  const Icon = ICON_BY_FAMILIA[familia];
  return (
    <Icon
      size={px}
      className={`shrink-0 ${patente.iconClass} ${className}`}
      aria-hidden
    />
  );
}

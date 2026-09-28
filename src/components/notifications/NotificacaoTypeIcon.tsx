"use client";

import {
  Bell,
  Coins,
  Flame,
  Medal,
  MessageCircle,
  Moon,
  Rocket,
  Swords,
  Trophy,
  UserPlus,
  Users,
  type AppIcon,
} from "@/lib/icons/game";
import type { TipoNotificacao } from "@/types/database";

const ICON_BY_TIPO: Record<
  TipoNotificacao,
  { Icon: AppIcon; className: string }
> = {
  streak_risco: { Icon: Flame, className: "text-orange-400" },
  inatividade: { Icon: Moon, className: "text-muted" },
  ultrapassagem: { Icon: Swords, className: "text-red-400" },
  subiu_ranking: { Icon: Trophy, className: "text-yellow-400" },
  conquista: { Icon: Medal, className: "text-accent" },
  conquista_moedas: { Icon: Coins, className: "text-yellow-400" },
  generica: { Icon: Bell, className: "text-muted" },
  pedido_amizade: { Icon: UserPlus, className: "text-sky-400" },
  convite_clan: { Icon: Users, className: "text-amber-400" },
  desafio_duelo: { Icon: Swords, className: "text-purple-400" },
  mensagem: { Icon: MessageCircle, className: "text-accent" },
  sistema: { Icon: Rocket, className: "text-accent" },
};

interface NotificacaoTypeIconProps {
  tipo: TipoNotificacao;
  size?: number;
  className?: string;
}

export function NotificacaoTypeIcon({
  tipo,
  size = 28,
  className,
}: NotificacaoTypeIconProps) {
  const { Icon, className: colorClass } =
    ICON_BY_TIPO[tipo] ?? ICON_BY_TIPO.generica;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center leading-none ${className ?? ""}`}
      aria-hidden
    >
      <Icon size={size} className={colorClass} />
    </span>
  );
}

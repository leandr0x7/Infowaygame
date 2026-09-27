"use client";

import { memo, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, GraduationCap, Users, User } from "@/lib/icons/game";
import { ClanNavItem } from "@/components/clan/ClanNavItem";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { useAtividadesBadge } from "@/hooks/useAtividadesBadge";
import { useSounds } from "@/contexts/SoundsContext";
import { getPatente } from "@/lib/gamification/patentes";

const navItems = [
  { href: "/atividades", label: "Atividades", icon: ClipboardList },
  { href: "/aprender", label: "Aprender", icon: GraduationCap },
  { href: "/pratica", label: "Arena", icon: null },
  { href: "/amigos", label: "Amigos", icon: Users },
  { href: "/perfil", label: "Perfil", icon: User },
];

interface BottomNavProps {
  hidden?: boolean;
  pontosArena?: number;
  posicaoArena?: number | null;
}

export const BottomNav = memo(function BottomNav({
  hidden = false,
  pontosArena = 0,
  posicaoArena = null,
}: BottomNavProps) {
  const pathname = usePathname();
  const atividadesConcluidas = useAtividadesBadge();
  const { playTap } = useSounds();

  const patenteArena = getPatente(pontosArena, (posicaoArena ?? 99) <= 3);
  const patenteStyle = {
    "--arena-patente-rgb": patenteArena.glowRgb,
  } as CSSProperties;

  return (
    <nav
      className={`bottom-nav border-t border-surface-border bg-background md:bg-background/95 md:backdrop-blur-md ${
        hidden ? "bottom-nav--hidden" : ""
      }`}
      aria-hidden={hidden}
    >
      <div className="mx-auto flex h-[var(--bottom-nav-height)] max-w-lg items-center justify-around px-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || pathname.startsWith(`${href}/`);
          const showBadge = href === "/atividades" && atividadesConcluidas > 0;
          const isArena = href === "/pratica";

          return (
            <Link
              key={href}
              href={href}
              onClick={() => playTap()}
              tabIndex={hidden ? -1 : undefined}
              aria-label={isArena ? `Arena — ${patenteArena.nome}` : undefined}
              title={isArena ? patenteArena.nome : undefined}
              className={`relative flex min-w-[52px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 sm:min-w-[60px] sm:px-3 ${
                active && !isArena
                  ? "text-foreground"
                  : isArena
                    ? patenteArena.textClass
                    : "text-muted hover:text-foreground/80"
              }`}
            >
              <span
                className={`relative flex h-[26px] w-[26px] items-center justify-center ${
                  isArena ? "arena-nav-icon-glow" : ""
                }`}
                style={isArena ? patenteStyle : undefined}
              >
                {isArena ? (
                  <PatenteIcon patente={patenteArena} size="sm" />
                ) : Icon ? (
                  <Icon
                    size={22}
                    strokeWidth={2.5}
                    className={active ? "text-accent" : ""}
                  />
                ) : null}
                {showBadge && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                    {atividadesConcluidas > 99 ? "99+" : atividadesConcluidas}
                  </span>
                )}
              </span>

              <span className="text-[10px] font-medium leading-none">{label}</span>

              <span
                className={`absolute bottom-1 h-0.5 w-8 rounded-full ${
                  isArena ? "bg-[rgb(var(--arena-patente-rgb))]" : "bg-accent"
                } ${active ? "opacity-100" : "opacity-0"}`}
                style={isArena ? patenteStyle : undefined}
                aria-hidden
              />
            </Link>
          );
        })}
        <ClanNavItem />
      </div>
    </nav>
  );
});

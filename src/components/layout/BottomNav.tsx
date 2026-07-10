"use client";

import { memo, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  GraduationCap,
  Swords,
  Users,
  User,
} from "lucide-react";
import { useAtividadesBadge } from "@/hooks/useAtividadesBadge";
import { useSounds } from "@/contexts/SoundsContext";

const navItems = [
  { href: "/atividades", label: "Atividades", icon: ClipboardList },
  { href: "/aprender", label: "Aprender", icon: GraduationCap },
  { href: "/pratica", label: "Arena", icon: Swords },
  { href: "/amigos", label: "Amigos", icon: Users },
  { href: "/perfil", label: "Perfil", icon: User },
];

interface BottomNavProps {
  hidden?: boolean;
}

export const BottomNav = memo(function BottomNav({ hidden = false }: BottomNavProps) {
  const pathname = usePathname();
  const atividadesConcluidas = useAtividadesBadge();
  const { playTap } = useSounds();
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    setPortalTarget(document.body);
  }, []);

  const nav = (
    <nav
      className={`bottom-nav fixed inset-x-0 bottom-0 z-50 border-t border-surface-border bg-background md:bg-background/95 md:backdrop-blur-md ${
        hidden ? "bottom-nav--hidden" : ""
      }`}
      aria-hidden={hidden}
    >
      <div className="mx-auto flex h-[var(--bottom-nav-height)] max-w-lg items-center justify-around px-2">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active =
            pathname === href || pathname.startsWith(`${href}/`);
          const showBadge = href === "/atividades" && atividadesConcluidas > 0;

          return (
            <Link
              key={href}
              href={href}
              onClick={() => playTap()}
              tabIndex={hidden ? -1 : undefined}
              className={`relative flex min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-3 py-1.5 ${
                active ? "text-foreground" : "text-muted hover:text-foreground/80"
              }`}
            >
              <span className="relative flex h-[22px] w-[22px] items-center justify-center">
                <Icon
                  size={22}
                  strokeWidth={2.5}
                  className={active ? "text-accent" : ""}
                />
                {showBadge && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                    {atividadesConcluidas > 99 ? "99+" : atividadesConcluidas}
                  </span>
                )}
              </span>

              <span className="text-[10px] font-medium leading-none">{label}</span>

              <span
                className={`absolute bottom-1 h-0.5 w-8 rounded-full bg-accent ${
                  active ? "opacity-100" : "opacity-0"
                }`}
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );

  if (portalTarget) {
    return createPortal(nav, portalTarget);
  }

  return nav;
});

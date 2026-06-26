"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  GraduationCap,
  Swords,
  Trophy,
  User,
} from "lucide-react";
import { useAtividadesBadge } from "@/hooks/useAtividadesBadge";
import { useSounds } from "@/contexts/SoundsContext";



const navItems = [

  { href: "/atividades", label: "Atividades", icon: ClipboardList },

  { href: "/aprender", label: "Aprender", icon: GraduationCap },

  { href: "/pratica", label: "Arena", icon: Swords },

  { href: "/ranking", label: "Ranking", icon: Trophy },

  { href: "/perfil", label: "Perfil", icon: User },

];



export function BottomNav() {

  const pathname = usePathname();
  const atividadesConcluidas = useAtividadesBadge();
  const { playTap } = useSounds();



  return (

    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-surface-border bg-background/95 backdrop-blur-md safe-bottom">

      <div className="mx-auto flex max-w-lg items-center justify-around px-2 py-2">

        {navItems.map(({ href, label, icon: Icon }) => {

          const active =

            pathname === href || pathname.startsWith(`${href}/`);

          const showBadge = href === "/atividades" && atividadesConcluidas > 0;

          return (

            <Link

              key={href}

              href={href}

              onClick={() => playTap()}

              className={`relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[60px] ${

                active

                  ? "text-foreground"

                  : "text-muted hover:text-foreground/80"

              }`}

            >

              <span className="relative">
                <Icon

                  size={22}

                  strokeWidth={active ? 2.5 : 2}

                  className={active ? "text-accent" : ""}

                />
                {showBadge && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                    {atividadesConcluidas > 99 ? "99+" : atividadesConcluidas}
                  </span>
                )}
              </span>

              <span className="text-[10px] font-medium">{label}</span>

              {active && (

                <span className="absolute bottom-1 w-8 h-0.5 bg-accent rounded-full" />

              )}

            </Link>

          );

        })}

      </div>

    </nav>

  );

}


"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  ChevronLeft,
  ClipboardList,
  Gamepad2,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldCheck,
  Bell,
  Gift,
  Users2,
  X,
  type LucideIcon,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { signOutAndGoLogin } from "@/lib/auth/sign-out-client";

const SIDEBAR_COLLAPSED_KEY = "infoplay-panel-sidebar-collapsed";

/** Chaves serializáveis — layouts Server não podem passar componentes Lucide. */
export type PanelNavIconKey =
  | "dashboard"
  | "clipboard"
  | "users"
  | "book"
  | "gamepad"
  | "layers"
  | "graduation"
  | "key"
  | "shield"
  | "settings"
  | "bell"
  | "gift";

const PANEL_ICONS: Record<PanelNavIconKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  clipboard: ClipboardList,
  users: Users2,
  book: BookOpen,
  gamepad: Gamepad2,
  layers: Layers,
  graduation: GraduationCap,
  key: KeyRound,
  shield: ShieldCheck,
  settings: Settings,
  bell: Bell,
  gift: Gift,
};

export interface PanelNavItem {
  href: string;
  label: string;
  icon?: PanelNavIconKey;
  /** Marca visualmente o item como destaque (ex.: Super Painel). */
  highlight?: boolean;
  exact?: boolean;
}

export interface PanelSidebarLayoutProps {
  /** Ex.: "InfoPlay" */
  brand: string;
  /** Ex.: "Gestor de Educação" */
  title: string;
  subtitle?: string;
  /** Selo curto exibido ao lado do título (ex.: "Painel Dev"). */
  badge?: string;
  items: PanelNavItem[];
  /** Links extras exibidos ao final da sidebar (ex.: "Ir para o jogo"). */
  footerItems?: PanelNavItem[];
  signOutHref?: string;
  children: ReactNode;
}

/**
 * Layout compartilhado para painéis administrativos (Gestor, Professor, Painel Dev).
 * Desktop: sidebar fixa à esquerda. Mobile: menu lateral (drawer) acionado por hambúrguer.
 */
export function PanelSidebarLayout({
  brand,
  title,
  subtitle,
  badge,
  items,
  footerItems,
  signOutHref = "/auth/signout",
  children,
}: PanelSidebarLayoutProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "true") {
      setCollapsed(true);
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      return next;
    });
  }

  // Fecha o drawer automaticamente ao navegar para outra rota. Ajuste de
  // estado durante a renderização (não em efeito) evita re-renders em cascata.
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  // Evita scroll do body por trás do drawer aberto no mobile.
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  function isActive(item: PanelNavItem) {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const navContent = (
    <>
      <div className="px-5 pt-5 pb-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-accent">
          {brand}
        </p>
        <h1 className="font-bold text-lg leading-tight mt-0.5">{title}</h1>
        {subtitle && <p className="text-xs text-muted mt-1 truncate">{subtitle}</p>}
        {badge && (
          <span className="mt-2 inline-flex rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 text-[11px] font-bold text-accent">
            {badge}
          </span>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {items.map((item) => {
          const active = isActive(item);
          const Icon = item.icon ? PANEL_ICONS[item.icon] : null;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-accent/15 text-accent"
                  : item.highlight
                    ? "text-accent hover:bg-accent/10"
                    : "text-foreground/80 hover:bg-surface-border/60 hover:text-foreground"
              }`}
            >
              {Icon && <Icon size={18} className="shrink-0" />}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-surface-border px-3 py-3 space-y-1">
        {footerItems?.map((item) => {
          const Icon = item.icon ? PANEL_ICONS[item.icon] : null;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                item.highlight
                  ? "text-accent hover:bg-accent/10"
                  : "text-muted hover:bg-surface-border/60 hover:text-foreground"
              }`}
            >
              {Icon && <Icon size={18} className="shrink-0" />}
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted transition-colors hover:bg-surface-border/60 hover:text-foreground"
        >
          Sair
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background md:flex">
      {/* Barra superior — somente mobile */}
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-surface-border bg-background px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
          className="shrink-0 rounded-lg p-2 -ml-2 text-foreground hover:bg-surface-elevated"
        >
          <Menu size={22} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-wide text-accent leading-none">
            {brand}
          </p>
          <p className="font-semibold text-sm leading-tight truncate">{title}</p>
        </div>
      </header>

      {/* Overlay do drawer — somente mobile */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      {/* Sidebar: drawer no mobile, fixa no desktop (recolhível) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-surface-border bg-surface-elevated transition-transform duration-200 md:sticky md:top-0 md:z-auto md:h-screen md:w-64 md:max-w-none md:shrink-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "md:hidden" : "md:translate-x-0"}`}
      >
        <div className="flex items-center justify-end px-3 pt-3">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Fechar menu"
            className="rounded-lg p-2 text-muted hover:bg-surface-border/60 hover:text-foreground md:hidden"
          >
            <X size={20} />
          </button>
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-label="Recolher menu"
            className="hidden rounded-lg p-2 text-muted hover:bg-surface-border/60 hover:text-foreground md:inline-flex"
          >
            <ChevronLeft size={20} />
          </button>
        </div>
        <div className="flex flex-1 flex-col overflow-y-auto">{navContent}</div>
      </aside>

      <main className="flex-1 min-w-0">
        {collapsed && (
          <div className="sticky top-0 z-20 hidden border-b border-surface-border bg-background px-4 py-3 md:block">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label="Abrir menu"
              className="rounded-lg p-2 -ml-2 text-foreground hover:bg-surface-elevated"
            >
              <Menu size={22} />
            </button>
          </div>
        )}
        <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
      </main>

      <ConfirmDialog
        open={logoutOpen}
        title="Sair do painel?"
        message="Tem certeza que deseja sair? Você precisará fazer login novamente."
        confirmLabel="Sair"
        cancelLabel="Continuar"
        loading={loggingOut}
        onCancel={() => {
          if (!loggingOut) setLogoutOpen(false);
        }}
        onConfirm={() => {
          setLoggingOut(true);
          if (signOutHref && signOutHref !== "/auth/signout") {
            window.location.href = signOutHref;
            return;
          }
          void signOutAndGoLogin();
        }}
      />
    </div>
  );
}

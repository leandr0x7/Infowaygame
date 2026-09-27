"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Rocket,
  TreasureMap,
  Trophy,
  Users,
  type AppIcon,
} from "@/lib/icons/game";
import {
  readPageSession,
  useMainScrollMemory,
  writePageSession,
} from "@/lib/page-session";
import { springBounce } from "@/lib/motion/presets";
import { useClan } from "@/hooks/useClan";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import { ClanCreatePanel } from "@/components/clan/ClanCreatePanel";
import { ClanExplorePanel } from "@/components/clan/ClanExplorePanel";
import { ClanRankingPanel } from "@/components/clan/ClanRankingPanel";
import { ClanMyPanel } from "@/components/clan/ClanMyPanel";

type ClanTab = "meu" | "explorar" | "ranking" | "criar";

function isClanTab(value: string | null): value is ClanTab {
  return (
    value === "meu" ||
    value === "explorar" ||
    value === "ranking" ||
    value === "criar"
  );
}

function Tile({
  active,
  icon: Icon,
  label,
  subtitle,
  accent,
  onClick,
}: {
  active: boolean;
  icon: AppIcon;
  label: string;
  subtitle: string;
  accent: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative min-h-[6.5rem] overflow-hidden rounded-2xl border-2 p-3 text-left transition ${
        active
          ? `${accent} scale-[1.01] shadow-lg`
          : "border-surface-border bg-surface-elevated/70 hover:border-accent/40"
      }`}
    >
      <Icon
        size={26}
        className={active ? "text-foreground" : "text-muted"}
      />
      <p className="mt-2 text-sm font-black leading-tight">{label}</p>
      <p className="mt-0.5 text-[11px] leading-snug text-muted">{subtitle}</p>
    </button>
  );
}

export function ClanHub() {
  useMainScrollMemory("cla");
  const { data, loading, erro, refresh, temClan } = useClan();
  const [tab, setTab] = useState<ClanTab>(() => {
    const saved = readPageSession<string>("cla-tab");
    return isClanTab(saved) ? saved : "explorar";
  });

  useEffect(() => {
    if (loading) return;
    const saved = readPageSession<string>("cla-tab");
    if (!isClanTab(saved)) {
      setTab(temClan ? "meu" : "explorar");
    }
  }, [loading, temClan]);

  const activeTab: ClanTab = temClan
    ? tab === "criar"
      ? "meu"
      : tab
    : tab === "meu"
      ? "explorar"
      : tab;

  function go(next: ClanTab) {
    setTab(next);
    writePageSession("cla-tab", next);
  }

  function handleCreated() {
    void refresh();
    go("meu");
  }

  function handleLeft() {
    void refresh();
    go("explorar");
  }

  const clan = data?.clan ?? null;

  return (
    <div className="space-y-4 py-2">
      <div className="overflow-hidden rounded-2xl border-2 border-violet-400/40 bg-gradient-to-br from-violet-600/30 via-fuchsia-600/10 to-surface-elevated p-4">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-violet-200">
          Guerra da escola
        </p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight">
          <Users className="text-violet-300" size={26} />
          Clãs
        </h1>
        <p className="mt-1 text-sm text-foreground/75">
          Monte seu time e some pontos em duelos contra outros clãs.
        </p>
      </div>

      {loading && !data ? (
        <p className="text-sm text-muted">Carregando…</p>
      ) : (
        <>
          {erro && <p className="text-xs text-red-400">{erro}</p>}

          {temClan && clan ? (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={springBounce}
              onClick={() => go("meu")}
              className={`flex w-full items-center gap-3 overflow-hidden rounded-2xl border-2 p-3 text-left transition ${
                activeTab === "meu"
                  ? "border-amber-400/70 bg-gradient-to-br from-amber-500/25 to-surface-elevated shadow-[0_8px_24px_-8px_rgba(251,191,36,0.45)]"
                  : "border-surface-border bg-surface-elevated/80 hover:border-amber-400/40"
              }`}
            >
              <ClanAvatar url={clan.avatar_url} tag={clan.tag} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-wide text-amber-200">
                  Seu clã
                </p>
                <p className="truncate text-lg font-black">
                  {clan.nome}{" "}
                  <span className="text-muted">[{clan.tag}]</span>
                </p>
                <p className="text-xs text-muted">
                  {clan.membros_total}/{clan.max_membros} membros ·{" "}
                  {clan.pontos_temporada} pts
                </p>
              </div>
              <span className="rounded-full bg-[#58cc02] px-2.5 py-1 text-[10px] font-black uppercase text-[#0f1a08]">
                {activeTab === "meu" ? "Aberto" : "Abrir"}
              </span>
            </motion.button>
          ) : (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={springBounce}
              onClick={() => go("criar")}
              className={`flex w-full items-center gap-3 overflow-hidden rounded-2xl border-2 p-3 text-left transition ${
                activeTab === "criar"
                  ? "border-[#58cc02]/80 bg-gradient-to-br from-[#58cc02]/25 to-surface-elevated shadow-[0_8px_24px_-8px_rgba(88,204,2,0.5)]"
                  : "border-surface-border bg-surface-elevated/80 hover:border-[#58cc02]/50"
              }`}
            >
              <span className="flex size-[72px] shrink-0 items-center justify-center rounded-xl border border-[#58cc02]/40 bg-[#58cc02]/15">
                <Rocket size={32} className="text-[#58cc02]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-wide text-[#9be15d]">
                  Começar
                </p>
                <p className="text-lg font-black">Criar meu clã</p>
                <p className="text-xs text-muted">
                  Você vira líder · até 50 membros
                </p>
              </div>
              <span className="rounded-full bg-[#58cc02] px-2.5 py-1 text-[10px] font-black uppercase text-[#0f1a08]">
                {activeTab === "criar" ? "Aberto" : "Abrir"}
              </span>
            </motion.button>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Tile
              active={activeTab === "explorar"}
              icon={TreasureMap}
              label="Explorar"
              subtitle="Achar e entrar num clã"
              accent="border-sky-400/70 bg-gradient-to-br from-sky-500/20 to-surface-elevated"
              onClick={() => go("explorar")}
            />
            <Tile
              active={activeTab === "ranking"}
              icon={Trophy}
              label="Ranking"
              subtitle="Quem está no topo"
              accent="border-yellow-400/70 bg-gradient-to-br from-yellow-500/20 to-surface-elevated"
              onClick={() => go("ranking")}
            />
          </div>

          <div className="space-y-3">
            {activeTab === "meu" && data?.clan && (
              <ClanMyPanel
                data={data}
                onRefresh={() => void refresh()}
                onLeft={handleLeft}
              />
            )}

            {activeTab === "explorar" && (
              <ClanExplorePanel
                semClan={!temClan}
                onChanged={() => void refresh()}
              />
            )}

            {activeTab === "ranking" && <ClanRankingPanel meuClanId={clan?.id} />}

            {activeTab === "criar" && !temClan && (
              <ClanCreatePanel onCreated={handleCreated} />
            )}
          </div>
        </>
      )}
    </div>
  );
}

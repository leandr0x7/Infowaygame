"use client";

import { useState } from "react";
import {
  readPageSession,
  useMainScrollMemory,
  writePageSession,
} from "@/lib/page-session";
import { Users } from "@/lib/icons/game";
import { useClan } from "@/hooks/useClan";
import { ClanCreatePanel } from "@/components/clan/ClanCreatePanel";
import { ClanExplorePanel } from "@/components/clan/ClanExplorePanel";
import { ClanRankingPanel } from "@/components/clan/ClanRankingPanel";
import { ClanMyPanel } from "@/components/clan/ClanMyPanel";

type ClanTab = "meu" | "explorar" | "ranking" | "criar";

const TAB_BASE: { key: ClanTab; label: string }[] = [
  { key: "meu", label: "Meu clã" },
  { key: "explorar", label: "Explorar" },
  { key: "ranking", label: "Ranking" },
  { key: "criar", label: "Criar" },
];

export function ClanHub() {
  useMainScrollMemory("cla");
  const { data, loading, erro, refresh, temClan } = useClan();
  const [tab, setTab] = useState<ClanTab>(() => {
    const saved = readPageSession<ClanTab>("cla-tab");
    return saved === "meu" ||
      saved === "explorar" ||
      saved === "ranking" ||
      saved === "criar"
      ? saved
      : "explorar";
  });

  const tabs = TAB_BASE.filter((t) => {
    if (t.key === "criar" && temClan) return false;
    if (t.key === "meu" && !temClan) return false;
    return true;
  });

  const activeTab = tabs.some((t) => t.key === tab)
    ? tab
    : (tabs[0]?.key ?? "explorar");

  function handleCreated() {
    void refresh();
    setTab("meu");
  }

  function handleLeft() {
    void refresh();
    setTab("explorar");
  }

  return (
    <div className="space-y-4 py-2">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Users className="text-accent" size={22} /> Clãs
        </h1>
        <p className="mt-1 text-sm text-muted">
          Crie ou entre em um clã da escola. Pontos vêm de vitórias em duelos contra outros
          clãs.
        </p>
      </div>

      {!loading && !temClan && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("criar")}
            className="rounded-xl bg-accent px-4 py-2 text-xs font-bold text-white hover:bg-accent/90"
          >
            Criar clã
          </button>
          <button
            type="button"
            onClick={() => setTab("explorar")}
            className="rounded-xl border border-surface-border bg-background/40 px-4 py-2 text-xs font-bold text-foreground hover:border-accent/40"
          >
            Ver clãs
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              writePageSession("cla-tab", t.key);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              activeTab === t.key
                ? "bg-accent text-white"
                : "bg-surface-border/50 text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && !data ? (
        <p className="text-sm text-muted">Carregando…</p>
      ) : (
        <>
          {erro && <p className="text-xs text-red-400">{erro}</p>}

          {activeTab === "meu" && data?.clan && (
            <ClanMyPanel data={data} onRefresh={() => void refresh()} onLeft={handleLeft} />
          )}

          {activeTab === "explorar" && (
            <ClanExplorePanel semClan={!temClan} onChanged={() => void refresh()} />
          )}

          {activeTab === "ranking" && <ClanRankingPanel />}

          {activeTab === "criar" && !temClan && (
            <ClanCreatePanel onCreated={handleCreated} />
          )}
        </>
      )}
    </div>
  );
}

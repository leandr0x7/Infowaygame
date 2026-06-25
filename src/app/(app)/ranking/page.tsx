"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Crown, ThumbsUp, Users, Globe } from "lucide-react";
import { useLeaderboard, type RankingScope } from "@/hooks/useLeaderboard";
import { LeaderboardList } from "@/components/ranking/LeaderboardList";
import { Card } from "@/components/ui/Card";
import { formatTurma } from "@/lib/data/turma";
import type { Turma } from "@/types/database";

export default function RankingPage() {
  const [userId, setUserId] = useState<string>();
  const [turmaId, setTurmaId] = useState<string | null>(null);
  const [turma, setTurma] = useState<Turma | null>(null);
  const [scope, setScope] = useState<RankingScope>("turma");
  const supabase = createClient();
  const { entries, loading, myPosition } = useLeaderboard(
    userId,
    scope,
    turmaId
  );

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("turma_id")
        .eq("id", user.id)
        .single();

      const tId = profile?.turma_id ?? null;
      setTurmaId(tId);
      if (tId) {
        const { data: t } = await supabase
          .from("turmas")
          .select("*")
          .eq("id", tId)
          .single();
        setTurma((t as Turma) ?? null);
      } else {
        setScope("global");
      }
    }
    load();
  }, [supabase]);

  const relegationFrom =
    entries.length >= 10 ? Math.ceil(entries.length * 0.8) : undefined;
  const isTop = myPosition?.posicao === 1;

  const tabs: { key: RankingScope; label: string; icon: typeof Users }[] = [
    { key: "turma", label: "Minha turma", icon: Users },
    { key: "global", label: "Global", icon: Globe },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold">Ranking Aprender</h1>
        <p className="text-sm text-muted">
          XP semanal de quiz e trilhas — separado da Arena mensal.
        </p>
        {turma && (
          <p className="text-sm text-muted mt-0.5">{formatTurma(turma)}</p>
        )}
      </div>

      <div className="flex gap-2 rounded-xl bg-surface-elevated border border-surface-border p-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = scope === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setScope(t.key)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold transition-colors ${
                active
                  ? "bg-accent text-white"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              {t.label}
            </button>
          );
        })}
      </div>

      {myPosition && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card
            className={`text-center py-6 ${
              isTop ? "border-yellow-400/50 bg-yellow-400/10" : ""
            }`}
          >
            {isTop ? (
              <Crown size={48} className="mx-auto text-yellow-400 mb-3" />
            ) : (
              <ThumbsUp size={48} className="mx-auto text-accent mb-3" />
            )}
            <h2 className="text-lg font-bold mb-1">
              {isTop ? "Você está no topo! 👑" : "Continue assim!"}
            </h2>
            <p className="text-sm text-muted">
              Você está em{" "}
              <span className="text-accent font-bold">
                #{myPosition.posicao}
              </span>{" "}
              de {entries.length} esta semana com{" "}
              <span className="text-accent font-bold">
                {myPosition.xp_semana} XP
              </span>
            </p>
          </Card>
        </motion.div>
      )}

      <Card className="p-2">
        <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
          {scope === "turma" ? "Turma" : "Global"} — XP Aprender (semana)
        </p>
        {loading ? (
          <p className="text-center text-muted py-8">Carregando...</p>
        ) : entries.length === 0 ? (
          <p className="text-center text-muted py-8">
            {scope === "turma" && !turmaId
              ? "Você ainda não está em uma turma."
              : "Nenhum aluno no ranking ainda. Complete um quiz para aparecer!"}
          </p>
        ) : (
          <LeaderboardList
            entries={entries}
            currentUserId={userId}
            relegationFrom={relegationFrom}
          />
        )}
      </Card>
    </div>
  );
}

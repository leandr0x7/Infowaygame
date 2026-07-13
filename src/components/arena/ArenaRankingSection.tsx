"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Crown, ThumbsUp, Calendar } from "@/lib/icons/game";
import { useArenaLeaderboard } from "@/hooks/useArenaLeaderboard";
import { useArenaRanking } from "@/hooks/useArenaRanking";
import type { RankingScope } from "@/hooks/useLeaderboard";
import { ArenaLeaderboardList } from "@/components/ranking/ArenaLeaderboardList";
import { Card } from "@/components/ui/Card";
import { hasTurmaIdentity } from "@/lib/data/turma-match";
import { PatentesRankingTable } from "@/components/gamification/PatentesRankingTable";
import { getPatente } from "@/lib/gamification/patentes";
import type { Profile, Turma } from "@/types/database";

type RankingTab = RankingScope | "patentes";

const SCOPE_TABS: { key: RankingTab; label: string }[] = [
  { key: "global", label: "Global" },
  { key: "turma", label: "Minha turma" },
  { key: "patentes", label: "Patentes" },
];

export function ArenaRankingSection() {
  const [userId, setUserId] = useState<string>();
  const [tab, setTab] = useState<RankingTab>("global");
  const [hasTurma, setHasTurma] = useState(false);
  const [meuAlunoIds, setMeuAlunoIds] = useState<Set<string>>(new Set());
  const supabase = createClient();

  const scope: RankingScope = tab === "turma" ? "turma" : "global";
  const {
    entries: arenaEntries,
    loading: arenaLoading,
    myPosition: myArenaPosition,
  } = useArenaLeaderboard(userId, scope);
  const { data: arenaMeta, loading: arenaMetaLoading } = useArenaRanking();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("dia_semana, turno, professor_nome, turma_id")
        .eq("id", user.id)
        .maybeSingle();

      let turma: Turma | null = null;
      if (profile?.turma_id) {
        const { data: t } = await supabase
          .from("turmas")
          .select("dia_semana, turno, professor_nome")
          .eq("id", profile.turma_id)
          .maybeSingle();
        turma = (t as Turma | null) ?? null;
      }

      setHasTurma(hasTurmaIdentity(profile as Profile, turma));

      const { data: roleRow } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (roleRow?.role === "teacher" || roleRow?.role === "admin") {
        const { data: alunos } = await supabase.rpc("listar_alunos_do_professor");
        const ids = Array.isArray(alunos)
          ? alunos.filter((id): id is string => typeof id === "string")
          : [];
        setMeuAlunoIds(new Set(ids));
      }
    }
    load();
  }, [supabase]);

  const isTopArena = myArenaPosition?.posicao === 1;
  const temporada = arenaMeta?.temporada;
  const diasRestantes = temporada?.dias_restantes ?? 0;
  const scopeLabel = tab === "global" ? "Global" : "Minha turma";
  const patenteAtual = getPatente(
    arenaMeta?.pontos_temporada ?? 0,
    (arenaMeta?.posicao ?? 99) <= 3
  );

  return (
    <section id="ranking" className="space-y-4 scroll-mt-4">
      <div>
        <h2 className="text-lg font-bold">Ranking Arena</h2>
        <p className="text-sm text-muted">
          Pontos de Arena (PA) — global, turma e tabela de patentes.
        </p>
      </div>

      <div className="flex rounded-xl bg-surface-elevated border border-surface-border p-1">
        {SCOPE_TABS.map((item) => {
          const disabled = item.key === "turma" && !hasTurma;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              disabled={disabled}
              onClick={() => setTab(item.key)}
              className={`flex flex-1 items-center justify-center rounded-lg py-2 text-sm font-semibold transition-colors ${
                active
                  ? "bg-accent text-white"
                  : disabled
                    ? "text-muted/40 cursor-not-allowed"
                    : "text-muted hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "patentes" ? (
        <PatentesRankingTable
          patenteAtual={patenteAtual}
          pontosAtuais={arenaMeta?.pontos_temporada ?? 0}
        />
      ) : (
        <>
          {tab === "turma" && !hasTurma && (
            <p className="text-sm text-muted text-center">
              Você ainda não tem turma vinculada. O ranking global está disponível.
            </p>
          )}

          {temporada && (
            <Card className="flex items-center gap-3 py-3 px-4 bg-surface-elevated">
              <Calendar size={20} className="text-accent shrink-0" />
              <div className="text-sm">
                <p className="font-semibold">Temporada {temporada.slug}</p>
                <p className="text-muted text-xs">
                  {diasRestantes === 0
                    ? "Último dia da temporada"
                    : `${diasRestantes} dia${diasRestantes !== 1 ? "s" : ""} restante${diasRestantes !== 1 ? "s" : ""}`}
                </p>
              </div>
            </Card>
          )}

          {myArenaPosition && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card
                className={`text-center py-6 ${
                  isTopArena ? "border-yellow-400/50 bg-yellow-400/10" : ""
                }`}
              >
                {isTopArena ? (
                  <Crown size={48} className="mx-auto text-yellow-400 mb-3" />
                ) : (
                  <ThumbsUp size={48} className="mx-auto text-accent mb-3" />
                )}
                <h3 className="text-lg font-bold mb-1">
                  {isTopArena ? "Você lidera a Arena! 👑" : "Continue competindo!"}
                </h3>
                <p className="text-sm text-muted">
                  Você está em{" "}
                  <span className="text-accent font-bold">#{myArenaPosition.posicao}</span> de{" "}
                  {arenaEntries.length} com{" "}
                  <span className="text-accent font-bold">
                    {myArenaPosition.pontos_temporada} PA
                  </span>
                  {tab === "turma" && <span className="text-muted"> na sua turma</span>}
                </p>
              </Card>
            </motion.div>
          )}

          <Card className="p-2">
            <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
              {scopeLabel} — Arena acumulativa (PA)
            </p>
            {arenaMetaLoading || arenaLoading ? (
              <p className="text-center text-muted py-8">Carregando...</p>
            ) : !arenaMeta?.ativa ? (
              <p className="text-center text-muted py-8">
                Nenhuma temporada Arena ativa no momento.
              </p>
            ) : tab === "turma" && !hasTurma ? (
              <p className="text-center text-muted py-8">
                Vincule sua turma no cadastro para ver o ranking da sua turma.
              </p>
            ) : arenaEntries.length === 0 ? (
              <p className="text-center text-muted py-8">
                Nenhum aluno encontrado neste ranking.
              </p>
            ) : (
              <ArenaLeaderboardList
                entries={arenaEntries}
                currentUserId={userId}
                meuAlunoIds={meuAlunoIds.size > 0 ? meuAlunoIds : undefined}
              />
            )}
          </Card>
        </>
      )}
    </section>
  );
}

"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Crown, ThumbsUp } from "@/lib/icons/game";
import { useArenaLeaderboard } from "@/hooks/useArenaLeaderboard";
import type { ArenaLeaderboardEntry } from "@/hooks/useArenaLeaderboard";
import { useArenaRanking } from "@/hooks/useArenaRanking";
import { useAmigos } from "@/hooks/useAmigos";
import type { RankingScope } from "@/hooks/useLeaderboard";
import { ArenaLeaderboardList } from "@/components/ranking/ArenaLeaderboardList";
import { Card } from "@/components/ui/Card";
import { hasTurmaIdentity } from "@/lib/data/turma-match";
import { PatentesRankingTable } from "@/components/gamification/PatentesRankingTable";
import { getPatente } from "@/lib/gamification/patentes";
import type { Profile, Turma } from "@/types/database";

type RankingTab = RankingScope | "patentes" | "amigos";

export function ArenaRankingSection() {
  const [userId, setUserId] = useState<string>();
  const [meuUsername, setMeuUsername] = useState("");
  const [meuAvatar, setMeuAvatar] = useState<string | null>(null);
  const [meuRole, setMeuRole] = useState<string | null>(null);
  const [tab, setTab] = useState<RankingTab>("global");
  const [hasTurma, setHasTurma] = useState(false);
  const [meuAlunoIds, setMeuAlunoIds] = useState<Set<string>>(new Set());
  const supabase = createClient();

  const isProfessor =
    meuRole === "teacher" || meuRole === "admin";
  const turmaTabLabel = isProfessor ? "Meus alunos" : "Minha turma";

  const scopeTabs: { key: RankingTab; label: string }[] = [
    { key: "global", label: "Global" },
    { key: "turma", label: turmaTabLabel },
    { key: "amigos", label: "Amigos" },
    { key: "patentes", label: "Patentes" },
  ];

  const scope: RankingScope = tab === "turma" ? "turma" : "global";
  const {
    entries: arenaEntries,
    loading: arenaLoading,
    myPosition: myArenaPosition,
  } = useArenaLeaderboard(userId, scope);
  const { data: arenaMeta, loading: arenaMetaLoading } = useArenaRanking();
  const { amigos, loading: amigosLoading } = useAmigos();

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("dia_semana, turno, professor_nome, turma_id, username, avatar_url, role")
        .eq("id", user.id)
        .maybeSingle();

      if (profile) {
        setMeuUsername(profile.username ?? "");
        setMeuAvatar(profile.avatar_url ?? null);
        setMeuRole(profile.role ?? null);
      }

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

      if (profile?.role === "teacher" || profile?.role === "admin") {
        const { data: alunos } = await supabase.rpc("listar_alunos_do_professor");
        const ids = Array.isArray(alunos)
          ? alunos.filter((id): id is string => typeof id === "string")
          : [];
        setMeuAlunoIds(new Set(ids));
      }
    }
    load();
  }, [supabase]);

  const amigosEntries: ArenaLeaderboardEntry[] = useMemo(() => {
    const rows: ArenaLeaderboardEntry[] = amigos.map((a) => ({
      posicao: 0,
      profile_id: a.id,
      username: a.username,
      display_name: a.display_name,
      avatar_url: a.avatar_url,
      pontos_temporada: a.pontos_temporada,
      patente_slug: null,
      eu: false,
      role: a.role ?? null,
    }));

    if (userId) {
      rows.push({
        posicao: 0,
        profile_id: userId,
        username: meuUsername,
        display_name: meuUsername,
        avatar_url: meuAvatar,
        pontos_temporada: arenaMeta?.pontos_temporada ?? 0,
        patente_slug: null,
        eu: true,
        role: meuRole,
      });
    }

    rows.sort((a, b) => b.pontos_temporada - a.pontos_temporada);
    return rows.map((r, i) => ({ ...r, posicao: i + 1 }));
  }, [amigos, userId, meuUsername, meuAvatar, meuRole, arenaMeta?.pontos_temporada]);

  const scopeLabel =
    tab === "global"
      ? "Global"
      : tab === "turma"
        ? turmaTabLabel
        : "Amigos";
  const patenteAtual = getPatente(
    arenaMeta?.pontos_temporada ?? 0,
    (arenaMeta?.posicao ?? 99) <= 3
  );

  const listEntries = tab === "amigos" ? amigosEntries : arenaEntries;
  const listLoading =
    tab === "amigos"
      ? amigosLoading || arenaMetaLoading
      : arenaMetaLoading || arenaLoading;
  const myAmigosPosition = amigosEntries.find((e) => e.profile_id === userId);
  const myPositionCard =
    tab === "amigos" ? myAmigosPosition : myArenaPosition;

  const turmaTabDisponivel = isProfessor || hasTurma;

  return (
    <section id="ranking" className="space-y-4 scroll-mt-4">
      <div>
        <h2 className="text-lg font-bold">Ranking Arena</h2>
        <p className="text-sm text-muted">
          Pontos de Arena (PA) — global, patentes, amigos
          {isProfessor ? " e seus alunos" : " e turma"}.
        </p>
      </div>

      <div className="flex rounded-xl bg-surface-elevated border border-surface-border p-1 overflow-x-auto">
        {scopeTabs.map((item) => {
          const disabled = item.key === "turma" && !turmaTabDisponivel;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              disabled={disabled}
              onClick={() => setTab(item.key)}
              className={`flex flex-1 min-w-[4.5rem] items-center justify-center rounded-lg py-2 px-1 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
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
          {tab === "turma" && !turmaTabDisponivel && (
            <p className="text-sm text-muted text-center">
              Você ainda não tem turma vinculada. O ranking global está disponível.
            </p>
          )}

          {myPositionCard && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <Card
                className={`text-center py-6 ${
                  myPositionCard.posicao === 1
                    ? "border-yellow-400/50 bg-yellow-400/10"
                    : ""
                }`}
              >
                {myPositionCard.posicao === 1 ? (
                  <Crown size={48} className="mx-auto text-yellow-400 mb-3" />
                ) : (
                  <ThumbsUp size={48} className="mx-auto text-accent mb-3" />
                )}
                <h3 className="text-lg font-bold mb-1">
                  {myPositionCard.posicao === 1
                    ? tab === "amigos"
                      ? "Você lidera entre amigos! 👑"
                      : "Você lidera a Arena! 👑"
                    : "Continue competindo!"}
                </h3>
                <p className="text-sm text-muted">
                  Você está em{" "}
                  <span className="text-accent font-bold">#{myPositionCard.posicao}</span> de{" "}
                  {listEntries.length} com{" "}
                  <span className="text-accent font-bold">
                    {myPositionCard.pontos_temporada} PA
                  </span>
                  {tab === "turma" && (
                    <span className="text-muted">
                      {isProfessor ? " entre seus alunos" : " na sua turma"}
                    </span>
                  )}
                  {tab === "amigos" && <span className="text-muted"> entre amigos</span>}
                </p>
              </Card>
            </motion.div>
          )}

          <Card className="p-2">
            <p className="px-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
              {scopeLabel} — Pontos de Arena (PA)
            </p>
            {listLoading ? (
              <p className="text-center text-muted py-8">Carregando...</p>
            ) : !arenaMeta?.ativa && tab !== "amigos" ? (
              <p className="text-center text-muted py-8">
                Nenhuma temporada Arena ativa no momento.
              </p>
            ) : tab === "turma" && !turmaTabDisponivel ? (
              <p className="text-center text-muted py-8">
                Vincule sua turma no cadastro para ver o ranking da sua turma.
              </p>
            ) : tab === "amigos" && amigos.length === 0 && !userId ? (
              <p className="text-center text-muted py-8">
                Adicione amigos para comparar pontos aqui.
              </p>
            ) : listEntries.length === 0 ? (
              <p className="text-center text-muted py-8">
                {tab === "amigos"
                  ? "Adicione amigos para ver o ranking entre vocês."
                  : isProfessor && tab === "turma"
                    ? "Nenhum aluno vinculado ao seu nome ainda."
                    : "Nenhum aluno encontrado neste ranking."}
              </p>
            ) : (
              <ArenaLeaderboardList
                entries={listEntries}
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

"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Crown, ThumbsUp } from "@/lib/icons/game";
import { useArenaLeaderboard } from "@/hooks/useArenaLeaderboard";
import type { ArenaLeaderboardEntry } from "@/hooks/useArenaLeaderboard";
import type { ArenaRankingState } from "@/hooks/useArenaRanking";
import { useAmigos } from "@/hooks/useAmigos";
import { rankingHashAtivo, useInViewOnce } from "@/hooks/useInViewOnce";
import type { RankingScope } from "@/hooks/useLeaderboard";
import { useMainScrollMemory } from "@/lib/page-session";
import {
  patchRankingUi,
  readRankingUi,
  type RankingTab,
} from "@/lib/ranking/ranking-ui";
import { ArenaLeaderboardList } from "@/components/ranking/ArenaLeaderboardList";
import { Card } from "@/components/ui/Card";
import { hasTurmaIdentity } from "@/lib/data/turma-match";
import { PatentesRankingTable } from "@/components/gamification/PatentesRankingTable";
import { getPatente } from "@/lib/gamification/patentes";
import {
  professorListarMinhasTurmas,
  type ProfessorLiberarTurma,
} from "@/lib/data/professor-liberar";
import {
  entryMatchesTurma,
  labelTurmaFromId,
  labelTurmaRanking,
  rerankArenaEntries,
  turmaGroupKey,
} from "@/lib/ranking/professor-turmas";
import type { Profile, Turma } from "@/types/database";

export function ArenaRankingSection({
  ranking: arenaMeta,
  rankingLoading: arenaMetaLoading = false,
}: {
  ranking?: ArenaRankingState | null;
  rankingLoading?: boolean;
} = {}) {
  const [userId, setUserId] = useState<string>();
  const [meuUsername, setMeuUsername] = useState("");
  const [meuAvatar, setMeuAvatar] = useState<string | null>(null);
  const [meuRole, setMeuRole] = useState<string | null>(null);
  const savedUi = readRankingUi();
  const [tab, setTab] = useState<RankingTab>(savedUi.tab);
  const [hasTurma, setHasTurma] = useState(false);
  const [meuAlunoIds, setMeuAlunoIds] = useState<Set<string>>(new Set());
  const [minhasTurmas, setMinhasTurmas] = useState<ProfessorLiberarTurma[]>(
    []
  );
  const [turmaFiltro, setTurmaFiltro] = useState<string>(savedUi.turmaFiltro);
  const { ref: rankingRef, inView: rankingVisivel } = useInViewOnce({
    initial: rankingHashAtivo() || savedUi.visited,
  });
  useMainScrollMemory("pratica", rankingVisivel);

  useEffect(() => {
    if (rankingVisivel) patchRankingUi({ visited: true, tab, turmaFiltro });
  }, [rankingVisivel, tab, turmaFiltro]);
  const supabase = createClient();

  const isProfessor =
    meuRole === "teacher" || meuRole === "admin";
  const turmaTabLabel = isProfessor ? "Meus alunos" : "Minha turma";

  const scopeTabs: { key: RankingTab; label: string }[] = [
    { key: "global", label: "Global" },
    { key: "alunos", label: "Alunos" },
    { key: "turma", label: turmaTabLabel },
    { key: "amigos", label: "Amigos" },
    { key: "patentes", label: "Patentes" },
  ];

  const scope: RankingScope =
    tab === "turma" ? "turma" : tab === "alunos" ? "alunos" : "global";
  const {
    entries: arenaEntries,
    loading: arenaLoading,
    myPosition: myArenaPosition,
  } = useArenaLeaderboard(userId, scope, { enabled: rankingVisivel });
  const { amigos, loading: amigosLoading } = useAmigos({
    enabled: rankingVisivel && tab === "amigos",
  });

  useEffect(() => {
    if (!rankingVisivel) return;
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
        try {
          const turmas = await professorListarMinhasTurmas(supabase);
          setMinhasTurmas(turmas);
        } catch {
          setMinhasTurmas([]);
        }
      }
    }
    load();
  }, [supabase, rankingVisivel]);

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
    tab === "alunos"
      ? "Alunos"
      : tab === "global"
        ? "Global"
        : tab === "turma"
          ? isProfessor && turmaFiltro !== "todas"
            ? labelTurmaFromId(turmaFiltro, minhasTurmas)
            : turmaTabLabel
          : "Amigos";
  const patenteAtual = getPatente(
    arenaMeta?.pontos_temporada ?? 0,
    arenaMeta?.posicao ?? null
  );

  const alunosDoProfessor = useMemo(() => {
    if (!isProfessor) return arenaEntries;
    return arenaEntries.filter(
      (e) =>
        e.profile_id !== userId &&
        e.role !== "teacher" &&
        e.role !== "admin"
    );
  }, [isProfessor, arenaEntries, userId]);

  const turmaGroups = useMemo(() => {
    if (!isProfessor || tab !== "turma") return [];

    if (turmaFiltro !== "todas") {
      const turma = minhasTurmas.find((t) => t.id === turmaFiltro);
      if (!turma) return [];
      return [
        {
          id: turma.id,
          label: labelTurmaRanking(turma.dia_semana, turma.turno),
          entries: rerankArenaEntries(
            alunosDoProfessor.filter((e) => entryMatchesTurma(e, turma))
          ),
        },
      ];
    }

    const map = new Map<string, ArenaLeaderboardEntry[]>();
    for (const entry of alunosDoProfessor) {
      const key = turmaGroupKey(entry, minhasTurmas);
      const list = map.get(key) ?? [];
      list.push(entry);
      map.set(key, list);
    }

    const orderedIds = [
      ...minhasTurmas.map((t) => t.id),
      ...(map.has("sem-turma") ? ["sem-turma"] : []),
    ];

    return orderedIds
      .filter((id) => (map.get(id)?.length ?? 0) > 0)
      .map((id) => ({
        id,
        label: labelTurmaFromId(id, minhasTurmas),
        entries: rerankArenaEntries(map.get(id) ?? []),
      }));
  }, [isProfessor, tab, turmaFiltro, minhasTurmas, alunosDoProfessor]);

  const professorTurmaAgrupada =
    tab === "turma" && isProfessor && minhasTurmas.length > 0;
  const listEntries =
    tab === "amigos"
      ? amigosEntries
      : professorTurmaAgrupada
        ? turmaFiltro === "todas"
          ? alunosDoProfessor
          : (turmaGroups[0]?.entries ?? [])
        : tab === "turma" && isProfessor
          ? rerankArenaEntries(alunosDoProfessor)
          : arenaEntries;
  const listLoading =
    !rankingVisivel ||
    (tab === "amigos"
      ? amigosLoading || arenaMetaLoading
      : arenaMetaLoading || arenaLoading);
  const myAmigosPosition = amigosEntries.find((e) => e.profile_id === userId);
  const myPositionCard =
    tab === "turma" && isProfessor
      ? undefined
      : tab === "amigos"
        ? myAmigosPosition
        : myArenaPosition;

  const turmaTabDisponivel = isProfessor || hasTurma;

  return (
    <section
      ref={rankingRef}
      id="ranking"
      className="space-y-4 scroll-mt-4"
    >
      <div>
        <h2 className="text-lg font-bold">Ranking Arena</h2>
        <p className="text-sm text-muted">
          Pontos de Arena (PA) — global, alunos, patentes, amigos
          {isProfessor ? " e seus alunos" : " e turma"}.
          {arenaMeta?.temporada?.inicio && arenaMeta?.temporada?.fim && (
            <>
              {" "}
              Temporada{" "}
              {arenaMeta.temporada.inicio.slice(8, 10)}/
              {arenaMeta.temporada.inicio.slice(5, 7)} –{" "}
              {arenaMeta.temporada.fim.slice(8, 10)}/
              {arenaMeta.temporada.fim.slice(5, 7)}
              {arenaMeta.temporada.dias_restantes != null
                ? arenaMeta.temporada.dias_restantes === 0
                  ? " · encerra hoje"
                  : ` · ${arenaMeta.temporada.dias_restantes} dia${
                      arenaMeta.temporada.dias_restantes === 1 ? "" : "s"
                    } restante${arenaMeta.temporada.dias_restantes === 1 ? "" : "s"}`
                : ""}
              .
            </>
          )}
        </p>
      </div>

      <div className="flex rounded-xl bg-surface-elevated border border-surface-border p-1 overflow-x-auto">
        {scopeTabs.map((item) => {
          const disabled = item.key === "turma" && !turmaTabDisponivel;
          const active = tab === item.key;
          const isGlobal = item.key === "global";
          return (
            <button
              key={item.key}
              type="button"
              disabled={disabled}
              onClick={() => setTab(item.key)}
              className={`flex flex-1 min-w-[4.5rem] items-center justify-center rounded-lg py-2 px-1 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                isGlobal ? "border-2 border-accent" : "border-2 border-transparent"
              } ${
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

          {professorTurmaAgrupada && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setTurmaFiltro("todas")}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  turmaFiltro === "todas"
                    ? "border-accent bg-accent text-white"
                    : "border-surface-border bg-surface-elevated text-muted hover:text-foreground"
                }`}
              >
                Todas
              </button>
              {minhasTurmas.map((turma) => {
                const label = labelTurmaRanking(turma.dia_semana, turma.turno);
                return (
                  <button
                    key={turma.id}
                    type="button"
                    onClick={() => setTurmaFiltro(turma.id)}
                    className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      turmaFiltro === turma.id
                        ? "border-accent bg-accent text-white"
                        : "border-surface-border bg-surface-elevated text-muted hover:text-foreground"
                    }`}
                  >
                    {label}
                    {turma.alunos > 0 ? ` · ${turma.alunos}` : ""}
                  </button>
                );
              })}
            </div>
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
                  {tab === "alunos" && (
                    <span className="text-muted"> entre alunos</span>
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
            ) : professorTurmaAgrupada &&
              turmaFiltro === "todas" &&
              turmaGroups.length === 0 ? (
              <p className="text-center text-muted py-8">
                Nenhum aluno vinculado ao seu nome ainda.
              </p>
            ) : listEntries.length === 0 ? (
              <p className="text-center text-muted py-8">
                {tab === "amigos"
                  ? "Adicione amigos para ver o ranking entre vocês."
                  : isProfessor && tab === "turma"
                    ? turmaFiltro === "todas"
                      ? "Nenhum aluno vinculado ao seu nome ainda."
                      : "Nenhum aluno nesta turma no ranking."
                    : "Nenhum aluno encontrado neste ranking."}
              </p>
            ) : professorTurmaAgrupada && turmaFiltro === "todas" ? (
              <div className="space-y-4">
                {turmaGroups.map((grupo) => (
                  <div key={grupo.id}>
                    <p className="px-2 pb-1 text-xs font-semibold text-foreground">
                      {grupo.label}
                      <span className="ml-1 font-normal text-muted">
                        · {grupo.entries.length}
                      </span>
                    </p>
                    <ArenaLeaderboardList
                      listKey={`turma-${grupo.id}`}
                      entries={grupo.entries}
                      currentUserId={userId}
                      meuAlunoIds={meuAlunoIds.size > 0 ? meuAlunoIds : undefined}
                      rankingScope="turma"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <ArenaLeaderboardList
                listKey={`${tab}-${turmaFiltro}`}
                entries={listEntries}
                currentUserId={userId}
                meuAlunoIds={meuAlunoIds.size > 0 ? meuAlunoIds : undefined}
                rankingScope={
                  tab === "global" || tab === "alunos" || tab === "turma" || tab === "amigos"
                    ? tab
                    : "global"
                }
              />
            )}
          </Card>
        </>
      )}
    </section>
  );
}

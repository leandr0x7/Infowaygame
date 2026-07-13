"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Trophy } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { useArenaLeaderboard } from "@/hooks/useArenaLeaderboard";
import { ArenaLeaderboardList } from "@/components/ranking/ArenaLeaderboardList";
import { Card } from "@/components/ui/Card";

export function ProfessorRankingSection() {
  const supabase = createClient();
  const [userId, setUserId] = useState<string>();
  const [meuAlunoIds, setMeuAlunoIds] = useState<Set<string>>(new Set());

  const { entries, loading } = useArenaLeaderboard(userId, "global");

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data } = await supabase.rpc("listar_alunos_do_professor");
      const ids = Array.isArray(data)
        ? data.filter((id): id is string => typeof id === "string")
        : [];
      setMeuAlunoIds(new Set(ids));
    }
    void load();
  }, [supabase]);

  const preview = useMemo(() => entries.slice(0, 10), [entries]);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Trophy size={20} className="text-accent" />
          Ranking Arena
        </h3>
        <Link href="/ranking" className="text-xs text-accent font-semibold hover:underline">
          Ver completo →
        </Link>
      </div>
      <p className="text-xs text-muted">
        Alunos com o mesmo nome de professor nas turmas aparecem destacados.
      </p>
      <Card className="p-2">
        {loading ? (
          <p className="text-center text-sm text-muted py-4">Carregando...</p>
        ) : preview.length === 0 ? (
          <p className="text-center text-sm text-muted py-4">
            Nenhum aluno no ranking ainda.
          </p>
        ) : (
          <ArenaLeaderboardList
            entries={preview}
            currentUserId={userId}
            meuAlunoIds={meuAlunoIds}
          />
        )}
      </Card>
    </section>
  );
}

"use client";

import { AprenderBackLink } from "@/components/learn/AprenderModeSelector";
import { Card } from "@/components/ui/Card";
import { Lock, Users } from "@/lib/icons/game";

export const CLAN_EM_BREVE_MSG =
  "Em breve será liberado a criação de clã para que você possa criar seu clã com amigos e disputar contra outros clãns da escola.";

/** Área de clãs bloqueada até liberação no Super Painel. */
export function ClanLockedNotice() {
  return (
    <div className="space-y-4">
      <AprenderBackLink fallbackHref="/aprender" />
      <Card className="space-y-4 px-6 py-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-violet-500/15 ring-2 ring-violet-400/30">
          <Users className="text-violet-300" size={28} />
        </div>
        <div>
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full border border-surface-border bg-background/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted">
            <Lock size={12} />
            Em breve
          </div>
          <h1 className="text-xl font-bold">Clãs</h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
            {CLAN_EM_BREVE_MSG}
          </p>
          <p className="mx-auto mt-4 max-w-sm text-xs text-muted/90">
            Quando liberar, a pontuação do clã virá das{" "}
            <strong className="font-semibold text-foreground/80">vitórias em duelos</strong>{" "}
            contra membros de <strong className="font-semibold text-foreground/80">outros clãs</strong>{" "}
            da escola. Duelos entre colegas do mesmo clã não contam.
          </p>
        </div>
      </Card>
    </div>
  );
}

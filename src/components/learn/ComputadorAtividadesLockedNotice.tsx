"use client";

import { AprenderBackLink } from "@/components/learn/AprenderModeSelector";
import { Card } from "@/components/ui/Card";
import { Lock } from "@/lib/icons/game";

/** Bloqueio das práticas guiadas (não afeta Word Online). */
export function ComputadorAtividadesLockedNotice() {
  return (
    <div className="space-y-4">
      <AprenderBackLink href="/aprender/computador" />
      <Card className="space-y-4 text-center py-10 px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky-500/15 ring-2 ring-sky-400/30">
          <Lock className="text-sky-300" size={28} />
        </div>
        <div>
          <h1 className="text-xl font-bold">Atividades com computador</h1>
          <p className="text-sm text-muted mt-2 max-w-sm mx-auto">
            Esta área está temporariamente bloqueada. O Word Online continua
            liberado no Computador Online.
          </p>
        </div>
      </Card>
    </div>
  );
}

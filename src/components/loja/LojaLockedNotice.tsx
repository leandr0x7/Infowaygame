"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Lock } from "@/lib/icons/game";

/** Bloqueio temporário da Loja (rota /loja). */
export function LojaLockedNotice() {
  return (
    <div className="space-y-4">
      <Link
        href="/aprender"
        className="inline-flex text-sm font-medium text-accent hover:underline"
      >
        ← Voltar
      </Link>
      <Card className="space-y-4 text-center py-10 px-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-yellow-400/15 ring-2 ring-yellow-400/30">
          <Lock className="text-yellow-300" size={28} />
        </div>
        <div>
          <h1 className="text-xl font-bold">Loja</h1>
          <p className="text-sm text-muted mt-2 max-w-sm mx-auto">
            Loja temporariamente indisponível. Em breve você poderá gastar
            moedas em ofensiva e cosméticos.
          </p>
        </div>
      </Card>
    </div>
  );
}

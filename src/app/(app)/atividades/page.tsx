"use client";

import Link from "next/link";
import { BookCover, ClipboardList } from "@/lib/icons/game";
import { BackLink } from "@/components/ui/BackLink";

export default function AtividadesHubPage() {
  return (
    <div className="space-y-5">
      <BackLink href="/aprender" label="Voltar" />
      <div>
        <h1 className="text-xl font-bold">Estudos</h1>
        <p className="text-sm text-muted mt-1">
          Material de apoio e atividades da apostila.
        </p>
      </div>

      <div className="grid gap-3">
        <Link
          href="/atividades/material"
          className="flex items-center gap-4 rounded-2xl border-2 border-surface-border bg-surface-elevated p-4 transition-colors hover:border-accent/40"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 ring-2 ring-sky-400/30">
            <BookCover size={28} className="text-sky-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-base">Material digital</p>
            <p className="text-xs text-muted mt-0.5">
              Apostilas e links por assunto
            </p>
          </div>
        </Link>

        <Link
          href="/atividades/lista"
          className="flex items-center gap-4 rounded-2xl border-2 border-surface-border bg-surface-elevated p-4 transition-colors hover:border-accent/40"
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent/15 ring-2 ring-accent/30">
            <ClipboardList size={28} className="text-accent" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-base">Atividades</p>
            <p className="text-xs text-muted mt-0.5">
              Exercícios da apostila por módulo e aula
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}

"use client";

import { LifeBuoy } from "@/lib/icons/game";
import { BackLink } from "@/components/ui/BackLink";
import {
  AjudaRapidaGrid,
  FaqSection,
  ContatoSuporte,
} from "@/components/suporte/SuporteSections";
import { SuporteForms } from "@/components/suporte/SuporteForms";

export default function SuportePage() {
  return (
    <div className="space-y-8 pb-4">
      <BackLink href="/aprender" label="Voltar" />
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 border border-accent/30">
          <LifeBuoy size={26} className="text-accent" />
        </div>
        <div>
          <h1 className="text-xl font-bold">Suporte</h1>
          <p className="text-sm text-muted mt-1">
            Ajuda, contato e ideias para evoluir o Infoway Pro junto com você.
          </p>
        </div>
      </div>

      <SuporteForms />

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Ajuda rápida
        </h2>
        <AjudaRapidaGrid />
      </section>

      <FaqSection />

      <ContatoSuporte />
    </div>
  );
}

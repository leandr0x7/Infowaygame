"use client";

import { useState } from "react";
import { ProfessorAtividadesView } from "@/components/professor/ProfessorAtividadesView";
import { ProfessorModulosAtividadesView } from "@/components/professor/ProfessorModulosAtividadesView";
import type { TurmaEntregasGroup } from "@/lib/data/professor-atividades";
import type { ProfessorModuloAtividades } from "@/lib/data/professor-atividades";

type Tab = "turma" | "modulo";

type ProfessorAtividadesTabsProps = {
  turmas: TurmaEntregasGroup[];
  modulos: ProfessorModuloAtividades[];
};

export function ProfessorAtividadesTabs({
  turmas,
  modulos,
}: ProfessorAtividadesTabsProps) {
  const [tab, setTab] = useState<Tab>("turma");

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(
          [
            ["turma", "Por turma"],
            ["modulo", "Por módulo"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
              tab === key
                ? "border-accent bg-accent/15 text-accent"
                : "border-surface-border text-muted hover:text-foreground"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "turma" ? (
        <ProfessorAtividadesView turmas={turmas} />
      ) : (
        <ProfessorModulosAtividadesView modulos={modulos} />
      )}
    </div>
  );
}

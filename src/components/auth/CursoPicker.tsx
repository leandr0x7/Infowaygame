"use client";

import { Check } from "lucide-react";
import { CURSOS, type CursoSlug } from "@/lib/cursos";
import { CursoSelo } from "@/components/cursos/CursoIcone";

/** Escolha do curso no cadastro do aluno (no login o curso vem da conta). */
export function CursoPicker({ valor, onEscolher }: { valor: CursoSlug; onEscolher: (s: CursoSlug) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-foreground">Qual é o seu curso?</legend>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Curso">
        {Object.values(CURSOS).map((c) => {
          const ativo = c.slug === valor;
          return (
            <button
              key={c.slug}
              type="button"
              role="radio"
              aria-checked={ativo}
              onClick={() => onEscolher(c.slug)}
              className={`relative flex flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
                ativo ? "bg-surface-elevated" : "border-surface-border bg-surface-elevated/60 hover:border-muted/50"
              }`}
              style={ativo ? { borderColor: c.cor, boxShadow: `0 8px 20px -12px ${c.cor}` } : undefined}
            >
              <CursoSelo slug={c.slug} tamanho={36} />
              <span className="text-[13px] font-bold leading-tight text-foreground">{c.nome}</span>
              {ativo && (
                <span
                  className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white shadow"
                  style={{ background: c.cor }}
                >
                  <Check size={12} strokeWidth={3.5} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

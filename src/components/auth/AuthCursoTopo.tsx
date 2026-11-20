"use client";

import { CURSOS, cursoConfig } from "@/lib/cursos";
import { useCursoEscolhido } from "@/lib/curso-escolhido";

/** Topo das telas de entrada/cadastro: logo, frase do curso e "Qual é o seu curso?". */
export function AuthCursoTopo() {
  const [slug, escolher] = useCursoEscolhido();
  const curso = cursoConfig(slug);

  return (
    <div className="mb-6 text-center">
      <img
        src="/logo-infoplay.png"
        alt="InfoPlay"
        className="mx-auto mb-3 h-16 w-16 rounded-2xl object-contain"
        style={{ background: "var(--fundo-logo, transparent)" }}
      />
      <h1 className="mb-1 text-3xl font-black text-accent">InfoPlay</h1>
      <p className="text-sm text-muted">
        {curso.emoji} Aprenda {curso.slug === "informatica" ? "informática" : curso.nome} de forma divertida
      </p>

      <p className="mt-5 text-xs font-bold uppercase tracking-widest text-muted">Qual é o seu curso?</p>
      <div className="mt-2 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Curso">
        {Object.values(CURSOS).map((c) => {
          const ativo = c.slug === slug;
          return (
            <button
              key={c.slug}
              type="button"
              role="radio"
              aria-checked={ativo}
              onClick={() => escolher(c.slug)}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 px-1.5 py-2 text-[11px] font-bold leading-tight transition ${
                ativo ? "text-foreground shadow-lg" : "border-surface-border bg-surface-elevated text-muted hover:text-foreground"
              }`}
              style={ativo ? { borderColor: c.cor, background: `${c.cor}26`, boxShadow: `0 6px 18px -8px ${c.cor}` } : undefined}
            >
              <span className="text-xl leading-none">{c.emoji}</span>
              {c.nome}
            </button>
          );
        })}
      </div>
    </div>
  );
}

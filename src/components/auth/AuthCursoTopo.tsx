"use client";

import { cursoConfig } from "@/lib/cursos";
import { useCursoEscolhido } from "@/lib/curso-escolhido";

/**
 * Topo das telas de entrada/cadastro: logo e frase do curso.
 * O curso é o último usado neste aparelho (no login, o app depois segue o curso da conta;
 * no cadastro, o aluno escolhe no CursoPicker).
 */
export function AuthCursoTopo() {
  const [slug] = useCursoEscolhido();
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
        Aprenda {curso.slug === "informatica" ? "informática" : curso.nome} de forma divertida
      </p>
    </div>
  );
}

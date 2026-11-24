"use client";

import { usePathname } from "next/navigation";
import { cursoConfig } from "@/lib/cursos";
import { useCursoEscolhido } from "@/lib/curso-escolhido";
import { CursoPicker } from "@/components/auth/CursoPicker";

/**
 * Topo das telas de entrada/cadastro: logo, frase do curso e, no login, a escolha do curso.
 * No login o aluno segue o curso da conta; a conta adm entra no curso escolhido (AuthForms).
 * No cadastro a escolha fica dentro do StudentCadastroWizard.
 */
export function AuthCursoTopo() {
  const [slug, escolher] = useCursoEscolhido();
  const curso = cursoConfig(slug);
  const login = usePathname().startsWith("/login");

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
      {login && (
        <div className="mt-5 text-left">
          <CursoPicker valor={slug} onEscolher={escolher} />
        </div>
      )}
    </div>
  );
}

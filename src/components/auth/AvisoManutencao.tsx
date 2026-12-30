"use client";

import { usePathname } from "next/navigation";
import { Wrench } from "lucide-react";

/** Some sozinho a partir de 8/jan/2027 (horário de Brasília). */
const FIM_DO_AVISO = new Date("2027-01-08T00:00:00-03:00");

/** Aviso de manutenção nas telas de login e cadastro (até 7 de janeiro). */
export function AvisoManutencao() {
  const pathname = usePathname();
  // Login e cadastro (quem nunca entrou no aparelho é mandado do /login para o /cadastro).
  if (!/^\/(login|cadastro)/.test(pathname) || new Date() >= FIM_DO_AVISO) return null;

  return (
    <section
      role="status"
      className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-surface-elevated p-4 text-left"
    >
      <Wrench size={20} className="shrink-0 text-amber-300" aria-hidden />
      <div>
        <p className="font-black leading-tight text-foreground">Em manutenção para atualização</p>
        <p className="text-sm text-muted">Voltamos em 7 de janeiro.</p>
      </div>
    </section>
  );
}

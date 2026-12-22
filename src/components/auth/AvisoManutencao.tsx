"use client";

import { usePathname } from "next/navigation";
import { Sparkles, Wrench } from "lucide-react";

/** Some sozinho a partir de 8/jan/2027 (horário de Brasília). */
const FIM_DO_AVISO = new Date("2027-01-08T00:00:00-03:00");

const NOVIDADES = [
  "Novos cursos: Farmácia, Inglês, Manutenção de Computadores, Design Gráfico e Técnicas Administrativas",
  "Cada curso com a sua própria interface: cores, fundos e ilustrações",
  "Escolha do curso no cadastro, com ranking separado por curso",
  "Melhorias de desempenho e estabilidade",
];

/** Aviso de manutenção nas telas de login e cadastro (até 7 de janeiro). */
export function AvisoManutencao() {
  const pathname = usePathname();
  // Login e cadastro (quem nunca entrou no aparelho é mandado do /login para o /cadastro).
  if (!/^\/(login|cadastro)/.test(pathname) || new Date() >= FIM_DO_AVISO) return null;

  return (
    <section
      role="status"
      className="mb-6 rounded-2xl border border-amber-400/40 bg-surface-elevated p-4 text-left shadow-lg"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
          <Wrench size={20} strokeWidth={2.4} aria-hidden />
        </span>
        <div>
          <p className="font-black leading-tight text-foreground">Plataforma em manutenção</p>
          <p className="text-xs font-semibold text-amber-300">Voltamos ao normal em 7 de janeiro</p>
        </div>
      </div>

      <p className="mt-3 text-sm text-muted">
        Se você não conseguiu entrar nos últimos dias, foi por isso: o InfoPlay está passando por uma grande
        atualização para receber os novos cursos. Alguns acessos podem ficar instáveis até lá.
      </p>

      <p className="mt-3 flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-foreground">
        <Sparkles size={13} className="text-amber-300" aria-hidden /> O que vem por aí
      </p>
      <ul className="mt-2 space-y-1.5 text-sm text-muted">
        {NOVIDADES.map((n) => (
          <li key={n} className="flex gap-2">
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300" aria-hidden />
            {n}
          </li>
        ))}
      </ul>

      <p className="mt-3 text-sm font-semibold text-foreground">Obrigado pela paciência! 💜</p>
    </section>
  );
}

import { Briefcase, Languages, Laptop, Palette, Pill, Wrench, type LucideProps } from "lucide-react";
import { cursoConfig, type CursoSlug } from "@/lib/cursos";

const ICONES: Record<CursoSlug, React.ComponentType<LucideProps>> = {
  informatica: Laptop,
  farmacia: Pill,
  ingles: Languages,
  manutencao: Wrench,
  design: Palette,
  administrativo: Briefcase,
};

/** Ícone do curso (traço). */
export function CursoIcone({ slug, ...props }: { slug: CursoSlug } & LucideProps) {
  const Icone = ICONES[slug];
  return <Icone aria-hidden {...props} />;
}

/** Ícone do curso dentro de um bloco com o degradê da cor do curso. */
export function CursoSelo({ slug, tamanho = 40 }: { slug: CursoSlug; tamanho?: number }) {
  const c = cursoConfig(slug);
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl shadow-md ring-1 ring-white/20"
      style={{
        width: tamanho,
        height: tamanho,
        background: `linear-gradient(140deg, ${c.destaque}, ${c.cor} 55%, ${c.corHover})`,
        boxShadow: `0 6px 16px -8px ${c.cor}`,
      }}
    >
      <CursoIcone slug={slug} size={Math.round(tamanho * 0.5)} strokeWidth={2.2} color="#fff" style={{ filter: "drop-shadow(0 1px 1px rgb(0 0 0 / 0.35))" }} />
    </span>
  );
}

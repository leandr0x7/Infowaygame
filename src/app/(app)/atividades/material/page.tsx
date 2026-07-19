"use client";

import { BookCover } from "@/lib/icons/game";
import { BackLink } from "@/components/ui/BackLink";
import { Card } from "@/components/ui/Card";

/** Placeholders por trilha — links reais serão preenchidos depois. */
const MATERIAIS_POR_ASSUNTO: {
  slug: string;
  nome: string;
  icone: string;
  link?: string | null;
}[] = [
  { slug: "ipd", nome: "Introdução à Informática", icone: "💻", link: null },
  { slug: "windows", nome: "Windows 11 e Recursos Práticos", icone: "🪟", link: null },
  {
    slug: "seguranca_informacao",
    nome: "Introdução à segurança digital",
    icone: "🔒",
    link: null,
  },
  { slug: "word", nome: "Word e Normas ABNT", icone: "📝", link: null },
  { slug: "excel", nome: "Excel Essencial e Fórmulas", icone: "📊", link: null },
  {
    slug: "powerpoint",
    nome: "PowerPoint e Apresentações",
    icone: "📽️",
    link: null,
  },
  {
    slug: "workspace",
    nome: "Google Workspace e Produtividade",
    icone: "☁️",
    link: null,
  },
];

export default function MaterialDigitalPage() {
  return (
    <div className="space-y-5">
      <BackLink href="/atividades" label="Voltar" />
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BookCover size={22} className="text-accent" />
          <h1 className="text-xl font-bold">Material digital</h1>
        </div>
        <p className="text-sm text-muted">
          Apostilas e materiais de apoio por assunto. Os links serão
          disponibilizados em breve.
        </p>
      </div>

      <ul className="space-y-3">
        {MATERIAIS_POR_ASSUNTO.map((item) => (
          <li key={item.slug}>
            <Card className="flex items-center gap-3 py-3 px-4">
              <span className="text-2xl leading-none shrink-0" aria-hidden>
                {item.icone}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">{item.nome}</p>
                {item.link ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-accent font-medium hover:underline"
                  >
                    Abrir material
                  </a>
                ) : (
                  <p className="text-xs text-muted">Link em breve</p>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

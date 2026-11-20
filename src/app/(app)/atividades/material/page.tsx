"use client";

import { MATERIAIS_DIGITAIS } from "@/lib/atividades/materiais-drive";
import { BookCover } from "@/lib/icons/game";
import { BackLink } from "@/components/ui/BackLink";
import { Card } from "@/components/ui/Card";
import { useCurso } from "@/hooks/useCurso";
import { CursoEmPreparacao } from "@/components/cursos/CursoEmPreparacao";

export default function MaterialDigitalPage() {
  const { curso, loading } = useCurso();
  if (loading) return null;
  // Os materiais do Drive são de Informática; os outros cursos recebem os deles depois.
  if (!curso.areasInformatica) {
    return (
      <div className="space-y-5">
        <BackLink href="/aprender" label="Voltar ao Aprender" />
        <CursoEmPreparacao area="Os materiais digitais" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <BackLink href="/aprender" label="Voltar ao Aprender" />
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BookCover size={22} className="text-accent" />
          <h1 className="text-xl font-bold">Material digital</h1>
        </div>
        <p className="text-sm text-muted">
          Apostilas e materiais de apoio por assunto. Toque no card para abrir a
          pasta no Google Drive.
        </p>
      </div>

      <ul className="space-y-3">
        {MATERIAIS_DIGITAIS.map((item) => (
          <li key={item.slug}>
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
              aria-label={`Abrir material de ${item.nome}`}
            >
              <Card className="flex items-center gap-3 py-3 px-4 transition-colors hover:border-accent/40 active:bg-surface-elevated/80">
                <span className="text-2xl leading-none shrink-0" aria-hidden>
                  {item.icone}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm">{item.nome}</p>
                  <p className="text-xs text-accent font-medium">Abrir material</p>
                </div>
              </Card>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

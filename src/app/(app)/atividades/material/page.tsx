"use client";

import { MATERIAIS_DIGITAIS } from "@/lib/atividades/materiais-drive";
import { BookCover } from "@/lib/icons/game";
import { BackLink } from "@/components/ui/BackLink";
import { Card } from "@/components/ui/Card";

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
          Apostilas e materiais de apoio por assunto. Toque em &quot;Abrir
          material&quot; para acessar a pasta no Google Drive.
        </p>
      </div>

      <ul className="space-y-3">
        {MATERIAIS_DIGITAIS.map((item) => (
          <li key={item.slug}>
            <Card className="flex items-center gap-3 py-3 px-4">
              <span className="text-2xl leading-none shrink-0" aria-hidden>
                {item.icone}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm">{item.nome}</p>
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-accent font-medium hover:underline"
                >
                  Abrir material
                </a>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
}

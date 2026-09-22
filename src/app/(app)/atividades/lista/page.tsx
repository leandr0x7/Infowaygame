"use client";

import { useMemo } from "react";
import { ClipboardList, BookOpen } from "@/lib/icons/game";
import { useAtividadesList } from "@/hooks/useAtividades";
import { AtividadeHistoricoSection } from "@/components/atividades/AtividadeHistoricoSection";
import { AtividadeCard } from "@/components/atividades/AtividadeCard";
import { BackLink } from "@/components/ui/BackLink";
import { Card } from "@/components/ui/Card";
import {
  agruparAtividadesPorTrilha,
  labelTrilhaModulo,
  ATIVIDADE_INTERVALO_DIAS,
} from "@/lib/gamification/atividade-progresso";

const TRILHA_EMOJI: Record<string, string> = {
  "Introdução ao Processamento de Dados": "💻",
  "Windows 11": "🪟",
  "Introdução à segurança digital": "🔒",
  "Segurança Digital": "🔒",
  "Microsoft Word": "📝",
  "Microsoft Excel": "📊",
  "Microsoft PowerPoint": "📽️",
  "Google Workspace": "☁️",
};

export default function AtividadesListaPage() {
  const { atividades, loading, error } = useAtividadesList();

  const stats = useMemo(() => {
    const enviadas = atividades.filter((a) => a.concluida).length;
    const disponiveis = atividades.filter((a) => a.disponivel).length;
    return { enviadas, total: atividades.length, disponiveis };
  }, [atividades]);

  const trilhas = useMemo(
    () => agruparAtividadesPorTrilha(atividades),
    [atividades]
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-surface-border rounded animate-pulse" />
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-24 bg-surface-border rounded-2xl animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-8">
        <p className="text-muted">{error}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <BackLink href="/atividades" label="Voltar" />
      <div>
        <div className="flex items-center gap-2 mb-1">
          <ClipboardList size={22} className="text-accent" />
          <h1 className="text-xl font-bold">Atividades</h1>
        </div>
        <p className="text-sm text-muted">
          Apostila 2026 — 7 módulos, atividades ao final de cada aula. Após
          enviar, a próxima libera em {ATIVIDADE_INTERVALO_DIAS} dias. Se
          demorar uma semana ou mais para enviar, a próxima já libera na hora.
        </p>
      </div>

      <Card className="py-3 px-4">
        <p className="text-sm">
          <span className="font-semibold">
            {stats.enviadas}/{stats.total}
          </span>{" "}
          <span className="text-muted">aulas enviadas</span>
          {stats.disponiveis < stats.total && (
            <>
              {" "}
              ·{" "}
              <span className="text-muted">
                {stats.disponiveis} disponíveis agora
              </span>
            </>
          )}
        </p>
      </Card>

      {atividades.length === 0 ? (
        <Card className="text-center py-8">
          <p className="text-muted">
            Nenhuma atividade cadastrada. Execute o seed{" "}
            <code className="text-xs">seed_atividades_apostila.sql</code> no
            Supabase.
          </p>
        </Card>
      ) : (
        <div className="space-y-8">
          {trilhas.map((trilha) => {
            const emoji = TRILHA_EMOJI[trilha.trilhaNome] ?? "📘";
            return (
              <section key={trilha.key} className="space-y-4">
                <div className="flex items-start gap-3">
                  <span className="text-3xl leading-none">{emoji}</span>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-bold text-base leading-tight">
                      {labelTrilhaModulo(trilha.ordem, trilha.trilhaNome)}
                    </h2>
                    <p className="text-xs text-muted mt-1">
                      {trilha.concluidas}/{trilha.total} aulas ·{" "}
                      {trilha.aulas.length}{" "}
                      {trilha.aulas.length === 1 ? "aula" : "aulas"}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pl-2 border-l-2 border-surface-border ml-4">
                  {trilha.aulas.map((aula) => (
                    <div key={`${trilha.key}-${aula.aulaNumero}`} className="space-y-2">
                      <div className="flex items-center gap-2 -ml-[1.35rem]">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-surface-elevated border border-surface-border text-[10px] font-bold text-accent">
                          {aula.aulaNumero}
                        </span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <BookOpen size={14} className="text-muted shrink-0" />
                          <h3 className="text-sm font-semibold truncate">
                            {aula.titulo}
                          </h3>
                        </div>
                      </div>
                      <div className="space-y-2 pl-4">
                        {aula.atividades.map((atividade) => (
                          <AtividadeCard
                            key={atividade.id}
                            atividade={atividade}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      <AtividadeHistoricoSection />
    </div>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { ClipboardList, BookOpen } from "@/lib/icons/game";
import { useAtividadesList } from "@/hooks/useAtividades";
import { AtividadeHistoricoSection } from "@/components/atividades/AtividadeHistoricoSection";
import { AtividadeCard } from "@/components/atividades/AtividadeCard";
import { BackLink } from "@/components/ui/BackLink";
import { TrilhaIcone, slugPorNomeTrilha, temaTrilha } from "@/components/learn/TrilhaVisual";
import { Card } from "@/components/ui/Card";
import {
  agruparAtividadesPorTrilha,
  labelTrilhaModulo,
  ATIVIDADE_INTERVALO_DIAS,
} from "@/lib/gamification/atividade-progresso";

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

  // Próxima atividade a fazer (a primeira liberada e não enviada); se não houver, a última enviada
  const alvoId = useMemo(() => {
    const ordem = trilhas.flatMap((t) => t.aulas.flatMap((a) => a.atividades));
    const proxima = ordem.find((a) => a.disponivel && !a.concluida);
    if (proxima) return proxima.id;
    return [...ordem].reverse().find((a) => a.concluida)?.id ?? null;
  }, [trilhas]);
  const [destacar, setDestacar] = useState<string | null>(null);

  // Ao abrir a lista, desce sozinho até essa atividade
  useEffect(() => {
    if (loading || !alvoId) return;
    const t1 = setTimeout(() => {
      document.getElementById(`atividade-${alvoId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setDestacar(alvoId);
    }, 350);
    const t2 = setTimeout(() => setDestacar(null), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading, alvoId]);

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
      <BackLink href="/aprender" label="Voltar ao Aprender" />
      <div>
        <div className="mb-1 flex items-center gap-2">
          <ClipboardList size={24} className="text-accent" />
          <h1 className="font-game texto-jogo text-3xl uppercase italic leading-none">Atividades</h1>
        </div>
        <p className="text-sm text-muted">
          Apostila 2026 — 7 módulos, atividades ao final de cada aula. Após
          enviar, a próxima libera em {ATIVIDADE_INTERVALO_DIAS} dias. Se
          demorar uma semana ou mais para enviar, a próxima já libera na hora.
        </p>
      </div>

      <Card className="space-y-2 px-4 py-3">
        <div className="h-3 overflow-hidden rounded-full bg-black/30 ring-1 ring-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-lime-400 to-green-600 shadow-[0_0_8px_rgba(132,204,22,0.7)]"
            style={{ width: `${stats.total ? Math.max(2, Math.round((stats.enviadas / stats.total) * 100)) : 0}%` }}
          />
        </div>
        <p className="text-sm">
          <span className="font-game text-base">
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
            const slug = slugPorNomeTrilha(trilha.trilhaNome);
            const tema = temaTrilha(slug);
            return (
              <section key={trilha.key} className="space-y-4">
                <div
                  className="flex items-center gap-3 rounded-2xl border-2 p-3"
                  style={{ borderColor: `rgba(${tema.rgb},0.45)`, background: `linear-gradient(135deg, rgba(${tema.rgb},0.2), transparent 70%)` }}
                >
                  <TrilhaIcone slug={slug} size={48} />
                  <div className="flex-1 min-w-0">
                    <h2 className="font-game text-lg leading-tight">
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
                          <div
                            key={atividade.id}
                            id={`atividade-${atividade.id}`}
                            className={`scroll-mt-28 rounded-2xl transition-shadow duration-500 ${
                              destacar === atividade.id ? "ring-4 ring-accent/70 ring-offset-2 ring-offset-background" : ""
                            }`}
                          >
                            <AtividadeCard atividade={atividade} proxima={atividade.id === alvoId && atividade.disponivel && !atividade.concluida} />
                          </div>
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

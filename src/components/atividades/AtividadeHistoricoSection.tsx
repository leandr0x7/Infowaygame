"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { History } from "@/lib/icons/game";
import { ChevronDown, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  fetchHistoricoRespostasAluno,
  formatRespostasParaExibicao,
} from "@/lib/data/atividades";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const PAGE_SIZE = 10;

export function AtividadeHistoricoSection() {
  const [historico, setHistorico] = useState<
    Awaited<ReturnType<typeof fetchHistoricoRespostasAluno>>
  >([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [abertoId, setAbertoId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const items = await fetchHistoricoRespostasAluno(supabase, user.id, {
          limit: PAGE_SIZE,
        });
        if (!cancelled) {
          setHistorico(items);
          setHasMore(items.length === PAGE_SIZE);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    const onChange = () => {
      void load();
    };
    window.addEventListener("atividades-changed", onChange);

    return () => {
      cancelled = true;
      window.removeEventListener("atividades-changed", onChange);
    };
  }, []);

  async function loadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const items = await fetchHistoricoRespostasAluno(supabase, user.id, {
        offset: historico.length,
        limit: PAGE_SIZE,
      });
      setHistorico((current) => [...current, ...items]);
      setHasMore(items.length === PAGE_SIZE);
    }
    setLoadingMore(false);
  }

  if (loading || historico.length === 0) return null;

  return (
    <section className="space-y-3 pt-2">
      <div className="flex items-center gap-2">
        <History size={18} className="text-accent" />
        <h2 className="font-bold text-base">Minhas entregas</h2>
      </div>
      <p className="text-xs text-muted">
        Histórico das atividades que você já enviou.
      </p>

      <ul className="space-y-2">
        {historico.map((item) => {
          const aberto = abertoId === item.id;
          const respostas = formatRespostasParaExibicao(
            item.respostas_json,
            item.atividade?.questoes
          );

          return (
            <li key={item.id}>
              <Card className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setAbertoId(aberto ? null : item.id)}
                  className="flex w-full items-center gap-2 p-3 text-left hover:bg-surface-elevated/50 transition-colors"
                >
                  {aberto ? (
                    <ChevronDown size={16} className="text-accent shrink-0" />
                  ) : (
                    <ChevronRight size={16} className="text-muted shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm truncate">
                      {item.atividade?.titulo ?? "Atividade"}
                    </p>
                    <p className="text-xs text-green-400 mt-0.5">Enviada</p>
                  </div>
                  <time className="text-[10px] text-muted shrink-0">
                    {new Date(item.concluida_em).toLocaleDateString("pt-BR")}
                  </time>
                </button>

                {aberto && (
                  <div className="border-t border-surface-border px-3 pb-3 space-y-2">
                    {respostas.map((r, i) => (
                      <div
                        key={i}
                        className="rounded-lg bg-surface-elevated/50 p-3 mt-2"
                      >
                        <p className="text-xs text-muted mb-1">{r.enunciado}</p>
                        <p className="text-sm whitespace-pre-wrap">
                          {r.resposta || "—"}
                        </p>
                      </div>
                    ))}
                    {item.atividade?.id && (
                      <Link
                        href={`/atividades/${item.atividade.id}`}
                        className="inline-block text-xs text-accent hover:underline mt-1"
                      >
                        Abrir atividade
                      </Link>
                    )}
                  </div>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
      {hasMore && (
        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={loadingMore}
          onClick={() => void loadMore()}
        >
          {loadingMore ? "Carregando…" : "Carregar mais"}
        </Button>
      )}
    </section>
  );
}

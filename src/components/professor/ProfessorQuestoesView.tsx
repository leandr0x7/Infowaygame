"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Layers,
  Loader2,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  QUESTOES_CARREGAR_MAIS,
  QUESTOES_INICIAIS_POR_LICAO,
  labelTipoQuestao,
  type ProfessorConteudoTrilha,
  type ProfessorQuestaoItem,
} from "@/lib/data/professor-questoes";
import { QuestaoImagemEditor } from "@/components/quiz/QuestaoImagemEditor";
import type { QuestaoTipo } from "@/types/database";

type LessonCache = {
  items: ProfessorQuestaoItem[];
  total: number;
  visible: number;
  loading: boolean;
  loaded: boolean;
};

type ProfessorQuestoesViewProps = {
  trilhas: ProfessorConteudoTrilha[];
  onAddToLesson?: (quizId: string, label: string) => void;
  refreshKey?: number;
};

function dificuldadeLabel(d: string | null) {
  if (!d) return "";
  const map: Record<string, string> = {
    basico: "Básico",
    intermediario: "Intermediário",
    avancado: "Avançado",
  };
  return map[d] ?? d;
}

export function ProfessorQuestoesView({
  trilhas,
  onAddToLesson,
  refreshKey = 0,
}: ProfessorQuestoesViewProps) {
  const [trilhaAberta, setTrilhaAberta] = useState<string | null>(null);
  const [moduloAberto, setModuloAberto] = useState<string | null>(null);
  const [licaoAberta, setLicaoAberta] = useState<string | null>(null);
  const [cache, setCache] = useState<Record<string, LessonCache>>({});
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    questaoId: string;
    licaoId: string;
    quizId: string;
  } | null>(null);
  const supabase = createClient();

  const fetchLesson = useCallback(
    async (licaoId: string, quizId: string, visibleLimit: number) => {
      setCache((prev) => ({
        ...prev,
        [licaoId]: {
          items: prev[licaoId]?.items ?? [],
          total: prev[licaoId]?.total ?? 0,
          visible: visibleLimit,
          loading: true,
          loaded: prev[licaoId]?.loaded ?? false,
        },
      }));

      const { count } = await supabase
        .from("questoes")
        .select("*", { count: "exact", head: true })
        .eq("quiz_id", quizId);

      const { data, error } = await supabase
        .from("questoes")
        .select(
          "id, enunciado, tipo, dificuldade, ordem, explicacao, imagem_url, imagem_legenda, alternativas (id, texto, correta, ordem)"
        )
        .eq("quiz_id", quizId)
        .order("ordem", { ascending: true })
        .limit(visibleLimit);

      if (error) {
        setCache((prev) => ({
          ...prev,
          [licaoId]: {
            ...prev[licaoId],
            loading: false,
            loaded: true,
            items: [],
            total: 0,
            visible: visibleLimit,
          },
        }));
        return;
      }

      const items = (data ?? []).map((q) => ({
        id: q.id,
        enunciado: q.enunciado,
        tipo: q.tipo as QuestaoTipo,
        dificuldade: q.dificuldade,
        ordem: q.ordem,
        explicacao: q.explicacao,
        imagem_url: (q.imagem_url as string | null) ?? null,
        imagem_legenda: (q.imagem_legenda as string | null) ?? null,
        alternativas: [...(q.alternativas ?? [])].sort(
          (a, b) => a.ordem - b.ordem
        ),
      }));

      setCache((prev) => ({
        ...prev,
        [licaoId]: {
          items,
          total: count ?? items.length,
          visible: visibleLimit,
          loading: false,
          loaded: true,
        },
      }));
    },
    [supabase]
  );

  const openLesson = (licaoId: string, quizId: string | null) => {
    if (!quizId) return;
    const isOpen = licaoAberta === licaoId;
    setLicaoAberta(isOpen ? null : licaoId);
    if (!isOpen && !cache[licaoId]?.loaded) {
      void fetchLesson(licaoId, quizId, QUESTOES_INICIAIS_POR_LICAO);
    }
  };

  const loadMore = (licaoId: string, quizId: string) => {
    const current = cache[licaoId];
    const nextVisible =
      (current?.visible ?? QUESTOES_INICIAIS_POR_LICAO) +
      QUESTOES_CARREGAR_MAIS;
    void fetchLesson(licaoId, quizId, nextVisible);
  };

  const invalidateLesson = (licaoId: string, quizId: string) => {
    const visible =
      cache[licaoId]?.visible ?? QUESTOES_INICIAIS_POR_LICAO;
    void fetchLesson(licaoId, quizId, visible);
  };

  const patchQuestion = (
    licaoId: string,
    questaoId: string,
    patch: Partial<ProfessorQuestaoItem>
  ) => {
    setCache((prev) => {
      const lesson = prev[licaoId];
      if (!lesson) return prev;
      return {
        ...prev,
        [licaoId]: {
          ...lesson,
          items: lesson.items.map((item) =>
            item.id === questaoId ? { ...item, ...patch } : item
          ),
        },
      };
    });
  };

  function pedirExcluirPergunta(
    questaoId: string,
    licaoId: string,
    quizId: string
  ) {
    setPendingDelete({ questaoId, licaoId, quizId });
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    const { questaoId, licaoId, quizId } = pendingDelete;
    setDeletingId(questaoId);
    const { error } = await supabase
      .from("questoes")
      .delete()
      .eq("id", questaoId);
    setDeletingId(null);
    if (!error) {
      invalidateLesson(licaoId, quizId);
    }
    setPendingDelete(null);
  }

  useEffect(() => {
    if (refreshKey === 0 || !licaoAberta) return;
    for (const t of trilhas) {
      for (const m of t.modulos) {
        const l = m.licoes.find((x) => x.id === licaoAberta);
        if (l?.quizId) {
          invalidateLesson(l.id, l.quizId);
          break;
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refreshKey dispara recarga da lição aberta
  }, [refreshKey]);

  if (trilhas.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted">
        Nenhuma trilha de conteúdo encontrada.
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm text-muted mb-1">
        <BookOpen size={16} />
        <span>
          Conteúdo por trilha e módulo · até {QUESTOES_INICIAIS_POR_LICAO}{" "}
          perguntas por lição, com &quot;Ver mais&quot;
        </span>
      </div>

      {trilhas.map((trilha) => {
        const trilhaOpen = trilhaAberta === trilha.id;
        const totalLicoes = trilha.modulos.reduce(
          (n, m) => n + m.licoes.length,
          0
        );

        return (
          <Card key={trilha.id} className="overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setTrilhaAberta(trilhaOpen ? null : trilha.id);
                setModuloAberto(null);
                setLicaoAberta(null);
              }}
              className="flex w-full items-center gap-3 p-4 text-left hover:bg-surface-elevated/50 transition-colors"
            >
              {trilhaOpen ? (
                <ChevronDown size={18} className="text-accent shrink-0" />
              ) : (
                <ChevronRight size={18} className="text-muted shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{trilha.nome}</p>
                <p className="text-xs text-muted mt-0.5">
                  {trilha.modulos.length} módulos · {totalLicoes} lições ·{" "}
                  <span className="font-mono">{trilha.slug}</span>
                </p>
              </div>
            </button>

            {trilhaOpen && (
              <div className="border-t border-surface-border px-2 pb-3 space-y-2">
                {trilha.modulos.map((modulo) => {
                  const modOpen = moduloAberto === modulo.id;
                  return (
                    <div
                      key={modulo.id}
                      className="rounded-xl border border-surface-border/80 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setModuloAberto(modOpen ? null : modulo.id);
                          setLicaoAberta(null);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-surface-elevated/40 transition-colors"
                      >
                        {modOpen ? (
                          <ChevronDown
                            size={16}
                            className="text-accent shrink-0"
                          />
                        ) : (
                          <ChevronRight
                            size={16}
                            className="text-muted shrink-0"
                          />
                        )}
                        <Layers size={14} className="text-muted shrink-0" />
                        <span className="text-sm font-medium">
                          {modulo.titulo}
                        </span>
                        <span className="text-xs text-muted ml-auto">
                          {modulo.licoes.length} lições
                        </span>
                      </button>

                      {modOpen && (
                        <div className="border-t border-surface-border/60 px-2 pb-2 space-y-1">
                          {modulo.licoes.map((licao) => {
                            const lessonOpen = licaoAberta === licao.id;
                            const lessonData = cache[licao.id];
                            const quizId = licao.quizId;

                            return (
                              <div
                                key={licao.id}
                                className="rounded-lg bg-surface-elevated/30 overflow-hidden"
                              >
                                <button
                                  type="button"
                                  disabled={!quizId}
                                  onClick={() =>
                                    openLesson(licao.id, quizId)
                                  }
                                  className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-surface-elevated/60 transition-colors disabled:opacity-50"
                                >
                                  {lessonOpen ? (
                                    <ChevronDown
                                      size={14}
                                      className="shrink-0"
                                    />
                                  ) : (
                                    <ChevronRight
                                      size={14}
                                      className="shrink-0 text-muted"
                                    />
                                  )}
                                  <span className="text-sm flex-1 min-w-0 truncate">
                                    {licao.titulo}
                                    {licao.tipo === "boss" && (
                                      <span className="ml-1.5 text-xs text-amber-400 font-medium">
                                        BOSS
                                      </span>
                                    )}
                                  </span>
                                  {lessonData?.total != null && (
                                    <span className="text-xs text-muted shrink-0">
                                      {lessonData.total} perg.
                                    </span>
                                  )}
                                </button>

                                {lessonOpen && quizId && (
                                  <div className="px-3 pb-3 space-y-3">
                                    {onAddToLesson && (
                                      <Button
                                        type="button"
                                        variant="secondary"
                                        className="text-xs py-1.5 h-auto"
                                        onClick={() =>
                                          onAddToLesson(
                                            quizId,
                                            `${modulo.titulo} — ${licao.titulo}`
                                          )
                                        }
                                      >
                                        + Nova pergunta nesta lição
                                      </Button>
                                    )}

                                    {lessonData?.loading && (
                                      <div className="flex items-center gap-2 text-xs text-muted py-2">
                                        <Loader2
                                          size={14}
                                          className="animate-spin"
                                        />
                                        Carregando perguntas…
                                      </div>
                                    )}

                                    {!lessonData?.loading &&
                                      lessonData?.loaded &&
                                      lessonData.items.length === 0 && (
                                        <p className="text-xs text-muted py-1">
                                          Nenhuma pergunta nesta lição.
                                        </p>
                                      )}

                                    {lessonData?.items.map((q, idx) => (
                                      <div
                                        key={q.id}
                                        className="rounded-xl border border-surface-border bg-background p-3 space-y-2"
                                      >
                                        <div className="flex items-start gap-2">
                                          <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap gap-1.5 mb-1.5">
                                              <span className="text-[10px] uppercase tracking-wide font-semibold text-muted">
                                                #{q.ordem + 1}
                                              </span>
                                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-elevated text-muted">
                                                {labelTipoQuestao(q.tipo)}
                                              </span>
                                              {q.dificuldade && (
                                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent">
                                                  {dificuldadeLabel(
                                                    q.dificuldade
                                                  )}
                                                </span>
                                              )}
                                            </div>
                                            <p className="text-sm leading-snug">
                                              {q.enunciado}
                                            </p>
                                          </div>
                                          <button
                                            type="button"
                                            title="Excluir pergunta"
                                            disabled={deletingId === q.id}
                                            onClick={() =>
                                              pedirExcluirPergunta(
                                                q.id,
                                                licao.id,
                                                quizId
                                              )
                                            }
                                            className="shrink-0 p-1.5 rounded-lg text-muted hover:text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-50"
                                          >
                                            {deletingId === q.id ? (
                                              <Loader2
                                                size={16}
                                                className="animate-spin"
                                              />
                                            ) : (
                                              <Trash2 size={16} />
                                            )}
                                          </button>
                                        </div>

                                        <QuestaoImagemEditor
                                          compact
                                          supabase={supabase}
                                          questaoId={q.id}
                                          imagemUrl={q.imagem_url}
                                          imagemLegenda={q.imagem_legenda ?? ""}
                                          onLegendaChange={(legenda) =>
                                            patchQuestion(licao.id, q.id, {
                                              imagem_legenda: legenda,
                                            })
                                          }
                                          onUrlChange={(url) =>
                                            patchQuestion(licao.id, q.id, {
                                              imagem_url: url,
                                              imagem_legenda: url
                                                ? q.imagem_legenda
                                                : null,
                                            })
                                          }
                                        />

                                        {q.alternativas.length > 0 && (
                                          <ul className="space-y-1 pl-1 border-l-2 border-surface-border ml-0.5">
                                            {q.alternativas.map((alt) => (
                                              <li
                                                key={alt.id}
                                                className={`text-xs pl-2 ${
                                                  q.tipo ===
                                                  "ordenacao_blocos"
                                                    ? "text-foreground"
                                                    : alt.correta
                                                      ? "text-green-400 font-medium"
                                                      : "text-muted"
                                                }`}
                                              >
                                                {q.tipo ===
                                                "ordenacao_blocos" ? (
                                                  <span>
                                                    <span className="text-muted font-mono mr-1">
                                                      {alt.ordem}.
                                                    </span>
                                                    {alt.texto}
                                                  </span>
                                                ) : (
                                                  <>
                                                    {alt.correta && (
                                                      <span className="mr-1">
                                                        ✓
                                                      </span>
                                                    )}
                                                    {alt.texto}
                                                  </>
                                                )}
                                              </li>
                                            ))}
                                          </ul>
                                        )}

                                        {q.explicacao && (
                                          <p className="text-[11px] text-muted italic border-t border-surface-border/60 pt-2">
                                            {q.explicacao}
                                          </p>
                                        )}
                                      </div>
                                    ))}

                                    {lessonData &&
                                      !lessonData.loading &&
                                      lessonData.visible <
                                        lessonData.total && (
                                        <Button
                                          type="button"
                                          variant="secondary"
                                          fullWidth
                                          className="text-sm"
                                          onClick={() =>
                                            loadMore(licao.id, quizId)
                                          }
                                        >
                                          Ver mais (
                                          {lessonData.total -
                                            lessonData.visible}{" "}
                                          restantes)
                                        </Button>
                                      )}

                                    {lessonData &&
                                      !lessonData.loading &&
                                      lessonData.total > 0 &&
                                      lessonData.visible >=
                                        lessonData.total && (
                                        <p className="text-center text-[11px] text-muted">
                                          Todas as {lessonData.total} perguntas
                                          exibidas
                                        </p>
                                      )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })}
      <ConfirmDialog
        open={pendingDelete != null}
        title="Excluir pergunta?"
        message="A pergunta e as alternativas saem de vez. Não dá para desfazer."
        confirmLabel="Excluir"
        cancelLabel="Voltar"
        loading={deletingId != null}
        loadingLabel="Excluindo…"
        onCancel={() => {
          if (deletingId) return;
          setPendingDelete(null);
        }}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}

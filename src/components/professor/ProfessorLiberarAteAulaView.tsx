"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  groupLiberarAtividadesPorMateria,
  professorLiberarEMarcarAteAula,
  professorListarAtividadesLiberar,
  professorListarMinhasTurmas,
  professorPreviewAteAula,
  type ProfessorLiberarAtividade,
  type ProfessorLiberarPreview,
  type ProfessorLiberarTurma,
} from "@/lib/data/professor-liberar";

export function ProfessorLiberarAteAulaView() {
  const supabase = createClient();
  const [turmas, setTurmas] = useState<ProfessorLiberarTurma[]>([]);
  const [atividades, setAtividades] = useState<ProfessorLiberarAtividade[]>(
    []
  );
  const [turmaId, setTurmaId] = useState("");
  const [ordemMax, setOrdemMax] = useState<number | "">("");
  const [preview, setPreview] = useState<ProfessorLiberarPreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");

  const atividadesComOrdem = useMemo(
    () =>
      atividades.filter(
        (a) => a.ordem_global != null && Number.isFinite(a.ordem_global)
      ),
    [atividades]
  );

  const gruposMateria = useMemo(
    () => groupLiberarAtividadesPorMateria(atividadesComOrdem),
    [atividadesComOrdem]
  );

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro("");
    try {
      const [t, a] = await Promise.all([
        professorListarMinhasTurmas(supabase),
        professorListarAtividadesLiberar(supabase),
      ]);
      setTurmas(t);
      setAtividades(a);
      if (t.length === 1) setTurmaId(t[0].id);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function fazerPreview() {
    if (!turmaId || ordemMax === "") {
      setErro("Selecione a turma e até qual aula parou.");
      return;
    }
    setBusy(true);
    setErro("");
    setMsg("");
    try {
      const p = await professorPreviewAteAula(supabase, {
        turmaId,
        ordemGlobalMax: Number(ordemMax),
      });
      setPreview(p);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro no preview");
      setPreview(null);
    } finally {
      setBusy(false);
    }
  }

  async function confirmar() {
    if (!turmaId || ordemMax === "" || !preview) return;
    const ok = window.confirm(
      `Isso afeta só esta turma.\n\n` +
        `Atividades até #${ordemMax}: ${preview.atividades}\n` +
        `Novas liberações: ${preview.a_liberar}\n` +
        `Entregas a marcar: ${preview.serao_marcados} (${preview.alunos} alunos)\n\n` +
        `Confirmar?`
    );
    if (!ok) return;

    setBusy(true);
    setErro("");
    setMsg("");
    try {
      const r = await professorLiberarEMarcarAteAula(supabase, {
        turmaId,
        ordemGlobalMax: Number(ordemMax),
      });
      setMsg(
        `Turma atualizada. Liberadas: ${r.liberadas} (já liberadas: ${r.ja_liberadas}). ` +
          `Entregas marcadas: ${r.inseridos} (já tinham: ${r.pulados}).`
      );
      setPreview(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao aplicar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold">Liberar até a aula</h2>
        <p className="text-sm text-muted">
          Escolha uma das suas turmas e até qual atividade ela parou. Libera o
          bypass dos 7 dias e marca essas atividades como entregues — só para
          os alunos dessa turma. Turmas de outros professores não aparecem.
        </p>
      </div>

      <Card className="space-y-3 p-4">
        <label className="block text-xs font-medium">
          Turma
          <select
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={turmaId}
            disabled={loading || busy}
            onChange={(e) => {
              setTurmaId(e.target.value);
              setPreview(null);
              setMsg("");
            }}
          >
            <option value="">Selecione…</option>
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.dia_semana} · {t.turno}
                {t.professor_nome ? ` · ${t.professor_nome}` : ""} ({t.alunos}{" "}
                alunos)
              </option>
            ))}
          </select>
        </label>

        <div>
          <p className="text-xs font-medium">Até a aula (incluída)</p>
          <p className="text-[11px] text-muted mt-0.5">
            Separado por matéria. O número (#1, #2…) continua para achar a aula.
          </p>
          <div
            role="listbox"
            aria-label="Aulas por matéria"
            className="mt-1 max-h-80 overflow-y-auto rounded-xl border border-surface-border bg-background"
          >
            {gruposMateria.length === 0 ? (
              <p className="px-3 py-2 text-sm text-muted">Nenhuma aula cadastrada.</p>
            ) : (
              gruposMateria.map((grupo) => (
                <section key={grupo.key}>
                  <div className="border-b border-accent/30 bg-accent/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-accent">
                    {grupo.label}
                    <span className="ml-2 font-normal normal-case tracking-normal text-muted">
                      {grupo.atividades.length} aula
                      {grupo.atividades.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <ul>
                    {grupo.atividades.map((a) => {
                      const selecionada = ordemMax === a.ordem_global;
                      return (
                        <li key={a.id}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={selecionada}
                            disabled={loading || busy}
                            onClick={() => {
                              setOrdemMax(a.ordem_global!);
                              setPreview(null);
                              setMsg("");
                            }}
                            className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors disabled:opacity-50 ${
                              selecionada
                                ? "bg-accent/20 font-semibold text-foreground"
                                : "text-foreground/90 hover:bg-surface-elevated"
                            }`}
                          >
                            <span className="w-8 shrink-0 tabular-nums text-muted">
                              #{a.ordem_global}
                            </span>
                            <span className="min-w-0 truncate">
                              {a.aula_numero != null && a.aula_numero > 0
                                ? `Aula ${a.aula_numero} — `
                                : ""}
                              {a.titulo
                                .replace(/^Aula\s+\d+\s*[—\-]\s*/i, "")
                                .trim()}
                              {a.ativo ? "" : " (inativa)"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>
        </div>

        {erro && <p className="text-sm text-red-400">{erro}</p>}
        {msg && <p className="text-sm text-[#58cc02]">{msg}</p>}

        {preview && (
          <div className="rounded-lg border border-surface-border bg-surface-elevated/50 px-3 py-2 text-sm space-y-1">
            <p>
              <span className="text-muted">Atividades no intervalo:</span>{" "}
              {preview.atividades}
            </p>
            <p>
              <span className="text-muted">Alunos nesta turma:</span>{" "}
              {preview.alunos}
            </p>
            <p>
              <span className="text-muted">Novas liberações:</span>{" "}
              {preview.a_liberar}{" "}
              <span className="text-muted">
                (já liberadas: {preview.ja_liberadas})
              </span>
            </p>
            <p>
              <span className="text-muted">Entregas a marcar:</span>{" "}
              {preview.serao_marcados}{" "}
              <span className="text-muted">
                (já tinham: {preview.ja_tinham})
              </span>
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-1">
          <Button
            type="button"
            variant="secondary"
            disabled={busy || loading || !turmaId || ordemMax === ""}
            onClick={() => void fazerPreview()}
          >
            Pré-visualizar
          </Button>
          <Button
            type="button"
            disabled={busy || loading || !preview}
            onClick={() => void confirmar()}
          >
            Liberar e marcar entregues
          </Button>
        </div>
      </Card>

      {loading && <p className="text-sm text-muted">Carregando…</p>}
      {!loading && turmas.length === 0 && (
        <p className="text-sm text-muted">
          Nenhuma turma vinculada ao seu nome de professor.
        </p>
      )}
    </div>
  );
}

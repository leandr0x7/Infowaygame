"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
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
  const [confirmOpen, setConfirmOpen] = useState(false);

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
      setErro(e instanceof Error ? e.message : "Não foi possível mostrar o resumo");
      setPreview(null);
    } finally {
      setBusy(false);
    }
  }

  function pedirConfirmacao() {
    if (!turmaId || ordemMax === "" || !preview) return;
    setConfirmOpen(true);
  }

  async function confirmar() {
    if (!turmaId || ordemMax === "" || !preview) return;

    setBusy(true);
    setErro("");
    setMsg("");
    try {
      const r = await professorLiberarEMarcarAteAula(supabase, {
        turmaId,
        ordemGlobalMax: Number(ordemMax),
      });
      setMsg(
        `Pronto. ${r.liberadas} atividades liberadas` +
          (r.ja_liberadas > 0 ? ` (${r.ja_liberadas} já estavam)` : "") +
          `. ${r.inseridos} entregas marcadas` +
          (r.pulados > 0 ? ` (${r.pulados} já tinham envio)` : "") +
          "."
      );
      setPreview(null);
      setConfirmOpen(false);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível atualizar a turma");
      setConfirmOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold">Liberar até a aula</h2>
        <p className="text-sm text-muted">
          Escolha a turma e até qual atividade ela já chegou. Até essa aula, os
          alunos podem seguir sem esperar 3 dias entre uma atividade e outra, e
          as atividades entram como já entregues. Quem entrar nessa turma
          depois também recebe as mesmas aulas liberadas e marcadas. Só vale
          para essa turma.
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
          <p className="text-xs font-medium">Até esta aula</p>
          <p className="text-[11px] text-muted mt-0.5">
            Aulas agrupadas por matéria. Esta aula também entra.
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
                              {a.ativo ? "" : " (em breve)"}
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
              <span className="text-muted">Atividades até essa aula:</span>{" "}
              {preview.atividades}
            </p>
            <p>
              <span className="text-muted">Alunos nesta turma:</span>{" "}
              {preview.alunos}
            </p>
            <p>
              <span className="text-muted">Vão ser liberadas agora:</span>{" "}
              {preview.a_liberar}{" "}
              <span className="text-muted">
                (já estavam: {preview.ja_liberadas})
              </span>
            </p>
            <p>
              <span className="text-muted">Vão entrar como entregues:</span>{" "}
              {preview.serao_marcados}{" "}
              <span className="text-muted">
                (já tinham envio: {preview.ja_tinham})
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
            Ver o que vai acontecer
          </Button>
          <Button
            type="button"
            disabled={busy || loading || !preview}
            onClick={pedirConfirmacao}
          >
            Liberar e marcar entregues
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirmOpen && preview != null}
        title="Liberar esta turma?"
        confirmLabel="Liberar"
        cancelLabel="Voltar"
        destructive={false}
        loading={busy}
        loadingLabel="Liberando…"
        message={
          preview ? (
            <div className="space-y-1.5">
              <p>Só esta turma muda. Os alunos passam a ver até a aula escolhida e essas atividades entram como entregues. Quem chegar depois nesta turma também recebe o mesmo recorte.</p>
              <ul className="mt-2 space-y-1 text-foreground">
                <li>
                  Aulas no recorte:{" "}
                  <span className="font-semibold tabular-nums">
                    {preview.atividades}
                  </span>
                </li>
                <li>
                  Alunos:{" "}
                  <span className="font-semibold tabular-nums">
                    {preview.alunos}
                  </span>
                </li>
                <li>
                  Liberar agora:{" "}
                  <span className="font-semibold tabular-nums">
                    {preview.a_liberar}
                  </span>
                </li>
                <li>
                  Marcar como entregues:{" "}
                  <span className="font-semibold tabular-nums">
                    {preview.serao_marcados}
                  </span>
                </li>
              </ul>
            </div>
          ) : (
            ""
          )
        }
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => void confirmar()}
      />

      {loading && <p className="text-sm text-muted">Carregando…</p>}
      {!loading && turmas.length === 0 && (
        <p className="text-sm text-muted">
          Nenhuma turma aparece no seu nome.
        </p>
      )}
    </div>
  );
}

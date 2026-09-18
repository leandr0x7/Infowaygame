"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  painelLiberarAtividadesLote,
  painelListarAtividades,
  painelListarTurmas,
  painelMarcarConcluidas,
  painelPreviewMarcar,
  type PainelAtividade,
  type PainelTurma,
} from "@/lib/data/painel";

export function PainelAtividadesView() {
  const supabase = createClient();
  const [atividades, setAtividades] = useState<PainelAtividade[]>([]);
  const [turmas, setTurmas] = useState<PainelTurma[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [turmaId, setTurmaId] = useState("");
  const [preview, setPreview] = useState<{
    serao_marcados: number;
    ja_tinham: number;
    alunos: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");
  const [motivo, setMotivo] = useState("Lançamento no meio do ano");

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      const [a, t] = await Promise.all([
        painelListarAtividades(supabase),
        painelListarTurmas(supabase),
      ]);
      setAtividades(a);
      setTurmas(t);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setPreview(null);
  }

  async function liberar() {
    if (!turmaId || selected.size === 0) {
      setErro("Selecione turma e pelo menos uma atividade.");
      return;
    }
    setBusy(true);
    setErro("");
    setMsg("");
    try {
      const result = await painelLiberarAtividadesLote(supabase, {
        atividadeIds: [...selected],
        turmaId,
      });
      setMsg(`Liberadas ${result.liberadas} atividade(s) para a turma.`);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao liberar");
    } finally {
      setBusy(false);
    }
  }

  async function fazerPreview() {
    if (!turmaId || selected.size === 0) {
      setErro("Selecione turma e atividades.");
      return;
    }
    setBusy(true);
    setErro("");
    try {
      const p = await painelPreviewMarcar(supabase, {
        atividadeIds: [...selected],
        turmaId,
      });
      setPreview(p);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível mostrar o resumo");
    } finally {
      setBusy(false);
    }
  }

  async function marcar() {
    if (!turmaId || selected.size === 0) return;
    setBusy(true);
    setErro("");
    setMsg("");
    try {
      const r = await painelMarcarConcluidas(supabase, {
        atividadeIds: [...selected],
        turmaId,
        motivo,
      });
      setMsg(
        `Marcadas: ${r.inseridos}. Já tinham resposta: ${r.pulados}.`
      );
      setPreview(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao marcar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Atividades</h2>
        <p className="text-sm text-muted">
          Escolha a turma e as atividades. Os alunos passam a poder fazê-las sem
          esperar 3 dias, e elas entram como já feitas para o coordenador ver.
        </p>
      </div>

      <Card className="space-y-3">
        <label className="block text-xs">
          Turma
          <select
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={turmaId}
            onChange={(e) => {
              setTurmaId(e.target.value);
              setPreview(null);
            }}
          >
            <option value="">Selecione…</option>
            {turmas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.professor_nome} · {t.dia_semana} · {t.turno} ({t.alunos}{" "}
                alunos)
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs">
          Motivo
          <input
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
        </label>
      </Card>

      {erro && <p className="text-sm text-red-400">{erro}</p>}
      {msg && <p className="text-sm text-[#58cc02]">{msg}</p>}

      {loading ? (
        <p className="text-sm text-muted">Carregando…</p>
      ) : (
        <div className="max-h-80 space-y-1 overflow-y-auto">
          {atividades.map((a) => (
            <label
              key={a.id}
              className="flex cursor-pointer items-start gap-2 rounded-lg border border-surface-border px-3 py-2 text-sm hover:bg-surface-elevated"
            >
              <input
                type="checkbox"
                className="mt-1"
                checked={selected.has(a.id)}
                onChange={() => toggle(a.id)}
              />
              <span>
                <span className="font-medium">
                  #{a.ordem_global ?? a.aula_numero ?? "—"} {a.titulo}
                </span>
                <span className="block text-[11px] text-muted">
                  {!a.ativo && "(em breve)"}
                </span>
              </span>
            </label>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="button" disabled={busy} onClick={() => void liberar()}>
          Liberar selecionadas
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={() => void fazerPreview()}
        >
          Ver o que vai ser marcado
        </Button>
      </div>

      {preview && (
        <Card className="space-y-3 border-accent/30">
          <p className="text-sm">
            Alunos na turma: <strong>{preview.alunos}</strong>
            <br />
            Vão ser marcadas: <strong>{preview.serao_marcados}</strong>
            <br />
            Já tinham envio: <strong>{preview.ja_tinham}</strong>
          </p>
          <Button type="button" disabled={busy} onClick={() => void marcar()}>
            Confirmar: marcar como feitas
          </Button>
        </Card>
      )}
    </div>
  );
}

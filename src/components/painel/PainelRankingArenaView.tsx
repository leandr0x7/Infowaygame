"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  painelListarRankingArena,
  painelSetPontosArena,
  painelSetRankingOculto,
  painelSetArenaDificuldade,
  type PainelRankingArenaItem,
  type PainelRankingArenaResult,
} from "@/lib/data/painel";

export function PainelRankingArenaView() {
  const supabase = useMemo(() => createClient(), []);
  const [busca, setBusca] = useState("");
  const [buscaDebounced, setBuscaDebounced] = useState("");
  const [data, setData] = useState<PainelRankingArenaResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [difId, setDifId] = useState<string | null>(null);
  const [difNivel, setDifNivel] = useState<"normal" | "alto">("normal");
  const [difPa, setDifPa] = useState("");

  useEffect(() => {
    const t = window.setTimeout(() => setBuscaDebounced(busca), 300);
    return () => window.clearTimeout(t);
  }, [busca]);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro("");
    try {
      const res = await painelListarRankingArena(supabase, {
        busca: buscaDebounced,
        limit: 100,
      });
      setData(res);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar ranking");
    } finally {
      setLoading(false);
    }
  }, [supabase, buscaDebounced]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  function abrirEdicao(item: PainelRankingArenaItem) {
    setEditId(item.profile_id);
    setDraft(String(item.pontos_temporada));
    setMsg("");
    setErro("");
  }

  async function salvar(item: PainelRankingArenaItem) {
    const n = Number.parseInt(draft, 10);
    if (!Number.isFinite(n) || n < 0) {
      setErro("Informe um número inteiro ≥ 0.");
      return;
    }
    setSaving(true);
    setErro("");
    setMsg("");
    try {
      const res = await painelSetPontosArena(supabase, item.profile_id, n);
      setMsg(
        `@${res.username}: ${res.pontos_antes ?? 0} → ${res.pontos_temporada} PA`
      );
      setEditId(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar pontos");
    } finally {
      setSaving(false);
    }
  }

  async function alternarOculto(item: PainelRankingArenaItem) {
    const ocultar = !item.ranking_oculto;
    setSaving(true);
    setErro("");
    setMsg("");
    try {
      await painelSetRankingOculto(supabase, item.profile_id, ocultar);
      setMsg(
        ocultar
          ? `@${item.username} oculto do ranking (continua acumulando PA)`
          : `@${item.username} voltou a aparecer no ranking`
      );
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao alterar visibilidade");
    } finally {
      setSaving(false);
    }
  }

  function abrirDificuldade(item: PainelRankingArenaItem) {
    setDifId(item.profile_id);
    setDifNivel(item.arena_dificuldade ?? "normal");
    setDifPa(item.arena_dificuldade_alto_pa ? String(item.arena_dificuldade_alto_pa) : "");
    setMsg("");
    setErro("");
  }

  async function salvarDificuldade(item: PainelRankingArenaItem) {
    const pa = difPa.trim() ? Number.parseInt(difPa, 10) : null;
    if (pa != null && (!Number.isFinite(pa) || pa < 0)) {
      setErro("PA inválido: deixe vazio ou use um número ≥ 0.");
      return;
    }
    setSaving(true);
    setErro("");
    setMsg("");
    try {
      await painelSetArenaDificuldade(supabase, item.profile_id, difNivel, difNivel === "alto" ? pa : null);
      setMsg(
        difNivel === "normal"
          ? `@${item.username}: dificuldade normal`
          : pa
            ? `@${item.username}: dificuldade alta a partir de ${pa.toLocaleString("pt-BR")} PA`
            : `@${item.username}: dificuldade alta`
      );
      setDifId(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao salvar dificuldade");
    } finally {
      setSaving(false);
    }
  }

  const temporada = data?.temporada;
  const itens = data?.itens ?? [];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Ranking Arena — pontos</h2>
        <p className="mt-1 text-sm text-muted">
          Altere os pontos da temporada ativa no ranking. Alunos e professores
          aparecem na lista. A posição é recalculada automaticamente.
          Dificuldade alta: na Ranqueada os acertos valem metade (2/3/4 em vez de
          4/6/8); clique na dificuldade para mudar.
        </p>
        {temporada ? (
          <p className="mt-2 text-xs text-muted">
            Temporada:{" "}
            <span className="font-semibold text-foreground">
              {temporada.slug}
            </span>
            {" · "}
            {temporada.inicio} → {temporada.fim}
          </p>
        ) : (
          !loading && (
            <p className="mt-2 text-xs text-amber-600">
              Nenhuma temporada ativa.
            </p>
          )
        )}
      </div>

      <Card className="space-y-3">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-muted uppercase tracking-wide">
            Buscar aluno ou professor
          </span>
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Nome, @username…"
            className="w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2.5 text-sm"
          />
        </label>

        {erro && <p className="text-sm text-red-400">{erro}</p>}
        {msg && <p className="text-sm text-emerald-500">{msg}</p>}

        {loading ? (
          <p className="text-sm text-muted">Carregando…</p>
        ) : itens.length === 0 ? (
          <p className="text-sm text-muted">Nenhum perfil encontrado.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-surface-border">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-surface-elevated text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Perfil</th>
                  <th className="px-3 py-2">Turma</th>
                  <th className="px-3 py-2">Pontos</th>
                  <th className="px-3 py-2">Dificuldade</th>
                  <th className="px-3 py-2">Ação</th>
                </tr>
              </thead>
              <tbody>
                {itens.map((item) => {
                  const editing = editId === item.profile_id;
                  return (
                    <tr
                      key={item.profile_id}
                      className={`border-t border-surface-border ${
                        item.eu ? "bg-accent/5" : ""
                      }`}
                    >
                      <td className="px-3 py-2 tabular-nums text-muted">
                        {item.posicao}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2 font-medium">
                          {item.display_name}
                          {item.eu ? (
                            <span className="rounded-full bg-accent/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                              você
                            </span>
                          ) : null}
                          {item.role === "teacher" || item.role === "admin" ? (
                            <span className="rounded-full bg-surface-elevated px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                              {item.role === "admin" ? "admin" : "professor"}
                            </span>
                          ) : null}
                          {item.ranking_oculto ? (
                            <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-500">
                              oculto no ranking
                            </span>
                          ) : null}
                        </div>
                        <div className="text-xs text-muted">
                          @{item.username}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-xs text-muted">
                        {item.professor_nome
                          ? `${item.professor_nome} · ${item.dia_semana ?? "—"} ${item.turno ?? ""}`
                          : "—"}
                      </td>
                      <td className="px-3 py-2">
                        {editing ? (
                          <input
                            type="number"
                            min={0}
                            inputMode="numeric"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            className="w-28 rounded-lg border border-accent/50 bg-surface-elevated px-2 py-1.5 text-sm tabular-nums"
                            autoFocus
                          />
                        ) : (
                          <span className="font-semibold tabular-nums">
                            {item.pontos_temporada.toLocaleString("pt-BR")}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-xs">
                        {difId === item.profile_id ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <select
                              value={difNivel}
                              onChange={(e) => setDifNivel(e.target.value as "normal" | "alto")}
                              className="rounded-lg border border-accent/50 bg-surface-elevated px-2 py-1.5 text-xs"
                            >
                              <option value="normal">Normal</option>
                              <option value="alto">Alto (acertos valem metade)</option>
                            </select>
                            {difNivel === "alto" && (
                              <input
                                type="number"
                                min={0}
                                inputMode="numeric"
                                value={difPa}
                                onChange={(e) => setDifPa(e.target.value)}
                                placeholder="a partir de PA (opcional)"
                                className="w-44 rounded-lg border border-surface-border bg-surface-elevated px-2 py-1.5 text-xs tabular-nums"
                              />
                            )}
                            <Button size="sm" variant="duolingo" disabled={saving} onClick={() => void salvarDificuldade(item)}>
                              Salvar
                            </Button>
                            <Button size="sm" variant="secondary" disabled={saving} onClick={() => setDifId(null)}>
                              Cancelar
                            </Button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => abrirDificuldade(item)}
                            className="text-left hover:underline"
                            title="Alterar dificuldade"
                          >
                            {item.arena_dificuldade === "alto" ? (
                              <span
                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                                  item.dificuldade_alta_ativa
                                    ? "bg-red-500/20 text-red-400"
                                    : "bg-amber-500/20 text-amber-500"
                                }`}
                              >
                                {item.arena_dificuldade_alto_pa
                                  ? `Alto a partir de ${item.arena_dificuldade_alto_pa.toLocaleString("pt-BR")} PA${
                                      item.dificuldade_alta_ativa ? "" : " · aguardando"
                                    }`
                                  : "Alto"}
                              </span>
                            ) : (
                              <span className="text-muted">Normal</span>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {editing ? (
                          <div className="flex flex-wrap gap-1.5">
                            <Button
                              size="sm"
                              variant="duolingo"
                              disabled={saving}
                              onClick={() => void salvar(item)}
                            >
                              Salvar
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={saving}
                              onClick={() => setEditId(null)}
                            >
                              Cancelar
                            </Button>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => abrirEdicao(item)}
                            >
                              Alterar
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              disabled={saving}
                              onClick={() => void alternarOculto(item)}
                            >
                              {item.ranking_oculto ? "Mostrar no ranking" : "Ocultar"}
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

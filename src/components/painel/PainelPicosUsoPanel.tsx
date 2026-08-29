"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import {
  painelUsoSimultaneo,
  type PainelUsoSimultaneo,
  type UsoPicoDetalhe,
} from "@/lib/data/painel";

function fmt(n: number | null | undefined) {
  if (n == null) return "—";
  return n.toLocaleString("pt-BR");
}

function fmtWhen(iso: string | null | undefined) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-surface-border bg-background/50 px-3 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-0.5 text-xl font-black tabular-nums text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-[10px] text-muted">{hint}</p> : null}
    </div>
  );
}

function SparkBars({
  points,
}: {
  points: { online_count: number; rotulo: string }[];
}) {
  const max = Math.max(1, ...points.map((p) => p.online_count));
  const shown =
    points.length > 96
      ? points.filter((_, i) => i % Math.ceil(points.length / 96) === 0)
      : points;

  if (shown.length === 0) {
    return (
      <p className="text-xs text-muted">
        Ainda sem amostras nas últimas 24h. Elas começam assim que alguém usa o
        app (heartbeat ~1/min).
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex h-28 items-end gap-px overflow-hidden rounded-lg border border-surface-border bg-background/40 px-1 pt-2 pb-1">
        {shown.map((p, i) => (
          <div
            key={`${p.rotulo}-${i}`}
            title={`${p.rotulo} · ${p.online_count} online`}
            className="min-w-0 flex-1 rounded-t-sm bg-accent/80 transition-opacity hover:opacity-100 opacity-85"
            style={{ height: `${Math.max(4, (p.online_count / max) * 100)}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-muted tabular-nums">
        <span>{shown[0]?.rotulo}</span>
        <span>máx. {fmt(max)}</span>
        <span>{shown[shown.length - 1]?.rotulo}</span>
      </div>
    </div>
  );
}

function PicoHint(p: UsoPicoDetalhe | null | undefined) {
  if (!p) return "sem registro ainda";
  return `${fmt(p.online_count)} · ${fmtWhen(p.amostrado_em)} · ${fmt(p.alunos_count)} alunos`;
}

const REFRESH_MS = 30_000;

export function PainelPicosUsoPanel() {
  const [data, setData] = useState<PainelUsoSimultaneo | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [dias, setDias] = useState(14);

  const load = useCallback(async () => {
    try {
      const supabase = createClient();
      const m = await painelUsoSimultaneo(supabase, dias);
      setData(m);
      setErro(null);
      setUpdatedAt(new Date());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao carregar picos");
    } finally {
      setLoading(false);
    }
  }, [dias]);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), REFRESH_MS);
    return () => window.clearInterval(id);
  }, [load]);

  const amostras = useMemo(
    () =>
      (data?.amostras_24h ?? []).map((a) => ({
        online_count: a.online_count,
        rotulo: a.rotulo,
      })),
    [data]
  );

  if (loading && !data) {
    return (
      <Card>
        <p className="text-sm text-muted">Carregando picos de uso…</p>
      </Card>
    );
  }

  if (erro && !data) {
    return (
      <Card>
        <p className="text-sm text-red-400">{erro}</p>
        <button
          type="button"
          onClick={() => void load()}
          className="mt-2 text-xs font-semibold text-accent hover:underline"
        >
          Tentar de novo
        </button>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Picos de uso simultâneo</h2>
          <p className="text-xs text-muted">
            Online = last_seen nos últimos {data.janela_online_min} min · amostra
            a cada ~{data.amostra_intervalo_seg}s · fuso {data.timezone}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-[10px] text-muted">
            Janela
            <select
              value={dias}
              onChange={(e) => setDias(Number(e.target.value))}
              className="rounded-md border border-surface-border bg-background px-2 py-1 text-xs text-foreground"
            >
              <option value={7}>7 dias</option>
              <option value={14}>14 dias</option>
              <option value={30}>30 dias</option>
              <option value={90}>90 dias</option>
            </select>
          </label>
          {updatedAt && (
            <span className="text-[10px] text-muted tabular-nums">
              Atualizado {updatedAt.toLocaleTimeString("pt-BR")}
            </span>
          )}
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-full border border-surface-border px-3 py-1 text-xs font-semibold hover:border-accent/40 hover:text-accent"
          >
            Atualizar
          </button>
        </div>
      </div>

      {erro && (
        <p className="text-xs text-amber-400">Última atualização falhou: {erro}</p>
      )}

      <Card>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric
            label="Online agora"
            value={fmt(data.online_agora)}
            hint="janela de 3 min"
          />
          <Metric
            label="Pico hoje"
            value={fmt(data.pico_hoje?.online_count)}
            hint={PicoHint(data.pico_hoje)}
          />
          <Metric
            label="Pico 7 dias"
            value={fmt(data.pico_7d?.online_count)}
            hint={PicoHint(data.pico_7d)}
          />
          <Metric
            label="Recorde global"
            value={fmt(data.pico_global?.online_count)}
            hint={PicoHint(data.pico_global)}
          />
        </div>
      </Card>

      <Card>
        <h3 className="mb-3 text-sm font-bold">Últimas 24 horas</h3>
        <SparkBars points={amostras} />
      </Card>

      <div className="grid gap-3 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 text-sm font-bold">Top horários (pico)</h3>
          {(data.top_picos_hora?.length ?? 0) === 0 ? (
            <p className="text-xs text-muted">Sem picos registrados ainda.</p>
          ) : (
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-surface-elevated text-[10px] uppercase text-muted">
                  <tr>
                    <th className="py-1.5 pr-2">Dia</th>
                    <th className="py-1.5 pr-2">Hora</th>
                    <th className="py-1.5 pr-2">Online</th>
                    <th className="py-1.5 pr-2">Alunos</th>
                    <th className="py-1.5">Quando</th>
                  </tr>
                </thead>
                <tbody>
                  {data.top_picos_hora.map((r) => (
                    <tr
                      key={r.periodo_chave}
                      className="border-t border-surface-border/60"
                    >
                      <td className="py-1.5 pr-2 tabular-nums">{r.dia_label}</td>
                      <td className="py-1.5 pr-2 tabular-nums">{r.hora_label}</td>
                      <td className="py-1.5 pr-2 font-bold tabular-nums">
                        {fmt(r.online_count)}
                      </td>
                      <td className="py-1.5 pr-2 tabular-nums">
                        {fmt(r.alunos_count)}
                      </td>
                      <td className="py-1.5 text-muted tabular-nums">
                        {r.pico_em_label}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-3 text-sm font-bold">Resumo por dia</h3>
          {(data.resumo_dias?.length ?? 0) === 0 ? (
            <p className="text-xs text-muted">Sem amostras no período.</p>
          ) : (
            <div className="max-h-72 overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-surface-elevated text-[10px] uppercase text-muted">
                  <tr>
                    <th className="py-1.5 pr-2">Dia</th>
                    <th className="py-1.5 pr-2">Pico</th>
                    <th className="py-1.5 pr-2">Média</th>
                    <th className="py-1.5 pr-2">Alunos</th>
                    <th className="py-1.5">Amostras</th>
                  </tr>
                </thead>
                <tbody>
                  {data.resumo_dias.map((r) => (
                    <tr
                      key={String(r.dia)}
                      className="border-t border-surface-border/60"
                    >
                      <td className="py-1.5 pr-2 tabular-nums">{r.dia_label}</td>
                      <td className="py-1.5 pr-2 font-bold tabular-nums">
                        {fmt(r.pico)}
                      </td>
                      <td className="py-1.5 pr-2 tabular-nums">{fmt(r.media)}</td>
                      <td className="py-1.5 pr-2 tabular-nums">
                        {fmt(r.pico_alunos)}
                      </td>
                      <td className="py-1.5 tabular-nums text-muted">
                        {fmt(r.amostras)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h3 className="mb-3 text-sm font-bold">Picos por dia (detalhe)</h3>
        {(data.picos_por_dia?.length ?? 0) === 0 ? (
          <p className="text-xs text-muted">Sem picos diários ainda.</p>
        ) : (
          <div className="max-h-56 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-surface-elevated text-[10px] uppercase text-muted">
                <tr>
                  <th className="py-1.5 pr-2">Dia</th>
                  <th className="py-1.5 pr-2">Pico</th>
                  <th className="py-1.5 pr-2">Alunos</th>
                  <th className="py-1.5 pr-2">Profs</th>
                  <th className="py-1.5">Horário do pico</th>
                </tr>
              </thead>
              <tbody>
                {data.picos_por_dia.map((r) => (
                  <tr
                    key={r.periodo_chave}
                    className="border-t border-surface-border/60"
                  >
                    <td className="py-1.5 pr-2 tabular-nums">{r.dia_label}</td>
                    <td className="py-1.5 pr-2 font-bold tabular-nums">
                      {fmt(r.online_count)}
                    </td>
                    <td className="py-1.5 pr-2 tabular-nums">
                      {fmt(r.alunos_count)}
                    </td>
                    <td className="py-1.5 pr-2 tabular-nums">
                      {fmt(r.professores_count)}
                    </td>
                    <td className="py-1.5 text-muted tabular-nums">
                      {r.pico_em_label}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

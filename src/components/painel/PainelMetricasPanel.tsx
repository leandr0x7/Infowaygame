"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import {
  painelMetricas,
  type PainelMetricas,
} from "@/lib/data/painel";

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

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <h3 className="mb-3 text-sm font-bold">{title}</h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{children}</div>
    </Card>
  );
}

function fmt(n: number | undefined | null) {
  if (n == null) return "—";
  return n.toLocaleString("pt-BR");
}

const REFRESH_MS = 30_000;

export function PainelMetricasPanel() {
  const [data, setData] = useState<PainelMetricas | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    try {
      const supabase = createClient();
      const m = await painelMetricas(supabase);
      setData(m);
      setErro(null);
      setUpdatedAt(new Date());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao carregar métricas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const id = window.setInterval(() => void load(), REFRESH_MS);
    return () => window.clearInterval(id);
  }, [load]);

  if (loading && !data) {
    return (
      <Card>
        <p className="text-sm text-muted">Carregando métricas…</p>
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

  const { presenca: p, contas: c, turmas: t, conteudo: ct, engajamento: e, economia: ec, loja: l } =
    data;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">Monitoramento</h2>
          <p className="text-xs text-muted">
            Contagens agregadas · atualiza a cada 30s · sem listar perfis
          </p>
        </div>
        <div className="flex items-center gap-2">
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

      <Section title="Presença">
        <Metric label="Online agora" value={fmt(p.online_agora)} hint="últimos 3 min" />
        <Metric label="Ativos 1h" value={fmt(p.ativos_1h)} />
        <Metric label="Ativos 24h" value={fmt(p.ativos_24h)} />
        <Metric label="Ativos 7d" value={fmt(p.ativos_7d)} />
        <Metric label="Nunca vistos" value={fmt(p.nunca_vistos)} hint="sem last_seen" />
      </Section>

      <Section title="Contas">
        <Metric label="Total" value={fmt(c.total)} />
        <Metric label="Alunos" value={fmt(c.alunos)} />
        <Metric label="Professores" value={fmt(c.professores)} />
        <Metric label="Admins" value={fmt(c.gestores)} />
        <Metric label="Novos hoje" value={fmt(c.cadastrados_hoje)} />
        <Metric label="Novos 7d" value={fmt(c.cadastrados_7d)} />
        <Metric label="Novos 30d" value={fmt(c.cadastrados_30d)} />
        <Metric label="Outros roles" value={fmt(c.outros)} />
      </Section>

      <Section title="Turmas">
        <Metric label="Turmas" value={fmt(t.total)} />
        <Metric label="Com alunos" value={fmt(t.com_alunos)} />
        <Metric label="Alunos sem turma" value={fmt(t.alunos_sem_turma)} />
      </Section>

      <Section title="Engajamento">
        <Metric label="Quizzes hoje" value={fmt(e.quizzes_hoje)} />
        <Metric label="Quizzes 7d" value={fmt(e.quizzes_7d)} />
        <Metric label="Arena hoje" value={fmt(e.arena_partidas_hoje)} />
        <Metric label="Arena 7d" value={fmt(e.arena_partidas_7d)} />
        <Metric label="Duelos abertos" value={fmt(e.duelos_abertos)} hint="~2h" />
        <Metric label="Ofensiva ativa" value={fmt(e.ofensiva_ativa)} />
      </Section>

      <Section title="Conteúdo">
        <Metric label="Questões" value={fmt(ct.questoes)} />
        <Metric label="Variantes" value={fmt(ct.variantes)} />
        <Metric label="Trilhas" value={fmt(ct.trilhas)} />
        <Metric label="Lições" value={fmt(ct.licoes)} />
        <Metric label="Atividades" value={fmt(ct.atividades)} />
      </Section>

      <Section title="Economia / Loja">
        <Metric label="Moedas em circulação" value={fmt(ec.moedas_em_circulacao)} />
        <Metric label="Média moedas/aluno" value={fmt(ec.media_moedas_aluno)} />
        <Metric label="Códigos ativos" value={fmt(ec.codigos_ativos)} />
        <Metric label="Resgates 7d" value={fmt(ec.resgates_codigos_7d)} />
        <Metric label="Itens loja" value={fmt(l.itens)} />
        <Metric label="Compras total" value={fmt(l.compras_total)} />
        <Metric label="Compras 7d" value={fmt(l.compras_7d)} />
      </Section>
    </div>
  );
}

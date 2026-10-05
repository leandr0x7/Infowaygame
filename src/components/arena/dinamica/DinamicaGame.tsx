"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Crown, Users, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/useProfile";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { CodigoInput, normalizarCodigo } from "@/components/arena/CodigoInput";
import { QuizQuestionRenderer, type QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import { buildArenaRpcParams, type ArenaAnswerInput } from "@/lib/quiz/arena-answer";
import type { QuestaoCompetitiva } from "@/components/arena/arena-shared";
import type { Questao } from "@/types/database";
import {
  DUELO_NIVEIS,
  TRILHAS_DUELO_ESSENCIAIS,
  TRILHA_DUELO_AVANCADA,
  type DueloNivelFiltro,
} from "@/types/arena-duelo";

type Status = "lobby" | "pergunta" | "resultado" | "finalizada" | "cancelada";

interface Participante {
  profile_id: string;
  nome: string;
  avatar_url: string | null;
  apelido: string | null;
  time: number | null;
  pontos: number;
  acertos: number;
}

interface DinamicaPayload {
  id: string;
  codigo: string;
  titulo: string | null;
  trilhas: string[];
  dificuldade: string;
  total_questoes: number;
  status: Status;
  pergunta_atual: number;
  pergunta_inicio: string | null;
  agora: string;
  respondidas: number;
  sou_professor: boolean;
  questao:
    | (Omit<QuestaoCompetitiva, "alternativas"> & {
        alternativas: { id: string; texto: string; ordem: number; correta: boolean | null }[];
      })
    | null;
  stats: {
    respostas: number;
    acertos: number;
    erros: number;
    sem_resposta: number;
    por_alternativa: Record<string, number>;
  } | null;
  respostas_alunos:
    | { profile_id: string; nome: string; correta: boolean; respondeu: boolean; tempo_ms: number; pontos: number }[]
    | null;
  participantes: Participante[];
  modo: "individual" | "times";
  tamanho_time: number | null;
  meu_time: number | null;
  times: { idx: number; pontos: number; acertos: number; membros: string[] }[];
  minha_resposta: { alternativa_id: string | null; pontos: number; correta: boolean | null } | null;
}

const TRILHAS = [...TRILHAS_DUELO_ESSENCIAIS, TRILHA_DUELO_AVANCADA];
const LETRAS = "ABCDEFGH";

function rpcErro(err: { message?: string } | null, fallback: string) {
  return err?.message?.replace(/^.*?ERROR:\s*/i, "").trim() || fallback;
}

/** Estado da dinâmica + realtime. Qualquer mudança nas tabelas → recarrega o payload. */
function useDinamica() {
  const supabase = useRef(createClient()).current;
  const [d, setD] = useState<DinamicaPayload | null>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const offsetRef = useRef(0);

  const aplicar = useCallback((p: DinamicaPayload) => {
    offsetRef.current = Date.parse(p.agora) - Date.now();
    setD(p);
  }, []);

  const rpc = useCallback(
    async (fn: string, args: Record<string, unknown>, fallback: string) => {
      setLoading(true);
      setErro("");
      const { data, error } = await supabase.rpc(fn, args);
      setLoading(false);
      if (error || !data) {
        setErro(rpcErro(error, fallback));
        return null;
      }
      return data;
    },
    [supabase]
  );

  const refresh = useCallback(
    async (id: string) => {
      const { data } = await supabase.rpc("obter_dinamica", { p_id: id });
      if (data) aplicar(data as DinamicaPayload);
    },
    [supabase, aplicar]
  );

  const id = d?.id;
  useEffect(() => {
    if (!id) return;
    const reload = () => void refresh(id);
    const ch = supabase
      .channel(`dinamica:${id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "dinamica", filter: `id=eq.${id}` }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "dinamica_participantes", filter: `dinamica_id=eq.${id}` }, reload)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "dinamica_respostas", filter: `dinamica_id=eq.${id}` }, reload)
      .subscribe();
    // Rede fraca: garante que ninguém fica preso numa tela velha.
    const poll = setInterval(reload, 5000);
    return () => {
      clearInterval(poll);
      void supabase.removeChannel(ch);
    };
  }, [id, supabase, refresh]);

  const run = useCallback(
    async (fn: string, args: Record<string, unknown>, fallback: string) => {
      const data = await rpc(fn, args, fallback);
      if (data) aplicar(data as DinamicaPayload);
      return data;
    },
    [rpc, aplicar]
  );

  return {
    d,
    erro,
    loading,
    offsetRef,
    criar: (trilhas: string[], dificuldade: DueloNivelFiltro, total: number, titulo: string, tempo: number | null, tamTime: number) =>
      run(
        "criar_dinamica",
        {
          p_trilhas: trilhas,
          p_dificuldade: dificuldade,
          p_total: total,
          p_titulo: titulo,
          p_tempo_seg: tempo,
          p_modo: tamTime > 1 ? "times" : "individual",
          p_tamanho_time: tamTime > 1 ? tamTime : null,
        },
        "Não foi possível criar."
      ),
    apelido: (apelido: string) => d && run("apelido_dinamica", { p_id: d.id, p_apelido: apelido }, "Não foi possível trocar o nome."),
    entrar: (codigo: string) => run("entrar_dinamica", { p_codigo: codigo }, "Não foi possível entrar."),
    avancar: () => d && run("avancar_dinamica", { p_id: d.id }, "Não foi possível avançar."),
    encerrar: () => d && run("encerrar_dinamica", { p_id: d.id }, "Não foi possível encerrar."),
    responder: async (alternativaId: string | null, respostaJson: Record<string, unknown>) => {
      if (!d) return;
      const ok = await rpc(
        "responder_dinamica",
        { p_id: d.id, p_ordem: d.pergunta_atual, p_alternativa_id: alternativaId, p_resposta_json: respostaJson },
        "Não foi possível enviar a resposta."
      );
      if (ok) await refresh(d.id);
    },
    sair: () => setD(null),
  };
}

/** Segundos restantes da pergunta, no relógio do servidor. */
function useRestante(d: DinamicaPayload | null, offsetMs: number) {
  const [agora, setAgora] = useState(() => Date.now());
  const ativo = d?.status === "pergunta";
  useEffect(() => {
    if (!ativo) return;
    const t = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(t);
  }, [ativo]);
  if (!d?.pergunta_inicio || !d.questao) return 0;
  const fim = Date.parse(d.pergunta_inicio) + d.questao.tempo_max_seg * 1000;
  return Math.max(0, Math.ceil((fim - (agora + offsetMs)) / 1000));
}

// ── Peças visuais ─────────────────────────────────────────────────────────

function Enunciado({ q }: { q: NonNullable<DinamicaPayload["questao"]> }) {
  return (
    <Card className="space-y-2">
      <p className="text-base font-semibold leading-snug">{q.enunciado}</p>
      {q.imagem_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={q.imagem_url} alt={q.imagem_legenda ?? ""} className="mx-auto max-h-48 rounded-lg" />
      )}
    </Card>
  );
}

/** Barras de votos por alternativa (correta em verde quando revelada). */
function VotosPorAlternativa({ d }: { d: DinamicaPayload }) {
  const q = d.questao;
  if (!q || !d.stats) return null;
  const total = Math.max(1, d.stats.respostas);
  return (
    <div className="space-y-2">
      {q.alternativas.map((a, i) => {
        const n = d.stats!.por_alternativa[a.id] ?? 0;
        const pct = Math.round((n / total) * 100);
        const certa = a.correta === true;
        return (
          <div
            key={a.id}
            className={`relative overflow-hidden rounded-xl border px-3 py-2 ${
              certa ? "border-emerald-400/60" : "border-surface-border"
            }`}
          >
            <div
              className={`absolute inset-y-0 left-0 ${certa ? "bg-emerald-500/25" : "bg-accent/15"}`}
              style={{ width: `${pct}%`, transition: "width .4s" }}
            />
            <div className="relative flex items-center gap-2 text-sm">
              <span className="font-black text-muted">{LETRAS[i]}</span>
              <span className="min-w-0 flex-1">{a.texto}</span>
              {certa && <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />}
              <span className="shrink-0 font-bold tabular-nums">
                {n} · {pct}%
              </span>
            </div>
          </div>
        );
      })}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-emerald-500/15 py-1.5">
          <p className="text-lg font-black text-emerald-400">{d.stats.acertos}</p>acertaram
        </div>
        <div className="rounded-lg bg-rose-500/15 py-1.5">
          <p className="text-lg font-black text-rose-400">{d.stats.erros}</p>erraram
        </div>
        <div className="rounded-lg bg-surface-elevated py-1.5">
          <p className="text-lg font-black">{d.stats.sem_resposta}</p>sem resposta
        </div>
      </div>
    </div>
  );
}

function Avatar({ p, size }: { p: Participante; size: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent/30 font-black text-white"
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {p.avatar_url ? <AvatarImage src={p.avatar_url} alt="" fill /> : p.nome.charAt(0).toUpperCase()}
    </span>
  );
}

/** Quem está na sala (visível para alunos e professor). */
function ListaParticipantes({ d, meuId }: { d: DinamicaPayload; meuId?: string }) {
  return (
    <Card className="space-y-2">
      <p className="flex items-center gap-1.5 text-sm font-bold">
        <Users size={16} /> {d.participantes.length} na sala
      </p>
      {d.participantes.length === 0 && <p className="text-sm text-muted">Aguardando alunos entrarem com o código…</p>}
      <div className="flex flex-wrap gap-1.5">
        {d.participantes.map((p) => (
          <span
            key={p.profile_id}
            className={`flex items-center gap-1.5 rounded-full py-1 pl-1 pr-3 text-xs font-semibold ${
              p.profile_id === meuId ? "bg-accent/25 ring-1 ring-accent/50" : "bg-surface-elevated"
            }`}
          >
            <Avatar p={p} size={22} />
            {p.nome}
          </span>
        ))}
      </div>
    </Card>
  );
}

/** Pódio dos 3 primeiros (2º · 1º · 3º). */
function Podio({ d }: { d: DinamicaPayload }) {
  const top = d.participantes.slice(0, 3);
  if (top.length === 0) return null;
  const ordem = [top[1], top[0], top[2]];
  const alturas = ["h-20", "h-28", "h-14"];
  const cores = ["bg-slate-300 text-slate-900", "bg-amber-400 text-amber-950", "bg-orange-700 text-orange-50"];
  const lugar = [2, 1, 3];
  return (
    <div className="flex items-end justify-center gap-2 pt-4">
      {ordem.map((p, i) =>
        p ? (
          <div key={p.profile_id} className="flex w-28 flex-col items-center gap-1">
            {lugar[i] === 1 && <Crown size={22} className="text-amber-400" />}
            <Avatar p={p} size={lugar[i] === 1 ? 64 : 48} />
            <p className="w-full truncate text-center text-sm font-bold">{p.nome}</p>
            <p className="text-xs font-semibold text-accent">{p.pontos} pts</p>
            <div className={`flex w-full items-start justify-center rounded-t-xl pt-1 text-2xl font-black ${alturas[i]} ${cores[i]}`}>
              {lugar[i]}º
            </div>
          </div>
        ) : (
          <div key={i} className="w-28" />
        )
      )}
    </div>
  );
}

const COR_TIME = ["#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#a855f7", "#06b6d4", "#ec4899", "#84cc16"];
export const corTime = (idx: number) => COR_TIME[(idx - 1) % COR_TIME.length]!;

function SeloTime({ idx }: { idx: number }) {
  return (
    <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-black text-white" style={{ backgroundColor: corTime(idx) }}>
      Você está no Time {idx}
    </span>
  );
}

/** Placar dos times (pontos normalizados quando um time tem 1 a menos). */
function RankingTimes({ d }: { d: DinamicaPayload }) {
  if (d.modo !== "times" || d.times.length === 0) return null;
  return (
    <Card className="space-y-1.5">
      <h3 className="flex items-center gap-1.5 text-sm font-bold">
        <Users size={16} /> Placar dos times
      </h3>
      {d.times.map((t, i) => (
        <div
          key={t.idx}
          className={`rounded-xl px-2.5 py-1.5 text-sm ${t.idx === d.meu_time ? "ring-2 ring-white/60" : ""}`}
          style={{ backgroundColor: corTime(t.idx) + "33" }}
        >
          <div className="flex items-center gap-2">
            <span className="w-6 font-black">{i + 1}º</span>
            <span className="flex-1 font-bold" style={{ color: corTime(t.idx) }}>
              Time {t.idx}
            </span>
            <span className="text-xs text-muted">{t.acertos} ✔</span>
            <span className="font-black tabular-nums">{t.pontos}</span>
          </div>
          <p className="truncate pl-8 text-[11px] text-muted">{t.membros.join(" · ")}</p>
        </div>
      ))}
    </Card>
  );
}

function Ranking({ d, meuId, limite = 10 }: { d: DinamicaPayload; meuId?: string; limite?: number }) {
  const lista = d.participantes;
  const minhaPos = lista.findIndex((p) => p.profile_id === meuId);
  return (
    <Card className="space-y-1.5">
      <h3 className="flex items-center gap-1.5 text-sm font-bold">
        <Crown size={16} className="text-amber-400" /> Ranking
      </h3>
      {lista.length === 0 && <p className="text-xs text-muted">Ninguém entrou ainda.</p>}
      {lista.slice(0, limite).map((p, i) => (
        <div
          key={p.profile_id}
          className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm ${
            p.profile_id === meuId ? "bg-accent/20 ring-1 ring-accent/40" : "bg-surface-elevated/60"
          }`}
        >
          <span className="w-6 text-center font-black text-muted">{i + 1}º</span>
          <span className="min-w-0 flex-1 truncate">{p.nome}</span>
          <span className="text-xs text-muted">{p.acertos} ✔</span>
          <span className="font-black tabular-nums text-accent">{p.pontos}</span>
        </div>
      ))}
      {minhaPos >= limite && (
        <p className="pt-1 text-center text-xs text-muted">
          Você está em {minhaPos + 1}º com {lista[minhaPos]!.pontos} pts
        </p>
      )}
    </Card>
  );
}

function Cabecalho({ d, restante }: { d: DinamicaPayload; restante: number }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="font-semibold">
        Pergunta {d.pergunta_atual}/{d.total_questoes}
        {d.modo === "times" && <span className="ml-2 text-xs text-muted">{d.tamanho_time} vs {d.tamanho_time}</span>}
      </span>
      {d.status === "pergunta" ? (
        <span className={`rounded-full px-3 py-1 font-black tabular-nums ${restante <= 5 ? "bg-rose-500 text-white" : "bg-accent/20 text-accent"}`}>
          {restante}s
        </span>
      ) : (
        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">Resultado</span>
      )}
    </div>
  );
}

// ── Telas ─────────────────────────────────────────────────────────────────

function CriarForm({ onCriar, loading }: { onCriar: (t: string[], n: DueloNivelFiltro, total: number, titulo: string, tempo: number | null, tamTime: number) => void; loading: boolean }) {
  const [titulo, setTitulo] = useState("");
  const [trilhas, setTrilhas] = useState<string[]>([]);
  const [nivel, setNivel] = useState<DueloNivelFiltro>("aleatorio");
  const [total, setTotal] = useState(10);
  const [tempo, setTempo] = useState<number | null>(null);
  const [tamTime, setTamTime] = useState(1);
  const toggle = (s: string) => setTrilhas((t) => (t.includes(s) ? t.filter((x) => x !== s) : [...t, s]));

  return (
    <Card className="space-y-4">
      <h2 className="font-bold">Criar dinâmica para a turma</h2>
      <input
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        maxLength={60}
        placeholder="Nome (opcional) — ex.: Revisão de Word"
        className="w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
      />
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Matérias (escolha uma ou várias)</p>
        <div className="flex flex-wrap gap-1.5">
          {TRILHAS.map((t) => (
            <button
              key={t.slug}
              type="button"
              onClick={() => toggle(t.slug)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                trilhas.includes(t.slug) ? "border-accent bg-accent text-slate-950" : "border-surface-border bg-surface-elevated"
              }`}
            >
              {t.icone} {t.nome}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Nível</p>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {DUELO_NIVEIS.map((n) => (
            <button
              key={n.key}
              type="button"
              onClick={() => setNivel(n.key)}
              className={`rounded-xl border px-2 py-2 text-xs font-semibold ${
                nivel === n.key ? "border-accent bg-accent text-slate-950" : "border-surface-border bg-surface-elevated"
              }`}
            >
              {n.label}
            </button>
          ))}
        </div>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase text-muted">Número de questões: {total}</span>
        <input type="range" min={1} max={40} value={total} onChange={(e) => setTotal(Number(e.target.value))} className="w-full" />
      </label>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Formato da rodada</p>
        <div className="mb-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {[
            [1, "Todos contra todos"],
            [2, "2 vs 2"],
            [3, "3 vs 3"],
            [6, "6 vs 6"],
          ].map(([n, label]) => (
            <button
              key={n}
              type="button"
              onClick={() => setTamTime(n as number)}
              className={`rounded-xl border px-2 py-2 text-xs font-semibold ${
                tamTime === n ? "border-accent bg-accent text-slate-950" : "border-surface-border bg-surface-elevated"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {tamTime > 1 && (
          <p className="-mt-2 mb-3 text-[11px] text-muted">
            Os times de {tamTime} são sorteados quando você começar. Pontos do time = soma dos integrantes.
          </p>
        )}
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Tempo para pensar (por pergunta)</p>
        <div className="flex flex-wrap gap-1.5">
          {[null, 10, 20, 30, 45, 60, 90, 120].map((t) => (
            <button
              key={t ?? "auto"}
              type="button"
              onClick={() => setTempo(t)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                tempo === t ? "border-accent bg-accent text-slate-950" : "border-surface-border bg-surface-elevated"
              }`}
            >
              {t === null ? "Automático" : t < 60 ? `${t}s` : t === 90 ? "1 min 30s" : `${t / 60} min`}
            </button>
          ))}
        </div>
      </div>
      <Button fullWidth variant="duolingo" size="lg" disabled={loading || trilhas.length === 0} onClick={() => onCriar(trilhas, nivel, total, titulo, tempo, tamTime)}>
        {trilhas.length === 0 ? "Escolha ao menos uma matéria" : "Criar e gerar código"}
      </Button>
    </Card>
  );
}

function ProfessorView({ h, restante }: { h: ReturnType<typeof useDinamica>; restante: number }) {
  const d = h.d!;
  const revelouRef = useRef(0);

  // Tempo acabou → mostra o resultado sozinho (o professor pode antecipar).
  useEffect(() => {
    if (d.status === "pergunta" && restante === 0 && revelouRef.current !== d.pergunta_atual) {
      revelouRef.current = d.pergunta_atual;
      const t = setTimeout(() => void h.avancar(), 1500);
      return () => clearTimeout(t);
    }
  }, [d.status, d.pergunta_atual, restante, h]);

  const acao =
    d.status === "lobby"
      ? "Começar 1ª pergunta"
      : d.status === "pergunta"
        ? "Encerrar e mostrar resultado"
        : d.pergunta_atual >= d.total_questoes
          ? "Ver resultado final"
          : "Próxima pergunta";

  return (
    <div className="space-y-4">
      {d.status === "lobby" ? (
        <>
          <Card className="text-center">
            <p className="text-xs font-bold uppercase text-muted">{d.titulo ?? "Dinâmica"} · código para os alunos</p>
            <p className="mt-1 font-mono text-4xl font-black tracking-[0.3em] text-accent">{d.codigo}</p>
          </Card>
          <ListaParticipantes d={d} />
        </>
      ) : (
        <p className="flex items-center justify-center gap-1 text-xs text-muted">
          <Users size={14} /> {d.participantes.length} na sala
          {d.status === "pergunta" && ` · ${d.respondidas} responderam`}
        </p>
      )}

      {d.questao && d.status !== "finalizada" && (
        <>
          <Cabecalho d={d} restante={restante} />
        {d.meu_time != null && <SeloTime idx={d.meu_time} />}
          <Enunciado q={d.questao} />
          <VotosPorAlternativa d={d} />
          {d.respostas_alunos && d.respostas_alunos.length > 0 && (
            <Card className="space-y-1">
              <h3 className="text-sm font-bold">Respostas dos alunos</h3>
              {d.respostas_alunos.map((r) => (
                <div key={r.profile_id} className="flex items-center gap-2 text-sm">
                  {r.correta ? <CheckCircle2 size={15} className="text-emerald-400" /> : <XCircle size={15} className="text-rose-400" />}
                  <span className="min-w-0 flex-1 truncate">{r.nome}</span>
                  <span className="text-xs text-muted">{r.respondeu ? `${(r.tempo_ms / 1000).toFixed(1)}s` : "tempo esgotado"}</span>
                  <span className="w-10 text-right font-bold tabular-nums">+{r.pontos}</span>
                </div>
              ))}
            </Card>
          )}
          {d.status === "resultado" && d.questao.explicacao && (
            <Card className="text-sm text-muted">{d.questao.explicacao}</Card>
          )}
        </>
      )}

      {d.status === "finalizada" && <Podio d={d} />}
      {d.status !== "lobby" && <RankingTimes d={d} />}
      {d.status !== "lobby" && <Ranking d={d} limite={d.status === "finalizada" ? 50 : 10} />}

      {d.status === "finalizada" || d.status === "cancelada" ? (
        <Button fullWidth variant="duolingo" size="lg" onClick={h.sair}>
          Nova dinâmica
        </Button>
      ) : (
        <div className="space-y-2">
          <Button fullWidth variant="duolingo" size="lg" disabled={h.loading} onClick={() => void h.avancar()}>
            {acao}
          </Button>
          <Button fullWidth variant="ghost" size="sm" disabled={h.loading} onClick={() => void h.encerrar()}>
            Encerrar dinâmica
          </Button>
        </div>
      )}
    </div>
  );
}

function ApelidoForm({ h, meuId }: { h: ReturnType<typeof useDinamica>; meuId?: string }) {
  const atual = h.d?.participantes.find((p) => p.profile_id === meuId)?.nome ?? "";
  const [nome, setNome] = useState(atual);
  return (
    <Card className="space-y-2">
      <p className="text-sm font-bold">Seu nome na dinâmica</p>
      <div className="flex gap-2">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          maxLength={24}
          placeholder="Apelido"
          className="min-w-0 flex-1 rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
        />
        <Button variant="duolingo" disabled={h.loading || !nome.trim() || nome.trim() === atual} onClick={() => void h.apelido(nome)}>
          Salvar
        </Button>
      </div>
    </Card>
  );
}

function AlunoView({ h, restante, meuId }: { h: ReturnType<typeof useDinamica>; restante: number; meuId?: string }) {
  const d = h.d!;
  const q = d.questao;
  const [enviando, setEnviando] = useState(false);
  const timeoutRef = useRef(0);

  const enviar = useCallback(
    async (answer: ArenaAnswerInput, timeout = false) => {
      if (!q || enviando || d.minha_resposta || d.status !== "pergunta") return;
      setEnviando(true);
      if (timeout) {
        await h.responder(null, { timeout: true });
      } else {
        const p = buildArenaRpcParams(q as unknown as QuestaoCompetitiva, answer, 0);
        await h.responder(p.p_alternativa_id, p.p_resposta_json);
      }
      setEnviando(false);
    },
    [q, enviando, d.minha_resposta, d.status, h]
  );

  useEffect(() => {
    if (d.status === "pergunta" && restante === 0 && !d.minha_resposta && timeoutRef.current !== d.pergunta_atual) {
      timeoutRef.current = d.pergunta_atual;
      void enviar({}, true);
    }
  }, [d.status, d.pergunta_atual, d.minha_resposta, restante, enviar]);

  if (d.status === "lobby") {
    return (
      <div className="space-y-4">
        <Card className="space-y-1 py-6 text-center">
          <p className="text-lg font-bold">Você entrou! 🎉</p>
          <p className="text-sm text-muted">Aguardando o professor começar…</p>
        </Card>
        <ApelidoForm h={h} meuId={meuId} />
        <ListaParticipantes d={d} meuId={meuId} />
      </div>
    );
  }

  if (d.status === "finalizada" || d.status === "cancelada") {
    const pos = d.participantes.findIndex((p) => p.profile_id === meuId);
    return (
      <div className="space-y-4">
        <Card className="py-6 text-center">
          <p className="text-sm text-muted">{d.status === "cancelada" ? "Dinâmica cancelada" : "Fim da dinâmica!"}</p>
          {pos >= 0 && (
            <p className="mt-1 text-3xl font-black">
              {pos + 1}º lugar · {d.participantes[pos]!.pontos} pts
            </p>
          )}
        </Card>
        {d.status === "finalizada" && d.modo === "times" && d.times[0] && (
          <div className="rounded-2xl py-4 text-center" style={{ backgroundColor: corTime(d.times[0].idx) + "33" }}>
            <p className="text-xs font-bold uppercase text-muted">Time campeão</p>
            <p className="text-2xl font-black" style={{ color: corTime(d.times[0].idx) }}>
              🏆 Time {d.times[0].idx} · {d.times[0].pontos} pts
            </p>
            <p className="text-xs text-muted">{d.times[0].membros.join(" · ")}</p>
          </div>
        )}
        {d.status === "finalizada" && <Podio d={d} />}
        <RankingTimes d={d} />
        <Ranking d={d} meuId={meuId} limite={50} />
        <Button fullWidth variant="duolingo" onClick={h.sair}>
          Sair
        </Button>
      </div>
    );
  }

  if (!q) return null;

  if (d.status === "resultado") {
    const r = d.minha_resposta;
    return (
      <div className="space-y-4">
        <Cabecalho d={d} restante={restante} />
        {d.meu_time != null && <SeloTime idx={d.meu_time} />}
        <Card className={`py-4 text-center ${r?.correta ? "bg-emerald-500/15" : "bg-rose-500/15"}`}>
          <p className="text-xl font-black">{r?.correta ? "Você acertou! ✔" : r ? (r.alternativa_id ? "Não foi dessa vez ✖" : "Tempo esgotado") : "Você não respondeu"}</p>
          {r && <p className="text-sm font-bold text-accent">+{r.pontos} pts</p>}
        </Card>
        <Enunciado q={q} />
        <VotosPorAlternativa d={d} />
        {q.explicacao && <Card className="text-sm text-muted">{q.explicacao}</Card>}
        <RankingTimes d={d} />
        <Ranking d={d} meuId={meuId} />
        <p className="text-center text-xs text-muted">Aguardando o professor avançar…</p>
      </div>
    );
  }

  // Pergunta aberta
  if (d.minha_resposta) {
    return (
      <div className="space-y-4">
        <Cabecalho d={d} restante={restante} />
        {d.meu_time != null && <SeloTime idx={d.meu_time} />}
        <Card className="space-y-1 py-8 text-center">
          <p className="text-lg font-bold">Resposta enviada!</p>
          <p className="text-sm text-muted">
            Aguardando a turma… {d.respondidas}/{d.participantes.length} responderam
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Cabecalho d={d} restante={restante} />
      <QuizQuestionRenderer
        questao={
          {
            ...q,
            quiz_id: "",
            alternativas: q.alternativas.map((a) => ({ ...a, questao_id: q.id, correta: false })),
          } as unknown as Questao
        }
        selectedId={null}
        disabled={enviando}
        onSelectAlternativa={(id) => void enviar({ alternativaId: id })}
        onStructuredAnswer={(p: QuizAnswerPayload) => {
          if (p.kind === "lacuna") void enviar({ alternativaId: p.alternativaId, texto: p.texto });
          else if (p.kind === "ordenacao") void enviar({ ordemIds: p.ordemIds });
          else if (p.kind === "selecao") void enviar({ alternativaIds: p.alternativaIds });
        }}
      />
    </div>
  );
}

export function DinamicaGame() {
  const h = useDinamica();
  const { profile } = useProfile();
  const params = useSearchParams();
  const [codigo, setCodigo] = useState(params.get("codigo") ?? "");
  const [opcao, setOpcao] = useState<"entrar" | "criar" | null>(null);
  const router = useRouter();
  const supabase = useRef(createClient()).current;

  /** Entra; se o código for de campeonato, leva para lá em vez de "não encontrado". */
  const entrarCodigo = async () => {
    const cod = normalizarCodigo(codigo);
    if (cod.length < 6) return;
    const ok = await h.entrar(cod);
    if (ok) return;
    const { data } = await supabase.rpc("obter_campeonato", { p_codigo: cod });
    if (data) router.push(`/pratica/campeonato?codigo=${cod}`);
  };
  const restante = useRestante(h.d, h.offsetRef.current);
  const professor = profile?.role === "teacher" || profile?.role === "admin";

  const autoRef = useRef(false);
  const { entrar } = h;
  useEffect(() => {
    const c = params.get("codigo");
    if (c && !autoRef.current) {
      autoRef.current = true;
      void entrar(c);
    }
  }, [params, entrar]);

  return (
    <div className="space-y-5">
      <ArenaBackLink href="/pratica/duelo" label="Voltar ao Duelo" />
      <div>
        <h1 className="text-xl font-bold">Dinâmica da turma</h1>
        <p className="mt-1 text-sm text-muted">
          Quiz ao vivo: todos respondem a mesma pergunta, veem o resultado juntos e o professor avança.
        </p>
      </div>
      {h.erro && <p className="text-sm text-red-400">{h.erro}</p>}

      {h.d ? (
        h.d.sou_professor ? (
          <ProfessorView h={h} restante={restante} />
        ) : (
          <AlunoView h={h} restante={restante} meuId={profile?.id} />
        )
      ) : (
        <>
          {opcao === null && (
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setOpcao("entrar")}
                className="rounded-2xl border-2 border-accent/50 bg-accent/10 p-5 text-left hover:bg-accent/15"
              >
                <span className="text-3xl">🔑</span>
                <span className="mt-2 block text-lg font-black">Entrar</span>
                <span className="block text-xs text-muted">Tenho o código que o professor passou.</span>
              </button>
              <button
                type="button"
                onClick={() => setOpcao("criar")}
                className="rounded-2xl border-2 border-amber-400/50 bg-amber-400/10 p-5 text-left hover:bg-amber-400/15"
              >
                <span className="text-3xl">🎓</span>
                <span className="mt-2 block text-lg font-black">Criar</span>
                <span className="block text-xs text-muted">Montar uma dinâmica ao vivo para a turma.</span>
              </button>
            </div>
          )}
          {opcao !== null && (
            <button type="button" onClick={() => setOpcao(null)} className="text-xs font-semibold text-accent">
              ← Trocar opção
            </button>
          )}
          {opcao === "entrar" && (
            <Card className="space-y-3">
              <h2 className="font-bold">Entrar com código</h2>
              <div className="flex gap-2">
                <CodigoInput value={codigo} onChange={setCodigo} onEnter={() => void entrarCodigo()} placeholder="Ex.: K7P2QX" />
                <Button variant="duolingo" disabled={h.loading || normalizarCodigo(codigo).length < 6} onClick={() => void entrarCodigo()}>
                  Entrar
                </Button>
              </div>
            </Card>
          )}
          {opcao === "criar" &&
            (professor ? (
              <CriarForm loading={h.loading} onCriar={(t, n, total, titulo, tempo, tamTime) => void h.criar(t, n, total, titulo, tempo, tamTime)} />
            ) : (
              <Card className="space-y-2 text-sm">
                <p className="font-bold">A dinâmica ao vivo é criada pelo professor.</p>
                <p className="text-muted">Quer disputar com a galera? Crie um campeonato — qualquer aluno pode organizar.</p>
              </Card>
            ))}
          <Link href="/pratica/campeonato" className="block rounded-2xl border border-violet-400/40 bg-violet-400/10 p-4 text-sm hover:bg-violet-400/15">
            🏆 <b>Campeonato da turma</b> — monte uma chave com grupos e mata-mata (solo, dupla, trio…).
          </Link>
        </>
      )}
    </div>
  );
}

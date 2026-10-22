"use client";

import type { ReactNode } from "react";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2, Crown, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useProfile } from "@/hooks/useProfile";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AvatarImage } from "@/components/profile/AvatarImage";
import Link from "next/link";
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
  AVISO_CONCURSO_SEM_BASICO,
  concursoSemBasico,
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
  espectador?: boolean;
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
  sou_espectador?: boolean;
  /** Calculado no cliente: quantos entraram só para assistir. */
  espectadores?: number;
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
    // Quem só assiste não entra em ranking, times nem na contagem de respostas
    const jogadores = p.participantes.filter((x) => !x.espectador);
    setD({ ...p, participantes: jogadores, espectadores: p.participantes.length - jogadores.length });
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
    espectar: (espectador: boolean) => d && run("espectar_dinamica", { p_id: d.id, p_espectador: espectador }, "Não foi possível mudar."),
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

const TIPOS_ESCOLHA = ["multipla_escolha", "verdadeiro_falso", "complete_lacuna"];

/** Questão de escolher alternativa: dá para mostrar votos por alternativa. */
function ehEscolha(q: NonNullable<DinamicaPayload["questao"]>) {
  return TIPOS_ESCOLHA.includes(q.tipo as string) && q.alternativas.length > 0;
}

/** Alternativas sem números: a tela do professor fica visível, então nada de pista durante a pergunta. */
function AlternativasSemVotos({ q }: { q: NonNullable<DinamicaPayload["questao"]> }) {
  if (!ehEscolha(q)) return null;
  return (
    <div className="space-y-2">
      {q.alternativas.map((a, i) => (
        <div key={a.id} className="flex items-center gap-2 rounded-xl border border-surface-border bg-surface-elevated/60 px-3 py-2 text-sm">
          <span className="font-black text-muted">{LETRAS[i]}</span>
          <span className="min-w-0 flex-1">{a.texto}</span>
        </div>
      ))}
    </div>
  );
}

/** Só aparece no resultado: votos por alternativa (escolha) ou acertos/erros (demais tipos). Nunca nomes. */
function VotosPorAlternativa({ d }: { d: DinamicaPayload }) {
  const q = d.questao;
  if (!q || !d.stats || d.status === "pergunta") return null;
  if (!ehEscolha(q)) {
    return (
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-emerald-500/15 py-2">
          <p className="text-2xl font-black text-emerald-400">{d.stats.acertos}</p>acertaram
        </div>
        <div className="rounded-lg bg-rose-500/15 py-2">
          <p className="text-2xl font-black text-rose-400">{d.stats.erros}</p>erraram
        </div>
        <div className="rounded-lg bg-surface-elevated py-2">
          <p className="text-2xl font-black">{d.stats.sem_resposta}</p>sem resposta
        </div>
      </div>
    );
  }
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
            className={`relative overflow-hidden rounded-xl border px-3 py-2 ${certa ? "border-emerald-400/60" : "border-surface-border"}`}
          >
            <motion.div
              className={`absolute inset-y-0 left-0 ${certa ? "bg-emerald-500/25" : "bg-accent/15"}`}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
            <div className="relative flex items-center gap-2 text-sm">
              <span className="font-black text-muted">{LETRAS[i]}</span>
              <span className="min-w-0 flex-1">{a.texto}</span>
              {certa && <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />}
              <span className="shrink-0 text-base font-black tabular-nums">{n}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Texto da resposta certa (só existe depois que o resultado é revelado). */
function textoCorreta(q: NonNullable<DinamicaPayload["questao"]>): string | null {
  if ((q.tipo as string) === "ordenacao_blocos") {
    return [...q.alternativas].sort((x, y) => x.ordem - y.ordem).map((a) => a.texto).join(" → ");
  }
  const certas = q.alternativas.filter((a) => a.correta === true);
  return certas.length ? certas.map((a) => a.texto).join(" · ") : null;
}

/** Animação do resultado do jogador: acertou/errou e qual era a resposta certa. */
function ResultadoAnimado({ ok, semResposta, pontos, q }: { ok: boolean; semResposta: boolean; pontos?: number; q: NonNullable<DinamicaPayload["questao"]> }) {
  const certa = textoCorreta(q);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7 }}
      animate={ok ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, x: [0, -10, 10, -8, 8, 0] }}
      transition={{ type: "spring", stiffness: 260, damping: 14 }}
      className={`space-y-2 rounded-2xl border-2 px-4 py-6 text-center ${
        ok ? "border-emerald-400/60 bg-emerald-500/15 shadow-[0_0_30px_rgba(52,211,153,0.35)]" : "border-rose-400/60 bg-rose-500/15"
      }`}
    >
      <motion.p
        className="text-6xl"
        initial={{ scale: 0, rotate: -40 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 10, delay: 0.15 }}
      >
        {ok ? "🎉" : semResposta ? "⏰" : "😅"}
      </motion.p>
      <p className="text-2xl font-black">{ok ? "Você acertou!" : semResposta ? "Tempo esgotado" : "Não foi dessa vez"}</p>
      {pontos !== undefined && ok && <p className="text-sm font-bold text-emerald-300">+{pontos} pts</p>}
      {certa && (
        <div className="mx-auto max-w-sm rounded-xl bg-black/25 px-3 py-2 text-sm">
          <p className="text-[10px] font-black uppercase tracking-wider text-muted">Resposta correta</p>
          <p className="font-bold text-emerald-300">{certa}</p>
        </div>
      )}
    </motion.div>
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
        {!!d.espectadores && <span className="font-normal text-muted">· 👀 {d.espectadores} assistindo</span>}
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
  const [avisoBasico, setAvisoBasico] = useState(false);
  const semBasico = concursoSemBasico(trilhas);
  const toggle = (s: string) => {
    setTrilhas((t) => (t.includes(s) ? t.filter((x) => x !== s) : [...t, s]));
    if (s === TRILHA_DUELO_AVANCADA.slug && nivel === "basico") setNivel("aleatorio");
    setAvisoBasico(false);
  };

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
              onClick={() => {
                if (n.key === "basico" && semBasico) return setAvisoBasico(true);
                setAvisoBasico(false);
                setNivel(n.key);
              }}
              className={`rounded-xl border px-2 py-2 text-xs font-semibold ${
                nivel === n.key ? "border-accent bg-accent text-slate-950" : "border-surface-border bg-surface-elevated"
              } ${n.key === "basico" && semBasico ? "opacity-40" : ""}`}
            >
              {n.label}
            </button>
          ))}
        </div>
        {avisoBasico && semBasico && <p className="mt-1.5 text-[11px] text-amber-300">{AVISO_CONCURSO_SEM_BASICO}</p>}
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

/** No computador: conteúdo principal à esquerda e placar/participantes à direita. No celular, um embaixo do outro. */
function DuasColunas({ principal, lateral }: { principal: ReactNode; lateral: ReactNode }) {
  return (
    <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
      <div className="min-w-0 space-y-4">{principal}</div>
      <div className="min-w-0 space-y-4 lg:sticky lg:top-4">{lateral}</div>
    </div>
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
    <DuasColunas
      lateral={
        d.status === "lobby" ? (
          <ListaParticipantes d={d} />
        ) : (
          <>
            <RankingTimes d={d} />
            <Ranking d={d} limite={d.status === "finalizada" ? 50 : 10} />
          </>
        )
      }
      principal={
    <>
      {d.status === "lobby" ? (
        <Card className="text-center lg:py-8">
          <p className="text-xs font-bold uppercase text-muted">{d.titulo ?? "Dinâmica"} · código para os alunos</p>
          <p className="mt-1 font-mono text-4xl font-black tracking-[0.3em] text-accent lg:text-7xl">{d.codigo}</p>
        </Card>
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
          {d.status === "pergunta" ? <AlternativasSemVotos q={d.questao} /> : <VotosPorAlternativa d={d} />}
          {d.status === "resultado" && d.questao.explicacao && (
            <Card className="text-sm text-muted">{d.questao.explicacao}</Card>
          )}
        </>
      )}

      {d.status === "finalizada" && <Podio d={d} />}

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
    </>
      }
    />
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
    if (!d.sou_espectador && d.status === "pergunta" && restante === 0 && !d.minha_resposta && timeoutRef.current !== d.pergunta_atual) {
      timeoutRef.current = d.pergunta_atual;
      void enviar({}, true);
    }
  }, [d.status, d.pergunta_atual, d.minha_resposta, d.sou_espectador, restante, enviar]);

  if (d.status === "lobby") {
    return (
      <DuasColunas
        lateral={<ListaParticipantes d={d} meuId={meuId} />}
        principal={
      <>
        <Card className="space-y-1 py-6 text-center">
          <p className="text-lg font-bold">Você entrou! 🎉</p>
          <p className="text-sm text-muted">Aguardando quem criou a dinâmica começar…</p>
        </Card>
        <ApelidoForm h={h} meuId={meuId} />
        <Card className="space-y-2">
          <p className="text-sm font-bold">Como você vai participar?</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              [false, "🎮 Jogar", "Responde e entra no ranking"],
              [true, "👀 Só assistir", "Acompanha sem responder"],
            ].map(([esp, label, desc]) => (
              <button
                key={String(esp)}
                type="button"
                disabled={h.loading}
                onClick={() => void h.espectar(esp as boolean)}
                className={`rounded-xl border px-3 py-2.5 text-left ${
                  !!d.sou_espectador === esp ? "border-accent bg-accent/15 text-accent" : "border-surface-border bg-surface-elevated text-muted"
                }`}
              >
                <span className="block text-sm font-bold">{label}</span>
                <span className="block text-[11px] font-normal opacity-80">{desc}</span>
              </button>
            ))}
          </div>
        </Card>
      </>
        }
      />
    );
  }

  if (d.status === "finalizada" || d.status === "cancelada") {
    const pos = d.participantes.findIndex((p) => p.profile_id === meuId);
    return (
      <DuasColunas
        lateral={
          <>
            <RankingTimes d={d} />
            <Ranking d={d} meuId={meuId} limite={50} />
          </>
        }
        principal={
      <>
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
        <Button fullWidth variant="duolingo" onClick={h.sair}>
          Sair
        </Button>
      </>
        }
      />
    );
  }

  if (!q) return null;

  if (d.status === "resultado") {
    const r = d.minha_resposta;
    return (
      <DuasColunas
        lateral={
          <>
            <RankingTimes d={d} />
            <Ranking d={d} meuId={meuId} />
          </>
        }
        principal={
      <>
        <Cabecalho d={d} restante={restante} />
        {d.meu_time != null && <SeloTime idx={d.meu_time} />}
        {d.sou_espectador ? (
          <Card className="py-3 text-center text-sm font-bold text-muted">👀 Você está assistindo</Card>
        ) : (
          <ResultadoAnimado ok={!!r?.correta} semResposta={!r || (!r.alternativa_id && !r.correta)} pontos={r?.pontos} q={q} />
        )}
        <Enunciado q={q} />
        <VotosPorAlternativa d={d} />
        {q.explicacao && <Card className="text-sm text-muted">{q.explicacao}</Card>}
        <p className="text-center text-xs text-muted">Aguardando o professor avançar…</p>
      </>
        }
      />
    );
  }

  // Pergunta aberta
  if (d.sou_espectador) {
    return (
      <div className="space-y-4">
        <Cabecalho d={d} restante={restante} />
        <Enunciado q={q} />
        <Card className="space-y-1 py-4 text-center">
          <p className="text-sm font-bold">👀 Você está assistindo</p>
          <p className="text-xs text-muted">
            {d.respondidas}/{d.participantes.length} responderam
          </p>
        </Card>
      </div>
    );
  }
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
    <div className="mx-auto max-w-3xl space-y-4">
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
        largo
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
  /** null = tela inicial com só Dinâmica e Campeonato */
  const [modo, setModo] = useState<"dinamica" | null>(params.get("codigo") ? "dinamica" : null);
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
    <div className={h.d ? "space-y-5" : "space-y-5 lg:mx-auto lg:max-w-xl"}>
      <ArenaBackLink href="/pratica/duelo" label="Voltar ao Duelo" />
      <h1 className="text-xl font-bold">{modo === null && !h.d ? "Dinâmica da turma" : "Dinâmica"}</h1>
      {h.erro && <p className="text-sm text-red-400">{h.erro}</p>}

      {h.d ? (
        h.d.sou_professor ? (
          <ProfessorView h={h} restante={restante} />
        ) : (
          <AlunoView h={h} restante={restante} meuId={profile?.id} />
        )
      ) : modo === null ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setModo("dinamica")}
            className="rounded-2xl border-2 border-amber-400/50 bg-amber-400/10 p-6 text-left hover:bg-amber-400/15"
          >
            <span className="text-4xl">🎓</span>
            <span className="mt-2 block text-xl font-black">Dinâmica</span>
            <span className="block text-xs text-muted">Quiz ao vivo para a turma.</span>
          </button>
          <Link
            href="/pratica/campeonato"
            className="rounded-2xl border-2 border-violet-400/50 bg-violet-400/10 p-6 text-left hover:bg-violet-400/15"
          >
            <span className="text-4xl">🏆</span>
            <span className="mt-2 block text-xl font-black">Campeonato</span>
            <span className="block text-xs text-muted">Chave com confrontos e final.</span>
          </Link>
        </div>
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
                <span className="block text-xs text-muted">Tenho o código da dinâmica.</span>
              </button>
              <button
                type="button"
                onClick={() => setOpcao("criar")}
                className="rounded-2xl border-2 border-amber-400/50 bg-amber-400/10 p-5 text-left hover:bg-amber-400/15"
              >
                <span className="text-3xl">🎓</span>
                <span className="mt-2 block text-lg font-black">Criar</span>
                <span className="block text-xs text-muted">Montar uma dinâmica ao vivo para a galera.</span>
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => (opcao !== null ? setOpcao(null) : setModo(null))}
            className="text-xs font-semibold text-accent"
          >
            ← {opcao !== null ? "Trocar opção" : "Voltar"}
          </button>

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
          {opcao === "criar" && (
            <CriarForm loading={h.loading} onCriar={(t, n, total, titulo, tempo, tamTime) => void h.criar(t, n, total, titulo, tempo, tamTime)} />
          )}
        </>
      )}
    </div>
  );
}

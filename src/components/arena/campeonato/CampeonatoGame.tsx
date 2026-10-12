"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Trophy, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { CodigoInput, normalizarCodigo } from "@/components/arena/CodigoInput";
import { ArenaTimer } from "@/components/arena/ArenaTimer";
import { FeedbackCard } from "@/components/quiz/FeedbackCard";
import { QuizQuestionRenderer, type QuizAnswerPayload } from "@/components/quiz/QuizQuestionRenderer";
import { buildArenaRpcParams, buildTimeoutRpcParams, type ArenaAnswerInput } from "@/lib/quiz/arena-answer";
import { safeArenaTempoMax } from "@/lib/gamification/arena-scoring";
import { FASE_LABEL, proximoPasso, type Plano } from "@/lib/campeonato/chave";
import type { Questao } from "@/types/database";
import {
  AVISO_CONCURSO_SEM_BASICO,
  concursoSemBasico,
  DUELO_NIVEIS,
  TRILHAS_DUELO_ESSENCIAIS,
  TRILHA_DUELO_AVANCADA,
  type DueloNivelFiltro,
} from "@/types/arena-duelo";
import { AssistirConfronto } from "./AssistirConfronto";
import { VersusIntro, type Luta, type Lutador } from "./VersusIntro";
import { Chave } from "./Chave";
import type { Campeonato, ConfrontoC } from "./tipos";

const TRILHAS = [...TRILHAS_DUELO_ESSENCIAIS, TRILHA_DUELO_AVANCADA];
const EQUIPE_LABEL: Record<number, string> = { 1: "Solo", 2: "Dupla", 3: "Trio", 4: "Quarteto", 6: "Sexteto" };

function rpcErro(err: { message?: string } | null, fallback: string) {
  return err?.message?.replace(/^.*?ERROR:\s*/i, "").trim() || fallback;
}

/** Estado do campeonato; todo mundo (professor, jogador, espectador) atualiza a cada 2,5 s. */
function useCampeonato(codigo: string | null) {
  const supabase = useRef(createClient()).current;
  const [c, setC] = useState<Campeonato | null>(null);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  const recarregar = useCallback(async () => {
    if (!codigo) return;
    const { data, error } = await supabase.rpc("obter_campeonato", { p_codigo: codigo });
    if (error) setErro(rpcErro(error, "Não foi possível carregar."));
    else if (data) setC(data as Campeonato);
  }, [codigo, supabase]);

  useEffect(() => {
    if (!codigo) {
      setC(null);
      return;
    }
    void recarregar();
    const t = setInterval(recarregar, 2500);
    return () => clearInterval(t);
  }, [codigo, recarregar]);

  const run = useCallback(
    async (fn: string, args: Record<string, unknown>, fallback: string) => {
      setLoading(true);
      setErro("");
      const { data, error } = await supabase.rpc(fn, args);
      setLoading(false);
      if (error || !data) {
        setErro(rpcErro(error, fallback));
        return null;
      }
      if ((data as Campeonato).codigo) setC(data as Campeonato);
      return data;
    },
    [supabase]
  );

  /** Avisa o servidor que este jogador já viu quem vai contra quem (libera a rodada quando todos viram). */
  const marcarVisto = useCallback(
    (id: string, rodada: number) => void supabase.rpc("campeonato_vi_rodada", { p_id: id, p_rodada: rodada }).then(() => recarregar()),
    [supabase, recarregar]
  );

  return { c, erro, loading, run, recarregar, marcarVisto };
}

// ── Formulário do professor ───────────────────────────────────────────────

type CampeonatoAbertoResumo = {
  id: string;
  codigo: string;
  titulo: string | null;
  status: string;
  created_at: string;
  inscritos: number;
};

/** Lista / cancela campeonatos ainda em inscrição ou andamento do organizador. */
function MeusCampeonatosAbertos({
  onAbrir,
}: {
  onAbrir: (codigo: string) => void;
}) {
  const supabase = useRef(createClient()).current;
  const [lista, setLista] = useState<CampeonatoAbertoResumo[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    const { data } = await supabase.rpc("listar_meus_campeonatos_abertos");
    setLista(Array.isArray(data) ? (data as CampeonatoAbertoResumo[]) : []);
  }, [supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  if (lista.length === 0) return null;

  return (
    <Card className="space-y-2">
      <p className="text-xs font-bold uppercase text-muted">Seus campeonatos abertos</p>
      <p className="text-[11px] text-muted">
        Máximo 3. Inscrições vazias ou paradas há mais de 6h são encerradas sozinhas.
      </p>
      <ul className="space-y-2">
        {lista.map((x) => (
          <li
            key={x.id}
            className="flex flex-wrap items-center gap-2 rounded-xl border border-surface-border bg-surface-elevated px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm font-black tracking-wider text-accent">{x.codigo}</p>
              <p className="truncate text-xs text-muted">
                {x.titulo || "Sem nome"} · {x.status} · {x.inscritos} inscrito
                {x.inscritos === 1 ? "" : "s"}
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => onAbrir(x.codigo)}>
              Abrir
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={busy === x.id}
              onClick={() => {
                setBusy(x.id);
                void supabase
                  .rpc("campeonato_cancelar", { p_id: x.id })
                  .then(() => carregar())
                  .then(() => setBusy(null), () => setBusy(null));
              }}
            >
              Encerrar
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function CriarCampeonato({
  onCriar,
  loading,
  onAbrirAberto,
}: {
  onCriar: (args: Record<string, unknown>) => void;
  loading: boolean;
  onAbrirAberto: (codigo: string) => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [trilhas, setTrilhas] = useState<string[]>([]);
  const [nivel, setNivel] = useState<DueloNivelFiltro>("aleatorio");
  const [tamanho, setTamanho] = useState(1);
  const [formato, setFormato] = useState<"mata_mata" | "grupos">("grupos");
  const [questoes, setQuestoes] = useState(5);
  const [tempo, setTempo] = useState<number | null>(null);
  const [avisoBasico, setAvisoBasico] = useState(false);
  const semBasico = concursoSemBasico(trilhas);
  const chip = (on: boolean) =>
    `rounded-xl border px-3 py-1.5 text-xs font-semibold ${on ? "border-accent bg-accent text-slate-950" : "border-surface-border bg-surface-elevated"}`;

  return (
    <div className="space-y-3">
    <MeusCampeonatosAbertos onAbrir={onAbrirAberto} />
    <Card className="space-y-4">
      <h2 className="flex items-center gap-2 font-bold">
        <Trophy size={18} className="text-amber-400" /> Montar mini campeonato
      </h2>
      <input
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
        maxLength={60}
        placeholder="Nome — ex.: Copa do Excel"
        className="w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
      />
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Equipes</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(EQUIPE_LABEL).map(([n, label]) => (
            <button key={n} type="button" className={chip(tamanho === Number(n))} onClick={() => setTamanho(Number(n))}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Formato</p>
        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" className={chip(formato === "mata_mata")} onClick={() => setFormato("mata_mata")}>
            Mata-mata
            <span className="block text-[10px] font-normal opacity-80">perdeu, saiu</span>
          </button>
          <button type="button" className={chip(formato === "grupos")} onClick={() => setFormato("grupos")}>
            Grupos + mata-mata
            <span className="block text-[10px] font-normal opacity-80">passam 2 por grupo (6+ equipes)</span>
          </button>
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Matérias (escolha uma ou várias)</p>
        <div className="flex flex-wrap gap-1.5">
          {TRILHAS.map((t) => (
            <button
              key={t.slug}
              type="button"
              className={chip(trilhas.includes(t.slug))}
              onClick={() => {
                setTrilhas((x) => (x.includes(t.slug) ? x.filter((s) => s !== t.slug) : [...x, t.slug]));
                if (t.slug === TRILHA_DUELO_AVANCADA.slug && nivel === "basico") setNivel("aleatorio");
                setAvisoBasico(false);
              }}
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
              className={`${chip(nivel === n.key)} ${n.key === "basico" && semBasico ? "opacity-40" : ""}`}
              onClick={() => {
                if (n.key === "basico" && semBasico) return setAvisoBasico(true);
                setAvisoBasico(false);
                setNivel(n.key);
              }}
            >
              {n.label}
            </button>
          ))}
        </div>
        {avisoBasico && semBasico && <p className="mt-1.5 text-[11px] text-amber-300">{AVISO_CONCURSO_SEM_BASICO}</p>}
      </div>
      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase text-muted">Perguntas por confronto: {questoes}</span>
        <input type="range" min={3} max={15} value={questoes} onChange={(e) => setQuestoes(Number(e.target.value))} className="w-full" />
      </label>
      <div>
        <p className="mb-1.5 text-xs font-bold uppercase text-muted">Tempo por pergunta</p>
        <div className="flex flex-wrap gap-1.5">
          {[null, 10, 15, 20, 30, 45, 60].map((t) => (
            <button key={t ?? "auto"} type="button" className={chip(tempo === t)} onClick={() => setTempo(t)}>
              {t === null ? "Automático" : `${t}s`}
            </button>
          ))}
        </div>
      </div>
      <Button
        fullWidth
        variant="duolingo"
        size="lg"
        disabled={loading || trilhas.length === 0}
        onClick={() =>
          onCriar({
            p_titulo: titulo,
            p_trilhas: trilhas,
            p_dificuldade: nivel,
            p_tamanho: tamanho,
            p_formato: formato,
            p_questoes: questoes,
            p_tempo_seg: tempo,
          })
        }
      >
        {trilhas.length === 0 ? "Escolha ao menos uma matéria" : "Criar e gerar código"}
      </Button>
    </Card>
    </div>
  );
}

// ── Jogo do confronto (aluno) ─────────────────────────────────────────────

function JogarConfronto({
  conf,
  onResponder,
}: {
  conf: NonNullable<Campeonato["meu_confronto"]>;
  onResponder: (ordem: number, p: ReturnType<typeof buildArenaRpcParams>) => Promise<{ correta: boolean; pontos: number; explicacao: string | null } | null>;
}) {
  const [idx, setIdx] = useState(conf.respondidas);
  const [feedback, setFeedback] = useState<{ ok: boolean; texto: string | null } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const inicio = useRef(Date.now());
  const q = conf.questoes[idx];

  useEffect(() => {
    inicio.current = Date.now();
  }, [idx]);

  // Resposta que falhou (rede, clique duplo, outra aba): o servidor manda onde parou
  useEffect(() => {
    if (!feedback && conf.respondidas > idx) setIdx(conf.respondidas);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só quando o servidor avança
  }, [conf.respondidas]);

  async function enviar(answer: ArenaAnswerInput, timeout = false) {
    if (!q || enviando || feedback) return;
    setEnviando(true);
    const tempo = Date.now() - inicio.current;
    const p = timeout ? buildTimeoutRpcParams(q, tempo) : buildArenaRpcParams(q, answer, tempo);
    const r = await onResponder(q.ordem, p);
    setEnviando(false);
    if (!r) return;
    setFeedback({ ok: !timeout && r.correta, texto: timeout ? "Tempo esgotado." : r.explicacao });
    setTimeout(() => {
      setFeedback(null);
      setIdx((i) => i + 1);
    }, 1400);
  }

  if (!q) return null;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">
          Pergunta {idx + 1}/{conf.questoes.length}
        </span>
      </div>
      <ArenaTimer
        maxSeg={safeArenaTempoMax(q.tempo_max_seg)}
        running={!feedback && !enviando}
        onExpire={() => void enviar({}, true)}
        resetKey={idx}
      />
      <QuizQuestionRenderer
        questao={{ ...q, quiz_id: "", alternativas: q.alternativas.map((a) => ({ ...a, questao_id: q.id, correta: false })) } as unknown as Questao}
        selectedId={null}
        disabled={enviando || !!feedback}
        showResult={!!feedback}
        resultCorrect={feedback ? feedback.ok : undefined}
        onSelectAlternativa={(id) => void enviar({ alternativaId: id })}
        onStructuredAnswer={(p: QuizAnswerPayload) => {
          if (p.kind === "lacuna") void enviar({ alternativaId: p.alternativaId, texto: p.texto });
          else if (p.kind === "ordenacao") void enviar({ ordemIds: p.ordemIds });
          else if (p.kind === "selecao") void enviar({ alternativaIds: p.alternativaIds });
        }}
      />
      {feedback && <FeedbackCard isCorrect={feedback.ok} explicacao={feedback.texto} />}
    </div>
  );
}

// ── Mensagens de situação ─────────────────────────────────────────────────

function Situacao({ c }: { c: Campeonato }) {
  const nome = (id: string | null) => c.entradas.find((e) => e.id === id)?.nome ?? "—";
  const pendentes = c.confrontos.filter((x) => x.rodada === c.rodada && x.status === "jogando").length;
  const meu = [...c.confrontos].reverse().find((x) => c.minha_entrada && (x.a === c.minha_entrada || x.b === c.minha_entrada));

  let principal: string | null = null;
  if (c.papel === "jogador" && meu) {
    if (meu.status === "jogando") principal = "⏳ Aguardando o adversário terminar…";
    else if (!meu.b) principal = "✨ Folga: sua equipe passou direto!";
    else if (!meu.vencedor) principal = "🤝 Empate! +1 ponto";
    else if (meu.vencedor === c.minha_entrada) principal = meu.fase === "grupos" ? "✅ Vitória! +3 pontos" : "✅ Vitória! Você avançou!";
    else principal = meu.fase === "grupos" ? "❌ Derrota — ainda dá para classificar" : `❌ Eliminado — ${nome(meu.vencedor)} passou`;
  }
  const fechada = faseFechada(c);

  return (
    <div className="space-y-2">
      {principal && <Card className="text-center text-sm font-bold">{principal}</Card>}
      {fechada ? (
        <Card className="border-amber-400/40 bg-amber-400/10 text-center text-sm font-bold text-amber-200">
          🏁 {fechada.titulo}
        </Card>
      ) : (
        c.status === "andamento" &&
        pendentes > 0 && (
          <p className="animate-pulse text-center text-xs font-semibold text-amber-300">
            ⏳ {pendentes} confronto{pendentes > 1 ? "s" : ""} em andamento
          </p>
        )
      )}
    </div>
  );
}

/** Nome da próxima rodada a abrir ("Quartas de final", "rodada 2 da fase de grupos"…). */
function nomeProximaFase(c: Campeonato) {
  const passo = proximoPasso(c.formato, c.entradas.map((e) => e.id), c.confrontos);
  if (passo.tipo !== "rodada") return "";
  if (passo.fase !== "grupos") return FASE_LABEL[passo.fase];
  const feitas = new Set(c.confrontos.filter((x) => x.fase === "grupos").map((x) => x.rodada)).size;
  return `rodada ${feitas + 1} da fase de grupos`;
}

/** Rodada atual terminou e a próxima espera o professor. */
function faseFechada(c: Campeonato) {
  if (c.status !== "andamento" || c.rodada === 0) return null;
  const daRodada = c.confrontos.filter((x) => x.rodada === c.rodada);
  if (daRodada.some((x) => x.status === "jogando")) return null;
  const passo = proximoPasso(c.formato, c.entradas.map((e) => e.id), c.confrontos);
  if (passo.tipo !== "rodada") return null;
  const fase = daRodada[0]?.fase ?? "grupos";
  const titulo =
    fase === "grupos"
      ? `Rodada ${new Set(c.confrontos.filter((x) => x.fase === "grupos").map((x) => x.rodada)).size} da fase de grupos finalizada!`
      : `${FASE_LABEL[fase]} finalizada!`;
  const passaram = daRodada.filter((x) => x.vencedor && x.fase !== "grupos").map((x) => x.vencedor!);
  // Quem segue no mata-mata (null enquanto a fase de grupos continua)
  const classificados = passo.fase !== "grupos" ? passo.confrontos.flatMap((p) => (p.b ? [p.a, p.b] : [p.a])) : null;
  const jogaramAgora = new Set(daRodada.flatMap((x) => [x.a, x.b]).filter(Boolean));
  return { titulo, fase, proxima: nomeProximaFase(c), proximaFase: passo.fase, passaram, classificados, jogaramAgora };
}

const PARA_FASE: Record<string, string> = {
  "16avos": "os 16 avos de final",
  oitavas: "as oitavas de final",
  quartas: "as quartas de final",
  semi: "a semifinal",
  final: "a final",
};
const NA_FASE: Record<string, string> = {
  grupos: "na fase de grupos",
  "16avos": "nos 16 avos de final",
  oitavas: "nas oitavas de final",
  quartas: "nas quartas de final",
  semi: "na semifinal",
};

/** Aviso grande quando a fase fecha: todos veem a chave antes da próxima. */
function FaseFinalizada({
  c,
  onFechar,
  onIniciar,
  onVerDuelos,
}: {
  c: Campeonato;
  onFechar: () => void;
  onIniciar?: () => void;
  onVerDuelos: () => void;
}) {
  const f = faseFechada(c);
  if (!f) return null;
  const nome = (id: string) => c.entradas.find((e) => e.id === id)?.nome ?? "—";
  const passaram = f.passaram.length ? f.passaram : (f.classificados ?? []);
  const minha = c.papel === "jogador" ? c.minha_entrada : null;
  // Aviso pessoal só para quem jogou a fase que acabou de fechar
  const pessoal =
    minha && f.classificados && f.jogaramAgora.has(minha)
      ? f.classificados.includes(minha)
        ? { passou: true, texto: `Você passou para ${PARA_FASE[f.proximaFase] ?? FASE_LABEL[f.proximaFase]}!` }
        : { passou: false, texto: `Não foi dessa vez: você ficou ${NA_FASE[f.fase] ?? "nesta fase"}.` }
      : null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onFechar}>
      <div
        className="max-h-[92dvh] w-full max-w-3xl space-y-3 overflow-y-auto rounded-t-3xl border border-amber-400/40 bg-slate-950 p-4 pb-8 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {pessoal && (
          <div
            className={`space-y-2 rounded-2xl border-2 p-4 text-center ${
              pessoal.passou ? "border-emerald-400/60 bg-emerald-500/15" : "border-rose-400/50 bg-rose-500/10"
            }`}
          >
            <p className="text-5xl">{pessoal.passou ? "🎉" : "😢"}</p>
            <p className={`text-xl font-black ${pessoal.passou ? "text-emerald-300" : "text-rose-200"}`}>{pessoal.texto}</p>
            {!pessoal.passou && (
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Button size="sm" variant="duolingo" onClick={onVerDuelos}>
                  👀 Ver duelos de quem passou
                </Button>
                <Button size="sm" variant="ghost" onClick={onFechar}>
                  Ver a chave
                </Button>
              </div>
            )}
          </div>
        )}
        <div className="text-center">
          <p className="text-3xl">🏁</p>
          <h2 className="text-xl font-black text-amber-300">{f.titulo}</h2>
          {passaram.length > 0 && (
            <p className="mt-1 text-sm">
              {f.passaram.length ? "Passaram" : "Classificados"}: <b className="text-emerald-300">{passaram.map(nome).join(" · ")}</b>
            </p>
          )}
        </div>
        <Chave c={c} />
        {onIniciar ? (
          <Button fullWidth size="lg" variant="duolingo" onClick={onIniciar}>
            ▶ Iniciar {f.proxima}
          </Button>
        ) : (
          <p className="animate-pulse text-center text-sm font-semibold text-amber-200">
            Aguardando o organizador iniciar {f.proxima}…
          </p>
        )}
        <Button fullWidth variant="ghost" size="sm" onClick={onFechar}>
          Fechar
        </Button>
      </div>
    </div>
  );
}

// ── Painel do professor ───────────────────────────────────────────────────

function PainelProfessor({ c, run }: { c: Campeonato; run: ReturnType<typeof useCampeonato>["run"] }) {
  const ocupado = useRef(false);
  const abriu = useRef<number>(-1);
  const entradas = c.entradas.map((e) => e.id);

  const abrir = useCallback(
    async (fase: string, planos: Plano[]) => {
      return !!(await run("campeonato_nova_rodada", { p_id: c.id, p_fase: fase, p_confrontos: planos }, "Não foi possível abrir a rodada."));
    },
    [c.id, run]
  );

  // Motor da chave: fecha confronto vencido e declara o campeão.
  // A próxima fase NÃO abre sozinha: todos veem a chave e o professor inicia.
  useEffect(() => {
    if (c.status !== "andamento" || ocupado.current) return;
    const agora = Date.parse(c.agora);
    const vencido = c.confrontos.find((x) => x.status === "jogando" && x.prazo && Date.parse(x.prazo) < agora);
    const passo = proximoPasso(c.formato, entradas, c.confrontos);
    const acao = vencido
      ? () => run("campeonato_encerrar_confronto", { p_confronto: vencido.id }, "Erro ao encerrar.")
      : passo.tipo === "campeao"
          ? () => run("campeonato_finalizar", { p_id: c.id, p_campeao: passo.campeao }, "Erro ao finalizar.")
          : null;
    if (!acao) return;
    ocupado.current = true;
    void Promise.resolve(acao()).finally(() => {
      ocupado.current = false;
    });
  }, [c, entradas, run, abrir]);

  const iniciar = () => {
    const passo = proximoPasso(c.formato, entradas, []);
    if (passo.tipo === "rodada") {
      abriu.current = 0;
      void abrir(passo.fase, passo.confrontos);
    }
  };

  if (c.status !== "inscricao") {
    const ao_vivo = c.confrontos.filter((x) => x.status === "jogando");
    const passo = proximoPasso(c.formato, entradas, c.confrontos);
    return (
      <div className="space-y-2">
        {c.status === "andamento" && passo.tipo === "rodada" && (
          <Button
            fullWidth
            size="lg"
            variant="duolingo"
            disabled={abriu.current === c.rodada}
            onClick={() => {
              abriu.current = c.rodada; // evita clique duplo
              void abrir(passo.fase, passo.confrontos).then((ok) => {
                if (!ok) abriu.current = -1;
              });
            }}
          >
            ▶ Iniciar {nomeProximaFase(c)}
          </Button>
        )}
        {ao_vivo.length > 0 && (
          <Card className="space-y-1.5 p-3">
            <p className="text-xs font-bold">Confrontos ao vivo</p>
            {ao_vivo.map((x: ConfrontoC) => {
              const nome = (id: string | null) => c.entradas.find((e) => e.id === id)?.nome ?? "—";
              // equipe sem ninguém online = saiu da sala (perde por W.O. quando o outro terminar)
              const saiu = (id: string | null) =>
                c.inscritos.some((i) => i.entrada_id === id) && c.inscritos.filter((i) => i.entrada_id === id).every((i) => i.online === false);
              return (
                <div key={x.id} className="flex items-center gap-2 text-xs">
                  <span className="min-w-0 flex-1 truncate">
                    {nome(x.a)}
                    {saiu(x.a) && <b className="text-rose-300"> (saiu)</b>} ({x.feitas_a}) × ({x.feitas_b}) {nome(x.b)}
                    {saiu(x.b) && <b className="text-rose-300"> (saiu)</b>}
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => void run("campeonato_encerrar_confronto", { p_confronto: x.id }, "Erro.")}>
                    Encerrar
                  </Button>
                </div>
              );
            })}
            <p className="text-[10px] text-muted">
              Quem saiu da sala perde por W.O. assim que o adversário termina (pode voltar com o mesmo código antes disso).
            </p>
          </Card>
        )}
        {c.status === "andamento" && (
          <Button fullWidth variant="ghost" size="sm" onClick={() => void run("campeonato_cancelar", { p_id: c.id }, "Erro.")}>
            Cancelar campeonato
          </Button>
        )}
      </div>
    );
  }

  return (
    <Card className="space-y-3">
      <p className="flex items-center gap-1.5 text-sm font-bold">
        <Users size={16} /> {c.inscritos.length} inscritos
      </p>
      <div className="flex flex-wrap gap-1.5">
        {c.inscritos.map((i) => (
          <span key={i.profile_id} className="rounded-full bg-surface-elevated px-3 py-1 text-xs font-semibold">
            {i.nome}
          </span>
        ))}
      </div>
      {c.entradas.length > 0 && (
        <div className="grid gap-1.5 sm:grid-cols-2">
          {c.entradas.map((e) => (
            <div key={e.id} className="rounded-xl bg-surface-elevated px-3 py-2 text-xs">
              <b>{e.nome}</b>
              {c.tamanho_equipe > 1 && <span className="block text-muted">{e.membros.join(" · ")}</span>}
            </div>
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => void run("campeonato_montar_equipes", { p_id: c.id }, "Não foi possível sortear.")}>
          {c.entradas.length ? "Sortear de novo" : c.tamanho_equipe > 1 ? "Sortear equipes" : "Fechar inscrições"}
        </Button>
        <Button variant="duolingo" disabled={c.entradas.length < 2} onClick={iniciar}>
          Iniciar campeonato
        </Button>
      </div>
      <Button fullWidth variant="ghost" size="sm" onClick={() => void run("campeonato_cancelar", { p_id: c.id }, "Erro.")}>
        Cancelar
      </Button>
    </Card>
  );
}

/** Lado do card de luta: nome da equipe + avatares dos integrantes. */
function lutador(c: Campeonato, entrada: string | null): Lutador {
  return {
    nome: c.entradas.find((e) => e.id === entrada)?.nome ?? "—",
    membros: c.inscritos.filter((i) => i.entrada_id === entrada).map((i) => ({ nome: i.nome, avatar_url: i.avatar_url })),
  };
}

const luta = (c: Campeonato, x: ConfrontoC): Luta => ({ fase: x.fase, grupo: x.grupo, a: lutador(c, x.a), b: lutador(c, x.b) });

/** Entre a abertura da rodada e a liberação das perguntas: todos veem os confrontos. */
function EsperandoTodos({ c }: { c: Campeonato }) {
  const nome = (id: string | null) => c.entradas.find((e) => e.id === id)?.nome ?? "—";
  const da = c.confrontos.filter((x) => x.rodada === c.rodada && x.b);
  const fase = da[0]?.fase ?? "grupos";
  const passou = c.rodada_aberta_em ? (Date.parse(c.agora) - Date.parse(c.rodada_aberta_em)) / 1000 : 0;
  const resta = Math.max(0, Math.ceil(40 - passou));
  return (
    <Card className="space-y-3 border-amber-400/40 bg-amber-400/5">
      <div className="text-center">
        <p className="text-xs font-black uppercase tracking-widest text-amber-300">{FASE_LABEL[fase]}</p>
        <h2 className="text-lg font-black">Quem vai contra quem</h2>
      </div>
      <ul className="space-y-1.5">
        {da.map((x) => {
          const meu = !!c.minha_entrada && (x.a === c.minha_entrada || x.b === c.minha_entrada);
          return (
            <li
              key={x.id}
              className={`grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ${
                meu ? "bg-accent/20 ring-2 ring-accent/60" : "bg-surface"
              }`}
            >
              <span className="truncate text-right">{nome(x.a)}</span>
              <span className="text-xs font-black text-amber-300">VS</span>
              <span className="truncate">{nome(x.b)}</span>
            </li>
          );
        })}
      </ul>
      <p className="animate-pulse text-center text-xs font-semibold text-amber-200">
        ⏳ Esperando todo mundo ver os confrontos ({c.prontos ?? 0}/{c.jogadores_rodada ?? 0})
        {resta > 0 ? ` · começa em até ${resta}s` : " · começando…"}
      </p>
    </Card>
  );
}

// ── Página ────────────────────────────────────────────────────────────────

export function CampeonatoGame() {
  const params = useSearchParams();
  const router = useRouter();
  const codigo = params.get("codigo");
  const { c, erro, loading, run, recarregar, marcarVisto } = useCampeonato(codigo);
  const [campo, setCampo] = useState("");
  const [apelido, setApelido] = useState("");
  const [escolha, setEscolha] = useState<"jogar" | "assistir" | null>(null);
  const [assistir, setAssistir] = useState<string | null>(null);
  /** Abertura "VS": confronto do jogador (com contagem) ou rodada nova (quem assiste). */
  const [introJogo, setIntroJogo] = useState<string | null>(null);
  /** Rodada cuja abertura com todos os confrontos este aparelho já mostrou. */
  const [introVista, setIntroVista] = useState<number | null>(null);
  const [avisoVisto, setAvisoVisto] = useState<number | null>(null);
  const painelAssistir = useRef<HTMLDivElement>(null);

  const [opcao, setOpcao] = useState<"entrar" | "criar" | null>(null);
  const abrirCodigo = (cod: string) => router.replace(`/pratica/campeonato?codigo=${normalizarCodigo(cod)}`);

  const responder = useCallback(
    async (ordem: number, p: ReturnType<typeof buildArenaRpcParams>) => {
      if (!c?.meu_confronto) return null;
      const r = await run(
        "responder_confronto",
        { p_confronto: c.meu_confronto.id, p_ordem: ordem, ...p },
        "Não foi possível enviar a resposta."
      );
      return r as { correta: boolean; pontos: number; explicacao: string | null } | null;
    },
    [c?.meu_confronto, run]
  );

  /** Rodada aberta, mas as perguntas só liberam quando todo mundo viu quem vai contra quem. */
  const aguardandoLiberar =
    !!c && c.status === "andamento" && c.rodada_liberada === false && c.confrontos.some((x) => x.rodada === c.rodada && x.b);

  const jogando =
    c?.papel === "jogador" && c.meu_confronto && c.meu_confronto.respondidas < c.meu_confronto.questoes.length;
  const meuConf = jogando ? c.meu_confronto : null;
  const confMeu = meuConf ? c?.confrontos.find((x) => x.id === meuConf.id) : undefined;
  // Abertura do jogador só antes da 1ª resposta (recarregar no meio não repete)
  const introDoJogo = !aguardandoLiberar && !!meuConf && !!confMeu && meuConf.respondidas === 0 && introJogo !== meuConf.id;

  return (
    <div className={c ? "space-y-5" : "space-y-5 lg:mx-auto lg:max-w-xl"}>
      <ArenaBackLink href="/pratica/dinamica" label="Voltar" />
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Trophy className="text-amber-400" size={22} /> {c?.titulo ?? "Campeonato da turma"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {c
            ? `${EQUIPE_LABEL[c.tamanho_equipe] ?? `${c.tamanho_equipe} por equipe`} · ${c.formato === "grupos" ? "Grupos + mata-mata" : "Mata-mata"} · ${c.questoes_por_confronto} perguntas por confronto`
            : "Chave com fase de grupos, oitavas, quartas, semi e final. Quem não joga pode assistir com o código."}
        </p>
      </div>
      {erro && <p className="text-sm text-red-400">{erro}</p>}

      {!codigo && (
        <>
          {opcao === null && (
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setOpcao("entrar")}
                className="rounded-2xl border-2 border-accent/50 bg-accent/10 p-5 text-left hover:bg-accent/15"
              >
                <span className="text-3xl">🔑</span>
                <span className="mt-2 block text-lg font-black">Entrar ou assistir</span>
                <span className="block text-xs text-muted">Tenho o código do campeonato.</span>
              </button>
              <button
                type="button"
                onClick={() => setOpcao("criar")}
                className="rounded-2xl border-2 border-violet-400/50 bg-violet-400/10 p-5 text-left hover:bg-violet-400/15"
              >
                <span className="text-3xl">🏆</span>
                <span className="mt-2 block text-lg font-black">Criar campeonato</span>
                <span className="block text-xs text-muted">Organize uma disputa com seus colegas.</span>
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
              <h2 className="font-bold">Entrar ou assistir com código</h2>
              <div className="flex gap-2">
                <CodigoInput value={campo} onChange={setCampo} onEnter={() => abrirCodigo(campo)} placeholder="Ex.: CK7P2Q" />
                <Button variant="duolingo" disabled={normalizarCodigo(campo).length < 6} onClick={() => abrirCodigo(campo)}>
                  Abrir
                </Button>
              </div>
            </Card>
          )}
          {opcao === "criar" && (
            <CriarCampeonato
              loading={loading}
              onAbrirAberto={abrirCodigo}
              onCriar={async (args) => {
                const r = (await run("criar_campeonato", args, "Não foi possível criar.")) as Campeonato | null;
                if (r) abrirCodigo(r.codigo);
              }}
            />
          )}
        </>
      )}

      {codigo && !c && !erro && <p className="text-sm text-muted">Carregando…</p>}

      {c && (
        <div className="space-y-5 lg:grid lg:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] lg:items-start lg:gap-6 lg:space-y-0">
        <div className="min-w-0 space-y-5">
          {(c.status === "inscricao" || c.papel === "professor") && c.status !== "finalizado" && (
            <Card className="text-center">
              <p className="text-xs font-bold uppercase text-muted">Código do campeonato</p>
              <p className="font-mono text-3xl font-black tracking-[0.3em] text-accent">{c.codigo}</p>
              <p className="text-[11px] text-muted">Alunos se inscrevem e qualquer um pode assistir com ele</p>
            </Card>
          )}

          {c.status === "finalizado" && c.campeao && (
            <Card className="space-y-1 bg-amber-400/15 py-5 text-center">
              <p className="text-xs font-black uppercase tracking-widest text-amber-300">Campeão</p>
              <p className="text-3xl font-black">🏆 {c.entradas.find((e) => e.id === c.campeao)?.nome}</p>
              {c.tamanho_equipe > 1 && (
                <p className="text-sm text-muted">{c.entradas.find((e) => e.id === c.campeao)?.membros.join(" · ")}</p>
              )}
            </Card>
          )}
          {c.status === "cancelado" && <Card className="text-center text-sm">Campeonato cancelado pelo organizador.</Card>}

          {c.papel === "professor" && <PainelProfessor c={c} run={run} />}

          {c.papel === "espectador" && c.status === "inscricao" && (
            <Card className="space-y-2">
              <p className="text-sm font-bold">Inscrições abertas — como você vai participar?</p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["jogar", "🎮 Jogar", "Me inscrever e competir"],
                    ["assistir", "👀 Só assistir", "Acompanhar a chave"],
                  ] as const
                ).map(([k, label, desc]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setEscolha(k)}
                    className={`rounded-xl border px-3 py-2.5 text-left ${
                      escolha === k ? "border-accent bg-accent/15 text-accent" : "border-surface-border bg-surface-elevated text-muted"
                    }`}
                  >
                    <span className="block text-sm font-bold">{label}</span>
                    <span className="block text-[11px] font-normal opacity-80">{desc}</span>
                  </button>
                ))}
              </div>
              {escolha === "assistir" && <p className="text-[11px] text-muted">Tudo certo: você acompanha a chave e os confrontos ao vivo.</p>}
              {escolha === "jogar" && (
              <div className="flex gap-2">
                <input
                  value={apelido}
                  onChange={(e) => setApelido(e.target.value)}
                  maxLength={24}
                  placeholder="Seu nome/apelido (opcional)"
                  className="min-w-0 flex-1 rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
                />
                <Button variant="duolingo" disabled={loading} onClick={() => void run("inscrever_campeonato", { p_codigo: c.codigo, p_apelido: apelido }, "Não foi possível se inscrever.")}>
                  Inscrever
                </Button>
              </div>
              )}
            </Card>
          )}

          {c.papel === "jogador" && c.status === "inscricao" && (
            <Card className="space-y-1 text-center">
              <p className="text-lg font-bold">Inscrito! 🎉</p>
              <p className="text-sm text-muted">
                {c.minha_entrada
                  ? `Você está na ${c.entradas.find((e) => e.id === c.minha_entrada)?.nome}. Aguardando o organizador iniciar…`
                  : "Aguardando o organizador montar as equipes…"}
              </p>
              <p className="text-xs text-muted">{c.inscritos.map((i) => i.nome).join(" · ")}</p>
            </Card>
          )}

          {!jogando && avisoVisto !== c.rodada && faseFechada(c) && (
            <FaseFinalizada
              c={c}
              onFechar={() => setAvisoVisto(c.rodada)}
              onVerDuelos={() => {
                setAvisoVisto(c.rodada);
                setTimeout(() => painelAssistir.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
              }}
              onIniciar={
                c.papel === "professor"
                  ? () => {
                      setAvisoVisto(c.rodada);
                      const passo = proximoPasso(c.formato, c.entradas.map((e) => e.id), c.confrontos);
                      if (passo.tipo === "rodada")
                        void run("campeonato_nova_rodada", { p_id: c.id, p_fase: passo.fase, p_confrontos: passo.confrontos }, "Não foi possível abrir a rodada.");
                    }
                  : undefined
              }
            />
          )}
          {introDoJogo && confMeu && (
            <VersusIntro lutas={[luta(c, confMeu)]} contagem onFim={() => setIntroJogo(meuConf!.id)} />
          )}
          {aguardandoLiberar && introVista !== c.rodada && (
            <VersusIntro
              lutas={c.confrontos.filter((x) => x.rodada === c.rodada && x.b).map((x) => luta(c, x))}
              contagem={false}
              onFim={() => {
                setIntroVista(c.rodada);
                if (c.papel === "jogador") marcarVisto(c.id, c.rodada);
              }}
            />
          )}
          {aguardandoLiberar ? (
            <EsperandoTodos c={c} />
          ) : introDoJogo ? null : jogando && c.meu_confronto ? (
            <JogarConfronto
              key={c.meu_confronto.id}
              conf={c.meu_confronto}
              onResponder={async (ordem, p) => {
                const r = await responder(ordem, p);
                void recarregar();
                return r;
              }}
            />
          ) : (
            <>
              {c.status !== "inscricao" && <Situacao c={c} />}
              <div ref={painelAssistir}>
                <AssistirConfronto c={c} selecionado={assistir} onSelecionar={setAssistir} />
              </div>
            </>
          )}
        </div>
        {/* Chave: no celular aparece embaixo (some enquanto joga); no computador fica sempre ao lado */}
        <div className={`min-w-0 lg:sticky lg:top-4 ${aguardandoLiberar || introDoJogo || jogando ? "hidden lg:block" : ""}`}>
          <Chave
            c={c}
            onAbrir={(id) => {
              setAssistir(id);
              painelAssistir.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          />
        </div>
        </div>
      )}
    </div>
  );
}

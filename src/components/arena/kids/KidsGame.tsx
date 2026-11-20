"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFocoProxima } from "@/hooks/useFocoProxima";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { useSounds } from "@/contexts/SoundsContext";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { ArteTreino, ModoHero } from "@/components/arena/ArenaArte";
import { TrilhaIcone, temaTrilha } from "@/components/learn/TrilhaVisual";
import { Confetti } from "@/components/rewards/Confetti";
import { Check, Shrug, Star, Target, Trophy } from "@/lib/icons/game";
import {
  KIDS_TEMAS,
  PERGUNTAS_POR_RODADA,
  embaralhar,
  estrelasKids,
  type KidsQuestao,
  type KidsTema,
} from "@/lib/kids/kids";

type Escolha = KidsTema | "misto";
type Fase = "menu" | "jogando" | "fim";

const CHAVE_ESTRELAS = "kids-estrelas";
const VOLTAR_TREINO = "/pratica/treino";

function lerEstrelas(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_ESTRELAS) ?? "{}") as Record<string, number>;
  } catch {
    return {};
  }
}

function guardarEstrelas(escolha: Escolha, estrelas: number) {
  try {
    const atual = lerEstrelas();
    if ((atual[escolha] ?? 0) < estrelas) {
      localStorage.setItem(CHAVE_ESTRELAS, JSON.stringify({ ...atual, [escolha]: estrelas }));
    }
  } catch {
    /* sem armazenamento: só não lembra as estrelas */
  }
}

function Estrelas({ n, tam = 18, className = "text-yellow-300" }: { n: number; tam?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`${n} de 3 estrelas`}>
      {[0, 1, 2].map((i) => (
        <Star key={i} size={tam} className={i < n ? "" : "opacity-25"} />
      ))}
    </span>
  );
}

export function KidsGame() {
  const { playCorrect, playIncorrect, playComplete } = useSounds();
  const [todas, setTodas] = useState<KidsQuestao[] | null>(null);
  const [erro, setErro] = useState("");
  const [fase, setFase] = useState<Fase>("menu");
  const [escolha, setEscolha] = useState<Escolha>("misto");
  const [rodada, setRodada] = useState<KidsQuestao[]>([]);
  const [indice, setIndice] = useState(0);
  const [marcada, setMarcada] = useState<number | null>(null);
  const [acertos, setAcertos] = useState(0);
  const [melhores, setMelhores] = useState<Record<string, number>>({});
  const proximaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMelhores(lerEstrelas());
    void createClient()
      .from("kids_questoes")
      .select("id, tema, emoji, enunciado, alternativas, explicacao")
      .order("ordem")
      .then(({ data, error }) => {
        if (error || !data) setErro("Não consegui carregar as perguntas. Tente de novo!");
        else setTodas(data as KidsQuestao[]);
      });
  }, []);

  function iniciar(e: Escolha) {
    if (!todas) return;
    const base = e === "misto" ? todas : todas.filter((q) => q.tema === e);
    const sorteadas = embaralhar(base)
      .slice(0, PERGUNTAS_POR_RODADA)
      // as alternativas mudam de lugar a cada rodada: a certa não fica sempre na mesma posição
      .map((q) => ({ ...q, alternativas: embaralhar(q.alternativas) }));
    setEscolha(e);
    setRodada(sorteadas);
    setIndice(0);
    setMarcada(null);
    setAcertos(0);
    setFase("jogando");
  }

  const q = rodada[indice];
  const respondeu = marcada !== null;
  const acertou = respondeu && q ? q.alternativas[marcada]?.correta === true : false;

  function responder(i: number) {
    if (respondeu || !q) return;
    setMarcada(i);
    if (q.alternativas[i]?.correta) {
      setAcertos((a) => a + 1);
      playCorrect();
    } else {
      playIncorrect();
    }
  }

  function proxima() {
    if (indice < rodada.length - 1) {
      setIndice((i) => i + 1);
      setMarcada(null);
      return;
    }
    const estrelas = estrelasKids(acertos, rodada.length);
    guardarEstrelas(escolha, estrelas);
    setMelhores(lerEstrelas());
    playComplete(estrelas === 3);
    setFase("fim");
  }

  useFocoProxima(proximaRef, fase === "jogando" && marcada !== null);

  // Teclado (desktop/TV): 1-3 ou A-C escolhem a alternativa
  useEffect(() => {
    if (fase !== "jogando" || marcada !== null) return;
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const i = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-i]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
      if (i >= 0 && rodada[indice]?.alternativas[i]) responder(i);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, marcada, indice, rodada]);

  const estrelasFim = useMemo(() => estrelasKids(acertos, rodada.length), [acertos, rodada.length]);
  const temaAtual = KIDS_TEMAS.find((t) => t.id === escolha);

  if (fase === "jogando" && q) {
    const iconeTema = KIDS_TEMAS.find((t) => t.id === q.tema)?.icone;
    return (
      <div className="space-y-5 pb-6">
        <ArenaBackLink label="Sair do Kids" onLeave={() => setFase("menu")} confirmLeave confirmMessage="Sair agora? Você perde o progresso desta rodada." />

        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">
            {indice + 1} / {rodada.length}
          </span>
          <div className="mx-4 h-2 flex-1 overflow-hidden rounded-full bg-surface-border">
            <motion.div className="h-full bg-accent" animate={{ width: `${((indice + 1) / rodada.length) * 100}%` }} />
          </div>
          <span className="text-sm font-bold text-accent">{acertos} ✓</span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={q.id} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <motion.div className="[@media(max-height:640px)]:md:hidden" initial={{ scale: 0.5, rotate: -10 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}>
                <TrilhaIcone slug={iconeTema} size={76} />
              </motion.div>
              <h2 className="mt-3 text-2xl font-black leading-snug md:text-3xl">{q.enunciado}</h2>
            </div>

            <div
              className={`space-y-3 md:grid md:space-y-0 md:gap-3 ${
                q.alternativas.every((a) => a.texto.length <= 26) ? (q.alternativas.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2") : "md:grid-cols-1"
              }`}
            >
              {q.alternativas.map((a, i) => {
                const escolhida = marcada === i;
                const mostrarCerta = respondeu && a.correta;
                const mostrarErro = respondeu && escolhida && !a.correta;
                return (
                  <motion.button
                    key={a.texto}
                    type="button"
                    whileTap={respondeu ? undefined : { scale: 0.97 }}
                    onClick={() => responder(i)}
                    disabled={respondeu}
                    className={`flex min-h-[4rem] w-full items-center gap-3 rounded-2xl border-2 border-b-[5px] px-4 py-3 text-left text-lg font-bold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/70 md:text-xl md:[@media(min-height:700px)]:min-h-[6rem] ${
                      mostrarCerta
                        ? "border-emerald-400 bg-emerald-500/30"
                        : mostrarErro
                          ? "border-rose-400 bg-rose-500/25"
                          : respondeu
                            ? "border-surface-border bg-surface-elevated opacity-50"
                            : "border-surface-border bg-surface-elevated hover:border-accent/60"
                    }`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/25 text-base font-black">
                      {mostrarCerta ? <Check size={20} className="text-emerald-300" /> : mostrarErro ? "✕" : String.fromCharCode(65 + i)}
                    </span>
                    <span className="flex-1 leading-snug">{a.texto}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {respondeu && (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 md:sticky md:bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom,0px)+0.5rem)] md:z-20 md:rounded-3xl md:bg-background/95 md:pb-2 md:backdrop-blur">
              <div className={`flex gap-3 rounded-2xl border-2 p-4 md:max-h-[22svh] md:overflow-y-auto ${acertou ? "border-emerald-400/60 bg-emerald-500/15" : "border-amber-400/60 bg-amber-500/15"}`}>
                {acertou ? <Check size={34} className="mt-0.5 shrink-0 text-emerald-300" /> : <Shrug size={34} className="mt-0.5 shrink-0 text-amber-300" />}
                <div>
                  <p className="text-xl font-black">{acertou ? "Muito bem!" : "Quase! Vamos aprender"}</p>
                  <p className="mt-1 text-base leading-snug text-foreground/90">{q.explicacao}</p>
                </div>
              </div>
              <button ref={proximaRef} type="button" onClick={proxima} className="botao-jogar botao-jogar--verde w-full justify-center py-3 text-lg focus-visible:ring-4 focus-visible:ring-white/70">
                {indice === rodada.length - 1 ? "Ver meu resultado" : "Próxima ➜"}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  if (fase === "fim") {
    return (
      <div className="space-y-5 pb-8 text-center">
        {estrelasFim >= 2 && <Confetti count={48} />}
        <ArenaBackLink label="Voltar ao Treino" href={VOLTAR_TREINO} />
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="flex flex-col items-center space-y-3 py-4">
          <Trophy size={84} className="text-amber-300 drop-shadow-[0_4px_14px_rgba(251,191,36,0.5)]" />
          <Estrelas n={estrelasFim} tam={44} />
          <h1 className="font-game text-3xl uppercase italic">{estrelasFim === 3 ? "Você é demais!" : estrelasFim === 2 ? "Mandou muito bem!" : "Bom começo!"}</h1>
          <p className="text-lg text-muted">
            Você acertou <strong className="text-foreground">{acertos}</strong> de {rodada.length} perguntas.
          </p>
          {estrelasFim < 3 && <p className="text-sm text-muted">Jogue de novo para ganhar mais estrelas. Cada rodada traz perguntas diferentes!</p>}
        </motion.div>

        <div className="space-y-2 md:mx-auto md:max-w-md">
          <button type="button" onClick={() => iniciar(escolha)} className="botao-jogar botao-jogar--verde w-full justify-center py-3 text-lg">
            ▶ Jogar de novo{temaAtual ? ` · ${temaAtual.nome}` : ""}
          </button>
          <button type="button" onClick={() => setFase("menu")} className="w-full rounded-2xl border-2 border-surface-border bg-surface-elevated py-3 text-base font-bold">
            Escolher outro assunto
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <ArenaBackLink label="Voltar ao Treino" href={VOLTAR_TREINO} />

      <ModoHero
        arte={<ArteTreino direita />}
        titulo="Kids"
        subtitulo="Perguntas fáceis de tecnologia para 7 a 12 anos. Errar não tem problema: a gente explica!"
        borda="border-[var(--jogo)]/60"
        sombra="shadow-[0_10px_26px_-10px_rgba(132,204,22,0.7)]"
      />

      {erro && <p className="text-sm text-red-400">{erro}</p>}
      {!todas && !erro && <p className="animate-pulse text-center font-game text-lg uppercase italic text-[var(--jogo-claro)]">Preparando as perguntas…</p>}

      {todas && (
        <div>
          <p className="font-game mb-2 text-lg uppercase italic text-foreground/90">Escolha o assunto</p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {KIDS_TEMAS.map((t) => {
              const tema = temaTrilha(t.icone);
              return (
                <motion.button
                  key={t.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => iniciar(t.id)}
                  className="relative overflow-hidden rounded-2xl border-2 border-white/25 border-b-[6px] p-3 text-left text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80 md:p-4"
                  style={{ background: `linear-gradient(135deg, ${tema.de}, ${tema.ate})`, borderBottomColor: tema.ate }}
                >
                  <span className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/15 blur-xl" aria-hidden />
                  <TrilhaIcone slug={t.icone} size={48} />
                  <span className="font-game texto-jogo mt-2 block text-xl uppercase italic leading-none">{t.nome}</span>
                  <span className="mt-0.5 block text-[11px] font-semibold text-white/85">{t.desc}</span>
                  <span className="mt-1.5 block">
                    <Estrelas n={melhores[t.id] ?? 0} tam={16} />
                  </span>
                </motion.button>
              );
            })}
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => iniciar("misto")}
              className="relative overflow-hidden rounded-2xl border-2 border-violet-300/70 border-b-[6px] border-b-violet-800 bg-gradient-to-br from-violet-500 to-indigo-700 p-3 text-left text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80 md:p-4"
            >
              <span className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/15 blur-xl" aria-hidden />
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/30 ring-2 ring-white/25">
                <Trophy size={24} className="text-white" />
              </span>
              <span className="font-game texto-jogo mt-2 block text-xl uppercase italic leading-none">Misto</span>
              <span className="mt-0.5 block text-[11px] font-semibold text-white/85">Um pouco de cada assunto</span>
              <span className="mt-1.5 block">
                <Estrelas n={melhores.misto ?? 0} tam={16} />
              </span>
            </motion.button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            [Target, `${PERGUNTAS_POR_RODADA} perguntas por rodada`],
            [Check, "Errar não tira pontos"],
          ] as const
        ).map(([Icone, t]) => (
          <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-surface-elevated px-3 py-1 text-[11px] font-bold text-muted ring-1 ring-surface-border">
            <Icone size={14} className="text-[var(--jogo)]" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/Card";
import {
  FASE_LABEL,
  ORDEM_FASES,
  dividirGrupos,
  faseDoTamanho,
  fasesFuturas,
  letraGrupo,
  potenciaDe2,
  tabelaGrupo,
  MIN_EQUIPES_GRUPOS,
  type Fase,
} from "@/lib/campeonato/chave";
import type { Campeonato, ConfrontoC } from "./tipos";

type Nome = (id: string | null) => string;
/** Vaga do mata-mata: confronto real ou "a definir" (com quem já avançou). */
type Vaga = { jogo: ConfrontoC | null; a?: string | null; b?: string | null };

const REM_POR_JOGO = 5; // altura de cada jogo da 1ª coluna

/** Quem passou deste confronto (vitória, ou folga que passa direto). */
function quemPassou(j: ConfrontoC | null | undefined): string | null {
  if (!j || j.status !== "finalizado") return null;
  return j.vencedor ?? (!j.b ? j.a : null);
}

/** Uma linha do card: equipe + etiqueta dourada com o placar. */
function Linha({
  id,
  nome,
  placar,
  venceu,
  perdeu,
  minha,
  projetada,
}: {
  id: string | null;
  nome: Nome;
  placar: string | null;
  venceu?: boolean;
  perdeu?: boolean;
  minha?: boolean;
  projetada?: boolean;
}) {
  if (!id) {
    return <div className="h-7 rounded-lg border border-dashed border-surface-border/70" />;
  }
  return (
    // key = equipe: quando ela chega nesta vaga, entra deslizando (avançou de fase)
    <motion.div
      key={id}
      initial={{ opacity: 0, x: -18, scale: 0.92 }}
      animate={{ opacity: perdeu ? 0.45 : 1, x: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className={`flex h-7 items-center overflow-hidden rounded-lg border text-xs font-bold ${
        venceu
          ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-100 shadow-[0_0_10px_rgba(52,211,153,0.35)]"
          : projetada
            ? "border-accent/50 bg-accent/10"
            : "border-surface-border bg-surface-elevated"
      } ${minha ? "ring-1 ring-accent" : ""}`}
    >
      <span className="min-w-0 flex-1 truncate px-2">{nome(id)}</span>
      {placar !== null && (
        <span className={`flex h-full min-w-6 items-center justify-center px-1.5 tabular-nums ${venceu ? "bg-amber-400 text-slate-950" : "bg-amber-400/25 text-amber-200"}`}>
          {placar}
        </span>
      )}
    </motion.div>
  );
}

function CardJogo({
  v,
  nome,
  minha,
  onAbrir,
}: {
  v: Vaga;
  nome: Nome;
  minha: string | null;
  onAbrir?: (id: string) => void;
}) {
  const j = v.jogo;
  const fim = j?.status === "finalizado";
  const vivo = j?.status === "jogando" && !!j.b;
  const clicavel = !!onAbrir && !!j?.b;
  const a = j ? j.a : v.a ?? null;
  const b = j ? j.b : v.b ?? null;
  return (
    <div
      role={clicavel ? "button" : undefined}
      tabIndex={clicavel ? 0 : undefined}
      onClick={clicavel ? () => onAbrir!(j!.id) : undefined}
      onKeyDown={clicavel ? (e) => e.key === "Enter" && onAbrir!(j!.id) : undefined}
      className={`relative w-40 space-y-1 rounded-xl p-1 ${
        vivo ? "bg-amber-400/15 ring-2 ring-amber-400/70" : "bg-black/20"
      } ${clicavel ? "cursor-pointer transition hover:ring-2 hover:ring-accent" : ""}`}
    >
      {vivo && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 animate-ping rounded-full bg-amber-400" />}
      <Linha
        id={a}
        nome={nome}
        placar={j && b ? (fim ? String(j.pontos_a) : "…") : null}
        venceu={fim && !!j?.vencedor && j.vencedor === a}
        perdeu={fim && !!j?.vencedor && j.vencedor !== a && !!b}
        minha={!!a && a === minha}
        projetada={!j}
      />
      {j && !b ? (
        <div className="flex h-7 items-center justify-center rounded-lg text-[10px] font-bold uppercase text-muted">folga ➜</div>
      ) : (
        <Linha
          id={b}
          nome={nome}
          placar={j && b ? (fim ? String(j.pontos_b) : "…") : null}
          venceu={fim && !!j?.vencedor && j.vencedor === b}
          perdeu={fim && !!j?.vencedor && j.vencedor !== b}
          minha={!!b && b === minha}
          projetada={!j}
        />
      )}
    </div>
  );
}

/** Mata-mata em árvore: colunas por fase, ligadas por chaves; quem passa desliza para a fase da frente. */
function Arvore({ c, nome, onAbrir }: { c: Campeonato; nome: Nome; onAbrir?: (id: string) => void }) {
  const ids = c.entradas.map((e) => e.id);
  const temGrupos = c.formato === "grupos" && ids.length >= MIN_EQUIPES_GRUPOS;
  const grupos = temGrupos ? dividirGrupos(ids) : [];

  const colunas: { fase: Fase; vagas: Vaga[] }[] = [];
  for (const fase of ORDEM_FASES) {
    if (fase === "grupos") continue;
    const jogos = c.confrontos.filter((x) => x.fase === fase).sort((a, b) => a.ordem - b.ordem);
    if (jogos.length) colunas.push({ fase, vagas: jogos.map((jogo) => ({ jogo })) });
  }
  const ultima = colunas.at(-1);
  const previstas = ultima
    ? fasesFuturas(ultima.fase, ultima.vagas.length)
    : (() => {
        const vagas = temGrupos ? grupos.length * 2 : ids.length;
        if (vagas < 2) return [];
        const primeira = faseDoTamanho(potenciaDe2(vagas));
        const jogos = potenciaDe2(vagas) / 2;
        return [{ fase: primeira, jogos }, ...fasesFuturas(primeira, jogos)];
      })();
  for (const f of previstas) {
    const anterior = colunas.at(-1);
    colunas.push({
      fase: f.fase,
      // Quem já ganhou na coluna anterior aparece na vaga seguinte, antes mesmo da fase começar
      vagas: Array.from({ length: f.jogos }, (_, k) => ({
        jogo: null,
        a: quemPassou(anterior?.vagas[2 * k]?.jogo),
        b: quemPassou(anterior?.vagas[2 * k + 1]?.jogo),
      })),
    });
  }
  if (colunas.length === 0) return null;

  const altura = Math.max(9, colunas[0]!.vagas.length * REM_POR_JOGO);
  return (
    <div className="overflow-x-auto pb-2">
      <div className="mx-auto flex w-max gap-8 px-1" style={{ height: `${altura + 2}rem` }}>
        {colunas.map((col, ci) => {
          const proxima = colunas[ci + 1];
          const emPares = !!proxima && col.vagas.length === proxima.vagas.length * 2;
          const grupo = (vs: Vaga[], k: number) => (
            <div key={k} className={`relative flex flex-1 flex-col justify-around`}>
              {vs.map((v, i) => (
                <div key={v.jogo?.id ?? `p${k}-${i}`} className="flex flex-1 items-center">
                  <CardJogo v={v} nome={nome} minha={c.minha_entrada} onAbrir={onAbrir} />
                </div>
              ))}
              {emPares && (
                <>
                  <span className="absolute left-40 top-1/4 h-1/2 w-4 rounded-r-lg border-2 border-l-0 border-accent/40" />
                  <span className="absolute left-[calc(10rem+1rem)] top-1/2 w-4 border-t-2 border-accent/40" />
                </>
              )}
            </div>
          );
          const pares: Vaga[][] = [];
          if (emPares) for (let i = 0; i < col.vagas.length; i += 2) pares.push(col.vagas.slice(i, i + 2));
          else pares.push(col.vagas);
          return (
            <div key={col.fase} className="flex w-40 flex-col">
              <p className="mb-2 rounded-full bg-accent/15 py-1 text-center text-[10px] font-black uppercase tracking-wider text-accent">
                {FASE_LABEL[col.fase]}
              </p>
              <div className="flex flex-1 flex-col">{pares.map((vs, k) => grupo(vs, k))}</div>
            </div>
          );
        })}
        <div className="flex w-32 flex-col">
          <p className="mb-2 rounded-full bg-amber-400/20 py-1 text-center text-[10px] font-black uppercase tracking-wider text-amber-300">
            Campeão
          </p>
          <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
            <motion.span
              className="text-5xl"
              animate={c.campeao ? { y: [0, -8, 0], rotate: [0, -6, 6, 0] } : undefined}
              transition={{ repeat: Infinity, duration: 2.2 }}
              style={{ opacity: c.campeao ? 1 : 0.25 }}
            >
              🏆
            </motion.span>
            {c.campeao && (
              <motion.p
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 12 }}
                className="rounded-xl bg-amber-400 px-3 py-1.5 text-sm font-black text-slate-950 shadow-[0_0_18px_rgba(251,191,36,0.6)]"
              >
                {nome(c.campeao)}
              </motion.p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Tabelas dos grupos: só posição, equipe e pontos. Os jogos ficam recolhidos. */
function Grupos({ c, nome, onAbrir }: { c: Campeonato; nome: Nome; onAbrir?: (id: string) => void }) {
  const ids = c.entradas.map((e) => e.id);
  const grupos = dividirGrupos(ids);
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {grupos.map((g, gi) => {
        const tabela = tabelaGrupo(g, c.confrontos);
        const jogos = c.confrontos.filter((x) => x.fase === "grupos" && x.grupo === letraGrupo(gi));
        return (
          <Card key={gi} className="space-y-1.5 p-3">
            <p className="text-xs font-black uppercase text-accent">Grupo {letraGrupo(gi)}</p>
            {tabela.map((l, i) => (
              <motion.div
                layout
                key={l.id}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
                className={`flex items-center gap-2 rounded-lg px-2 py-1 text-xs font-bold ${
                  i < 2 && l.jogos > 0 ? "bg-emerald-500/15 text-emerald-100" : "bg-surface-elevated/60"
                } ${l.id === c.minha_entrada ? "ring-1 ring-accent" : ""}`}
              >
                <span className="w-4 text-muted">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate">{nome(l.id)}</span>
                <span className="rounded bg-amber-400 px-1.5 tabular-nums text-slate-950">{l.pts}</span>
              </motion.div>
            ))}
            {jogos.length > 0 && (
              <details className="pt-1">
                <summary className="cursor-pointer text-[11px] font-semibold text-muted">Jogos do grupo</summary>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {jogos.map((x) => (
                    <CardJogo key={x.id} v={{ jogo: x }} nome={nome} minha={c.minha_entrada} onAbrir={onAbrir} />
                  ))}
                </div>
              </details>
            )}
          </Card>
        );
      })}
      <p className="col-span-full text-[11px] text-muted">Os 2 primeiros de cada grupo avançam.</p>
    </div>
  );
}

export function Chave({ c, onAbrir }: { c: Campeonato; onAbrir?: (id: string) => void }) {
  const nomes = new Map(c.entradas.map((e) => [e.id, e.nome]));
  const nome: Nome = (id) => (id ? nomes.get(id) ?? "?" : "—");
  const temGrupos = c.formato === "grupos" && c.entradas.length >= MIN_EQUIPES_GRUPOS;
  return (
    <div className="space-y-4">
      {temGrupos && <Grupos c={c} nome={nome} onAbrir={onAbrir} />}
      <Arvore c={c} nome={nome} onAbrir={onAbrir} />
    </div>
  );
}

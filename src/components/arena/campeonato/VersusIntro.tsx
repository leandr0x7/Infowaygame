"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { FASE_LABEL, type Fase } from "@/lib/campeonato/chave";

export type Lutador = { nome: string; membros: { nome: string; avatar_url: string | null }[] };
export type Luta = { fase: Fase; grupo: string | null; a: Lutador; b: Lutador };

const AZUL = "#2563eb";
const VERMELHO = "#dc2626";

/** Avatares da equipe: 1 grande (solo) ou empilhados (dupla, trio…). */
function Avatares({ l, cor }: { l: Lutador; cor: string }) {
  const m = l.membros.slice(0, 4);
  const tam = m.length <= 1 ? 112 : m.length === 2 ? 88 : 72;
  return (
    <div className="flex justify-center -space-x-5">
      {m.map((p, i) => (
        <div
          key={i}
          className="relative overflow-hidden rounded-full border-4 bg-slate-800 shadow-2xl"
          style={{ width: tam, height: tam, borderColor: cor, boxShadow: `0 0 28px ${cor}` }}
        >
          {p.avatar_url ? (
            <AvatarImage src={p.avatar_url} alt="" fill />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-3xl font-black text-white">
              {p.nome.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** Metade da tela de um lutador: entra voando do lado dele. */
function Lado({ l, cor, lado }: { l: Lutador; cor: string; lado: -1 | 1 }) {
  return (
    <motion.div
      className="flex flex-1 flex-col items-center justify-center gap-3 px-3"
      initial={{ x: `${lado * 110}vw`, rotate: lado * 8 }}
      animate={{ x: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.1 }}
    >
      <Avatares l={l} cor={cor} />
      <div className="text-center">
        <p className="text-2xl font-black uppercase italic tracking-wide text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.6)] sm:text-3xl">
          {l.nome}
        </p>
        {l.membros.length > 1 && <p className="text-xs font-semibold text-white/80">{l.membros.map((p) => p.nome).join(" · ")}</p>}
      </div>
    </motion.div>
  );
}

/** Um confronto: fundo dividido na diagonal, clarão, VS batendo no meio. */
function CartaLuta({ luta, contando }: { luta: Luta; contando: boolean }) {
  return (
    <motion.div className="absolute inset-0" animate={{ x: [0, -10, 9, -6, 4, 0] }} transition={{ delay: 0.62, duration: 0.4 }}>
      {/* Fundo em duas cores com corte diagonal */}
      {/* Celular em pé: corte quase horizontal (lados empilhados); tela larga: diagonal */}
      {[
        ["sm:hidden", 168],
        ["hidden sm:block", 115],
      ].map(([cls, ang]) => (
        <motion.div
          key={cls}
          className={`absolute inset-0 ${cls}`}
          style={{ background: `linear-gradient(${ang}deg, ${AZUL} 0%, #1e3a8a 49.6%, #7f1d1d 50.4%, ${VERMELHO} 100%)` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        />
      ))}
      <div
        className="absolute inset-0 opacity-25"
        style={{ backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,.25) 0 2px, transparent 2px 22px)" }}
      />
      <div className="relative flex h-full flex-col sm:flex-row">
        <Lado l={luta.a} cor="#93c5fd" lado={-1} />
        <Lado l={luta.b} cor="#fca5a5" lado={1} />
      </div>
      {/* Clarão no choque */}
      <motion.div
        className="pointer-events-none absolute inset-0 bg-white"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.9, 0] }}
        transition={{ delay: 0.55, duration: 0.45, times: [0, 0.2, 1] }}
      />
      {/* VS */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        initial={{ scale: 4, rotate: -25, opacity: 0 }}
        animate={contando ? { scale: 0.5, rotate: -8, opacity: 0 } : { scale: 1, rotate: -8, opacity: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 420, damping: 13 }}
      >
        <span
          className="block text-7xl font-black italic text-amber-300 sm:text-8xl"
          style={{ WebkitTextStroke: "3px #7c2d12", textShadow: "0 0 30px #f59e0b, 0 6px 0 #451a03" }}
        >
          VS
        </span>
      </motion.div>
      <motion.p
        className="absolute left-0 right-0 top-[max(1rem,env(safe-area-inset-top))] text-center text-sm font-black uppercase tracking-[0.35em] text-white/90"
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        {FASE_LABEL[luta.fase]}
        {luta.grupo ? ` · Grupo ${luta.grupo}` : ""}
      </motion.p>
    </motion.div>
  );
}

/**
 * Abertura dos confrontos estilo "card de luta".
 * - jogador: o confronto dele + contagem 3·2·1·VALENDO!
 * - espectador/professor: todos os confrontos da rodada em sequência.
 */
export function VersusIntro({ lutas, contagem, onFim }: { lutas: Luta[]; contagem: boolean; onFim: () => void }) {
  const reduz = useReducedMotion();
  const porLuta = reduz ? 1200 : contagem ? 2300 : 2600;
  const [i, setI] = useState(0);
  const [conta, setConta] = useState<number | null>(null);
  // A tela recarrega a cada 2,5 s: o callback novo não pode reiniciar os timers
  const fim = useRef(onFim);
  fim.current = onFim;

  useEffect(() => {
    if (i < lutas.length - 1) {
      const t = setTimeout(() => setI((x) => x + 1), porLuta);
      return () => clearTimeout(t);
    }
    if (!contagem) {
      const t = setTimeout(() => fim.current(), porLuta);
      return () => clearTimeout(t);
    }
    // Contagem regressiva depois do VS
    const passos = [3, 2, 1, 0];
    const timers = passos.map((n, k) => setTimeout(() => setConta(n), porLuta + k * 700));
    timers.push(setTimeout(() => fim.current(), porLuta + passos.length * 700 + 300));
    return () => timers.forEach(clearTimeout);
  }, [i, lutas.length, contagem, porLuta]);

  const luta = lutas[i];
  if (!luta) return null;

  return (
    <div className="fixed inset-0 z-[80] overflow-hidden bg-black" role="dialog" aria-label="Início do confronto">
      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          className="absolute inset-0"
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.25 }}
        >
          <CartaLuta luta={luta} contando={conta != null} />
        </motion.div>
      </AnimatePresence>

      {lutas.length > 1 && (
        <p className="absolute bottom-16 left-0 right-0 text-center text-xs font-bold text-white/70">
          Confronto {i + 1} de {lutas.length}
        </p>
      )}

      <AnimatePresence>
        {conta != null && (
          <motion.div
            key={conta}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
            initial={{ scale: 2.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 18 }}
          >
            <span
              className={`font-black italic ${conta === 0 ? "text-6xl text-emerald-300" : "text-9xl text-white"}`}
              style={{ textShadow: "0 0 24px rgba(0,0,0,.6), 0 5px 0 rgba(0,0,0,.5)" }}
            >
              {conta === 0 ? "VALENDO!" : conta}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => fim.current()}
        className="absolute bottom-4 right-4 rounded-full bg-black/40 px-4 py-1.5 text-xs font-bold text-white/80 backdrop-blur hover:bg-black/60"
      >
        Pular ›
      </button>
    </div>
  );
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { GiPadlock } from "react-icons/gi";
import { Coins } from "@/lib/icons/game";
import { LojaPreview, RARIDADE_INFO } from "@/components/loja/LojaPreview";
import { ConteudoBauGrade } from "@/components/loja/LojaIcones";
import type { LojaItem } from "@/types/database";

export type EstadoItem = {
  possui: boolean;
  equipado: boolean;
  qtd: number;
  bloqueado: boolean;
  /** Área loja fechada para compra (só vitrine). */
  compraTravada?: boolean;
  requisito: string | null;
  requisitoOk: boolean;
  progresso: string | null;
};

const FUNDO_RARIDADE: Record<string, string> = {
  comum: "bg-[radial-gradient(circle_at_50%_40%,rgba(148,163,184,0.18),transparent_70%)]",
  raro: "bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.22),transparent_70%)]",
  epico: "bg-[radial-gradient(circle_at_50%_40%,rgba(232,121,249,0.25),transparent_70%)]",
  lendario: "bg-[radial-gradient(circle_at_50%_40%,rgba(251,191,36,0.3),transparent_70%)]",
};

export function Preco({ valor, className = "" }: { valor: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 font-black tabular-nums text-yellow-300 ${className}`}>
      <Coins size={15} className="shrink-0" />
      {valor.toLocaleString("pt-BR")}
    </span>
  );
}

/** Cartão compacto da grade da loja. Tocar abre o popup com os detalhes. */
export function LojaItemCard({ item, estado, onAbrir }: { item: LojaItem; estado: EstadoItem; onAbrir: () => void }) {
  const r = RARIDADE_INFO[item.raridade ?? "comum"];
  const banner = item.tipo === "banner";
  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border-2 bg-surface text-left transition-transform active:scale-[0.97] ${r.borda} ${
        estado.equipado ? "ring-2 ring-emerald-400/70" : ""
      }`}
    >
      <div className={`relative flex h-28 items-center justify-center ${banner ? "" : FUNDO_RARIDADE[item.raridade ?? "comum"]}`}>
        <div
          className={`flex items-center justify-center ${
            estado.bloqueado || (estado.compraTravada && !estado.possui && estado.qtd <= 0)
              ? "opacity-45 grayscale-[40%]"
              : ""
          }`}
        >
          <LojaPreview item={item} />
        </div>
        <span className={`absolute left-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide ${r.texto}`}>
          {r.rotulo}
        </span>
        {(estado.bloqueado || (estado.compraTravada && !estado.possui && estado.qtd <= 0)) && !estado.possui && estado.qtd <= 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-amber-300">
            <GiPadlock size={13} />
          </span>
        )}
        {estado.possui && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-emerald-500 px-1.5 py-0.5 text-[9px] font-black text-black">
            {estado.equipado ? "EM USO" : "SEU"}
          </span>
        )}
        {estado.qtd > 0 && (
          <span className="absolute right-1.5 top-1.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black">×{estado.qtd}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-2.5 pb-2.5 pt-2">
        <p className="line-clamp-1 text-[13px] font-bold leading-tight">{item.nome}</p>
        <div className="mt-auto flex items-center justify-between gap-1">
          {estado.possui ? (
            <span className={`text-[11px] font-bold ${estado.equipado ? "text-emerald-300" : "text-muted"}`}>
              {estado.equipado ? "✔ Equipado" : "Toque para equipar"}
            </span>
          ) : estado.bloqueado ? (
            <span className="text-[11px] font-bold text-amber-300">Mérito</span>
          ) : estado.compraTravada ? (
            <span className="text-[11px] font-bold text-amber-300">Em breve</span>
          ) : (
            <Preco valor={item.preco_moedas} className="text-[13px]" />
          )}
        </div>
      </div>
    </button>
  );
}

/** Popup (folha de baixo no celular) com o item grande, descrição, requisito, conteúdo do baú e ações. */
export function LojaItemSheet({
  item,
  estado,
  erro,
  nomeBoost,
  onFechar,
  children,
}: {
  item: LojaItem | null;
  estado: EstadoItem | null;
  erro?: string | null;
  nomeBoost: (slug: string) => string;
  onFechar: () => void;
  /** Botões de ação */
  children?: ReactNode;
}) {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);
  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [item]);
  if (!montado) return null;

  const r = item ? RARIDADE_INFO[item.raridade ?? "comum"] : null;

  return createPortal(
    <AnimatePresence>
      {item && estado && r && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Fechar" className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={onFechar} />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className={`relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border-2 bg-surface-elevated shadow-2xl sm:max-w-md sm:rounded-3xl ${r.borda}`}
          >
            <div className={`relative flex h-44 shrink-0 items-center justify-center ${item.tipo === "banner" ? "" : FUNDO_RARIDADE[item.raridade ?? "comum"]}`}>
              <LojaPreview item={item} tamanho="grande" />
              <button type="button" onClick={onFechar} aria-label="Fechar" className="absolute right-3 top-3 rounded-full bg-black/60 p-1.5 text-white">
                <X size={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-6 pt-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-[10px] font-black uppercase tracking-wider ${r.texto}`}>{r.rotulo}</p>
                  <h2 className="text-xl font-black leading-tight">{item.nome}</h2>
                </div>
                {!estado.possui && <Preco valor={item.preco_moedas} className="mt-3 text-lg" />}
              </div>
              <p className="text-sm text-muted">{item.descricao}</p>

              {estado.compraTravada && !estado.possui && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-400/10 px-3 py-2.5 text-xs font-semibold text-amber-300">
                  <GiPadlock size={16} className="mt-px shrink-0" />
                  <span>
                    Você pode olhar este item. As compras da loja ainda não estão
                    liberadas para a sua conta.
                  </span>
                </div>
              )}

              {estado.requisito && !estado.possui && (
                <div className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold ${estado.requisitoOk ? "bg-emerald-500/10 text-emerald-300" : "bg-amber-400/10 text-amber-300"}`}>
                  {estado.requisitoOk ? <span>✔</span> : <GiPadlock size={16} className="mt-px shrink-0" />}
                  <span>
                    {estado.requisitoOk ? "Você já conquistou: " : "Só pode comprar quem conquistou: "}
                    {estado.requisito}
                    {!estado.requisitoOk && estado.progresso ? ` (${estado.progresso})` : ""}
                  </span>
                </div>
              )}

              {item.tipo === "bau" && (
                <div className="space-y-2">
                  <p className="text-xs font-black uppercase tracking-wide text-muted">O que pode vir</p>
                  <ConteudoBauGrade item={item} nomeBoost={nomeBoost} />
                </div>
              )}

              {estado.qtd > 0 && <p className="text-xs font-bold text-amber-300">Você tem {estado.qtd} guardado{estado.qtd > 1 ? "s" : ""} na mochila.</p>}
              {erro && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{erro}</p>}

              <div className="flex flex-col gap-2 pt-1">{children}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

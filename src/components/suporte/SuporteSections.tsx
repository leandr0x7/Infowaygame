"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Mail, MessageCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import {
  AJUDA_RAPIDA,
  FAQ_ITENS,
  IDEIAS_SISTEMA,
  CATEGORIA_LABEL,
  CATEGORIA_ICONE,
  STATUS_LABEL,
  type SugestaoCategoria,
} from "@/lib/data/suporte";
import { bounceIn, staggerContainer } from "@/lib/motion/presets";

const FILTROS: Array<SugestaoCategoria | "todos"> = [
  "todos",
  "animacoes",
  "avatares",
  "competicao",
  "assuntos",
  "social",
  "geral",
];

function FaqAccordion() {
  const [aberto, setAberto] = useState<number | null>(0);

  return (
    <div id="faq" className="space-y-2">
      {FAQ_ITENS.map((item, i) => {
        const open = aberto === i;
        return (
          <Card key={item.pergunta} className="p-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setAberto(open ? null : i)}
              className="flex w-full items-center justify-between gap-3 p-4 text-left"
            >
              <span className="font-semibold text-sm">{item.pergunta}</span>
              <ChevronDown
                size={18}
                className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
              />
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <p className="px-4 pb-4 text-sm text-muted leading-relaxed">
                    {item.resposta}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        );
      })}
    </div>
  );
}

export function AjudaRapidaGrid() {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 gap-3"
    >
      {AJUDA_RAPIDA.map((item) => (
        <motion.div key={item.titulo} variants={bounceIn}>
          <Link href={item.href ?? "#faq"}>
            <Card className="h-full hover:border-accent/40 transition-colors">
              <span className="text-2xl">{item.icone}</span>
              <p className="font-semibold text-sm mt-2">{item.titulo}</p>
              <p className="text-xs text-muted mt-1 leading-snug">
                {item.descricao}
              </p>
            </Card>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}

export function IdeiasRoadmap() {
  const [filtro, setFiltro] = useState<SugestaoCategoria | "todos">("todos");

  const itens =
    filtro === "todos"
      ? IDEIAS_SISTEMA
      : IDEIAS_SISTEMA.filter((i) => i.categoria === filtro);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-bold text-lg">Ideias para o sistema</h2>
        <p className="text-sm text-muted mt-1">
          Sugestões em estudo pela equipe — animações, avatares, competições e novos assuntos.
        </p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
        {FILTROS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFiltro(f)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              filtro === f
                ? "bg-accent text-white"
                : "bg-surface-elevated border border-surface-border text-muted"
            }`}
          >
            {f === "todos" ? "Todas" : CATEGORIA_LABEL[f]}
          </button>
        ))}
      </div>

      <motion.div
        layout
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        {itens.map((ideia) => (
          <motion.div
            key={ideia.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="h-full space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xl">
                  {CATEGORIA_ICONE[ideia.categoria]}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                    ideia.status === "planejado"
                      ? "bg-green-500/15 text-green-400"
                      : ideia.status === "em_analise"
                        ? "bg-yellow-500/15 text-yellow-400"
                        : "bg-surface-border text-muted"
                  }`}
                >
                  {STATUS_LABEL[ideia.status]}
                </span>
              </div>
              <p className="font-semibold text-sm">{ideia.titulo}</p>
              <p className="text-xs text-muted leading-relaxed">
                {ideia.descricao}
              </p>
              <p className="text-[10px] text-muted pt-1">
                {CATEGORIA_LABEL[ideia.categoria]}
              </p>
            </Card>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

export function ContatoSuporte() {
  return (
    <Card className="space-y-4">
      <h2 className="font-bold text-lg">Fale conosco</h2>
      <p className="text-sm text-muted">
        Problemas técnicos, dúvidas sobre a turma ou sugestões urgentes — entre em contato com seu professor ou use os canais abaixo.
      </p>
      <div className="space-y-3">
        <a
          href="mailto:suporte@infoway.pro?subject=Infoway%20Pro%20-%20Suporte"
          className="flex items-center gap-3 rounded-xl border border-surface-border p-3 hover:border-accent/40 transition-colors"
        >
          <Mail size={20} className="text-accent shrink-0" />
          <div>
            <p className="font-semibold text-sm">E-mail</p>
            <p className="text-xs text-muted">suporte@infoway.pro</p>
          </div>
        </a>
        <Link
          href="#enviar-sugestao"
          className="flex items-center gap-3 rounded-xl border border-surface-border p-3 hover:border-accent/40 transition-colors"
        >
          <MessageCircle size={20} className="text-accent shrink-0" />
          <div>
            <p className="font-semibold text-sm">Formulário de sugestões</p>
            <p className="text-xs text-muted">Envie ideias direto pelo app</p>
          </div>
        </Link>
      </div>
      <p className="text-xs text-muted border-t border-surface-border pt-3">
        Horário de resposta: dias úteis, em até 48 h. Para bugs críticos, avise seu professor na aula.
      </p>
    </Card>
  );
}

export function FaqSection() {
  return (
    <div className="space-y-3">
      <div id="faq-aprender" className="scroll-mt-4">
        <h2 className="font-bold text-lg">Perguntas frequentes</h2>
        <p className="text-sm text-muted mt-1">
          Respostas rápidas sobre Aprender, Arena, amigos e conta.
        </p>
      </div>
      <FaqAccordion />
    </div>
  );
}

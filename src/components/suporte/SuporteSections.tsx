"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, MessageCircle } from "@/lib/icons/game";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { AJUDA_RAPIDA, FAQ_ITENS } from "@/lib/data/suporte";
import { bounceIn, staggerContainer } from "@/lib/motion/presets";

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

export function ContatoSuporte() {
  return (
    <Card className="space-y-4">
      <h2 className="font-bold text-lg">Fale conosco</h2>
      <p className="text-sm text-muted">
        Dúvidas sobre a turma ou problemas urgentes — fale com seu professor ou use os canais abaixo.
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
          href="#enviar-ideia"
          className="flex items-center gap-3 rounded-xl border border-surface-border p-3 hover:border-accent/40 transition-colors"
        >
          <MessageCircle size={20} className="text-accent shrink-0" />
          <div>
            <p className="font-semibold text-sm">Formulários no app</p>
            <p className="text-xs text-muted">Ideias e feedback no topo desta página</p>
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

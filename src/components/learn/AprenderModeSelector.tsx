"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookCover, ClipboardList, Lock, Swords } from "@/lib/icons/game";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { springBounce } from "@/lib/motion/presets";
import { useAreaBloqueada } from "@/hooks/useAreasApp";
import { ArteComputador, ArteTrilhas } from "@/components/learn/AprenderArte";
import { ArteCurso } from "@/components/cursos/ArteCurso";
import { useCurso } from "@/hooks/useCurso";

export type ModoAprender = "trilhas" | "computador";

/** Cartão de modo do Aprender com arte, título de jogo e botão. */
function CartaoAprender({
  href,
  arte,
  borda,
  sombra,
  delay,
  bloqueado,
  children,
}: {
  href: string;
  arte: ReactNode;
  borda: string;
  sombra: string;
  delay: number;
  bloqueado?: boolean;
  children: ReactNode;
}) {
  const classe = `group relative block overflow-hidden rounded-2xl border ${borda} ${
    bloqueado ? "cursor-not-allowed opacity-60 grayscale-[0.5]" : `${sombra} transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]`
  }`;
  const conteudo = (
    <>
      {arte}
      {children}
    </>
  );
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, ...springBounce }}>
      {bloqueado ? (
        <div className={classe} aria-disabled="true" title="Temporariamente bloqueado">
          {conteudo}
        </div>
      ) : (
        <Link href={href} className={classe}>
          {conteudo}
        </Link>
      )}
    </motion.div>
  );
}

export function AprenderModeSelector() {
  const computadorBloqueado = useAreaBloqueada("computador_online");
  const { curso } = useCurso();
  const info = curso.areasInformatica;

  return (
    <div className="space-y-3">
      <CartaoAprender
        href="/aprender/trilhas"
        arte={info ? <ArteTrilhas /> : <ArteCurso curso={curso} />}
        borda={info ? "border-white/10 border-l-4 border-l-lime-500" : "border-white/10 border-l-4 border-l-accent"}
        sombra="shadow-[0_8px_20px_-12px_rgba(0,0,0,0.8)]"
        delay={0}
      >
        <div
          className={`relative flex min-h-[10.5rem] flex-col justify-between p-4 ${
            info ? "bg-gradient-to-r from-[var(--fundo-card)] via-[var(--fundo-card)]/70 to-transparent" : ""
          }`}
        >
          <p
            className={`text-[10px] font-black uppercase tracking-widest ${info ? "text-lime-300/90" : ""}`}
            style={info ? undefined : { color: curso.destaque }}
          >
            {info ? "Módulo principal · 7 trilhas + Concurso" : `Curso de ${curso.nome}`}
          </p>
          <div>
            <p className="font-game texto-jogo text-[1.9rem] uppercase leading-none text-white">Trilhas</p>
            <p className="mt-1 max-w-[12rem] text-xs font-semibold text-white/80">{curso.lema}</p>
          </div>
          <span
            className="botao-jogar botao-jogar--verde w-fit"
            style={info ? undefined : { background: `linear-gradient(180deg, ${curso.destaque}, ${curso.cor})`, borderBottomColor: curso.corHover }}
          >
            ▶ Estudar
          </span>
        </div>
      </CartaoAprender>

      {info && <CartaoAprender
        href="/aprender/computador"
        arte={<ArteComputador />}
        borda="border-white/10 border-l-4 border-l-sky-500"
        sombra="shadow-[0_8px_20px_-12px_rgba(0,0,0,0.8)]"
        delay={0.07}
        bloqueado={computadorBloqueado}
      >
        <div className="relative flex min-h-[9rem] flex-col justify-between bg-gradient-to-r from-[var(--fundo-card)] via-[var(--fundo-card)]/70 to-transparent p-4">
          {computadorBloqueado ? (
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-white/80">
              <Lock size={11} /> Em breve
            </span>
          ) : (
            <p className="text-[10px] font-black uppercase tracking-widest text-sky-300/90">
              Prática guiada · Simulador
            </p>
          )}
          <div>
            <p className="font-game texto-jogo text-[1.9rem] uppercase leading-none text-white">Computador</p>
            <p className="mt-1 max-w-[12rem] text-xs font-semibold text-white/80">Pratique no simulador e no Word Online</p>
          </div>
          {!computadorBloqueado && (
            <span className="botao-jogar w-fit !text-white" style={{ background: "linear-gradient(180deg,#7dd3fc,#2563eb)", borderBottomColor: "#1e3a8a" }}>
              ▶ Praticar
            </span>
          )}
        </div>
      </CartaoAprender>}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, ...springBounce }}
        className="grid grid-cols-2 gap-3 pt-1"
      >
        {[
          { href: "/atividades/material", Icone: BookCover, titulo: "Material digital", sub: "Apostilas e links por assunto", tag: "Consulta", cor: "#38bdf8" },
          { href: "/atividades/lista", Icone: ClipboardList, titulo: "Atividades", sub: "Exercícios por módulo e aula", tag: "Exercícios", cor: "#a78bfa" },
        ].map(({ href, Icone, titulo, sub, tag, cor }) => (
          <Link
            key={href}
            href={href}
            className="relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-surface-border bg-[var(--fundo-card)] p-4 transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
            style={{ borderTopColor: cor, borderTopWidth: 3 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl ring-1 ring-surface-border" style={{ background: `${cor}1f` }}>
                <Icone size={20} style={{ color: cor }} />
              </div>
              <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: cor }}>{tag}</span>
            </div>
            <div>
              <p className="font-game text-base uppercase leading-tight text-foreground">{titulo}</p>
              <p className="mt-1 text-[11px] leading-snug text-muted">{sub}</p>
            </div>
            <span className="text-xs font-bold text-muted">Abrir →</span>
          </Link>
        ))}
      </motion.div>

      {/* Atalho discreto para quem quer competir e não acha a Arena */}
      <Link
        href="/pratica/competicao"
        className="mx-auto flex w-fit items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-muted ring-1 ring-surface-border transition-colors hover:bg-surface-elevated hover:text-foreground"
      >
        <Swords size={14} className="text-amber-400" />
        Quero competir
        <span aria-hidden>→</span>
      </Link>
    </div>
  );
}

export function AprenderBackLink({
  label = "Voltar ao Aprender",
  href = "/aprender",
  confirmLeave = false,
  confirmMessage = "Sair da lição agora? Seu progresso parcial fica salvo para retomar depois.",
}: {
  label?: string;
  href?: string;
  confirmLeave?: boolean;
  confirmMessage?: string;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const className =
    "inline-flex items-center gap-1.5 min-w-[10rem] py-3 pr-8 text-sm text-muted hover:text-accent transition-colors";

  if (confirmLeave) {
    return (
      <>
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          className={className}
        >
          ← {label}
        </button>
        <ConfirmDialog
          open={confirmOpen}
          message={confirmMessage}
          confirmLabel="Sair"
          cancelLabel="Continuar lição"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            router.push(href);
          }}
        />
      </>
    );
  }

  return (
    <Link href={href} className={className}>
      ← {label}
    </Link>
  );
}

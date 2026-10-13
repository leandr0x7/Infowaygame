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
  const classe = `group relative block overflow-hidden rounded-3xl border-2 ${borda} ${
    bloqueado ? "cursor-not-allowed opacity-60 grayscale-[0.5]" : `${sombra} transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]`
  }`;
  const conteudo = (
    <>
      {arte}
      {!bloqueado && (
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          aria-hidden
          style={{
            background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.16) 50%, transparent 60%)",
            backgroundSize: "200% 100%",
            animation: "arena-shimmer 3s ease-in-out infinite",
          }}
        />
      )}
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

  return (
    <div className="space-y-3">
      <CartaoAprender
        href="/aprender/trilhas"
        arte={<ArteTrilhas />}
        borda="border-lime-400/60"
        sombra="shadow-[0_10px_28px_-10px_rgba(132,204,22,0.7)]"
        delay={0}
      >
        <div className="relative flex min-h-[10.5rem] flex-col justify-between bg-gradient-to-r from-black/70 via-black/35 to-transparent p-4">
          <p className="text-[10px] font-black uppercase tracking-widest text-lime-200">
            7 trilhas + Concurso
          </p>
          <div>
            <p className="font-game texto-jogo text-[2.1rem] uppercase italic leading-none text-white">Trilhas</p>
            <p className="mt-1 max-w-[12rem] text-xs font-semibold text-white/80">Lições em sequência, do básico ao avançado</p>
          </div>
          <span className="botao-jogar botao-jogar--verde w-fit">▶ Estudar</span>
        </div>
      </CartaoAprender>

      <CartaoAprender
        href="/aprender/computador"
        arte={<ArteComputador />}
        borda="border-sky-400/60"
        sombra="shadow-[0_10px_28px_-10px_rgba(56,189,248,0.7)]"
        delay={0.07}
        bloqueado={computadorBloqueado}
      >
        <div className="relative flex min-h-[9rem] flex-col justify-between bg-gradient-to-r from-black/70 via-black/35 to-transparent p-4">
          {computadorBloqueado ? (
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-white/80">
              <Lock size={11} /> Em breve
            </span>
          ) : (
            <p className="text-[10px] font-black uppercase tracking-widest text-sky-200">
              Simulador
            </p>
          )}
          <div>
            <p className="font-game texto-jogo text-[1.9rem] uppercase italic leading-none text-white">Computador</p>
            <p className="mt-1 max-w-[12rem] text-xs font-semibold text-white/80">Pratique no simulador e no Word Online</p>
          </div>
          {!computadorBloqueado && (
            <span className="botao-jogar w-fit !text-white" style={{ background: "linear-gradient(180deg,#7dd3fc,#2563eb)", borderBottomColor: "#1e3a8a" }}>
              ▶ Praticar
            </span>
          )}
        </div>
      </CartaoAprender>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, ...springBounce }}
        className="grid gap-3 pt-1"
      >
        <Link
          href="/atividades/material"
          className="flex items-center gap-4 rounded-2xl border-2 border-surface-border bg-surface-elevated p-4 transition-colors hover:border-sky-400/40 active:scale-[0.99]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-500/15 ring-2 ring-sky-400/30">
            <BookCover size={24} className="text-sky-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold">Material digital</p>
            <p className="mt-0.5 text-xs text-muted">Apostilas e links por assunto</p>
          </div>
        </Link>

        <Link
          href="/atividades/lista"
          className="flex items-center gap-4 rounded-2xl border-2 border-surface-border bg-surface-elevated p-4 transition-colors hover:border-accent/40 active:scale-[0.99]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent/15 ring-2 ring-accent/30">
            <ClipboardList size={24} className="text-accent" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold">Atividades</p>
            <p className="mt-0.5 text-xs text-muted">Exercícios da apostila por módulo e aula</p>
          </div>
        </Link>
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

"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { MessageCircle, Swords } from "@/lib/icons/game";
import { buildAmigosChatUrl } from "@/lib/social/chat-url";
import { Card } from "@/components/ui/Card";
import { getPatente } from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { AVATAR_FACE_CLASS, isRemoteAvatarUrl } from "@/lib/avatars";
import {
  DUELO_NIVEIS,
  trilhasDueloDisponiveis,
  type DueloNivelFiltro,
  type TrilhaDueloOption,
} from "@/types/arena-duelo";
import { useFase1Unlock } from "@/hooks/useFase1Unlock";
import type { AmigoComRanking, TrilhaDueloSlug } from "@/types/arena-duelo";
import { profilePublicName } from "@/lib/profile/display-name";
import { feedbackSpring } from "@/lib/motion/presets";
import { OnlineStatusDot } from "@/components/social/OnlineStatusDot";
import {
  isTeacherAccount,
  TeacherVerifiedBadge,
} from "@/components/profile/TeacherVerifiedBadge";

interface DesafiarPopoverProps {
  amigo: AmigoComRanking;
  onDesafiar: (
    amigoId: string,
    amigoNome: string,
    slug: TrilhaDueloSlug,
    nome: string,
    dificuldade: DueloNivelFiltro
  ) => void | Promise<void>;
  disabled?: boolean;
}

export function DesafiarPopover({ amigo, onDesafiar, disabled }: DesafiarPopoverProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [passo, setPasso] = useState<"assunto" | "nivel">("assunto");
  const [trilhaSel, setTrilhaSel] = useState<TrilhaDueloOption | null>(null);
  const { unlocked: fase1Ok } = useFase1Unlock();
  const trilhas = trilhasDueloDisponiveis(fase1Ok);
  const amigoNome = profilePublicName(amigo);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function fechar() {
    setOpen(false);
    setPasso("assunto");
    setTrilhaSel(null);
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setPasso("assunto");
          setTrilhaSel(null);
          setOpen(true);
        }}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent/15 border border-accent/40 py-2 text-sm font-semibold text-accent hover:bg-accent/25 disabled:opacity-50"
      >
        <Swords size={14} />
        Desafiar
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <button
                  type="button"
                  className="absolute inset-0 bg-black/50"
                  onClick={fechar}
                  aria-label="Fechar"
                />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="desafiar-assunto-title"
                  initial={{ opacity: 0, y: 24, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.98 }}
                  transition={feedbackSpring}
                  className="relative z-10 flex w-full max-h-[min(85vh,32rem)] shrink-0 flex-col rounded-t-3xl border border-surface-border bg-surface-elevated shadow-2xl sm:max-w-md sm:rounded-2xl"
                >
                  <div className="mx-auto mt-3 h-1 w-12 shrink-0 rounded-full bg-surface-border sm:hidden" />
                  <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4 sm:pt-5">
                    <div className="min-w-0">
                      <p
                        id="desafiar-assunto-title"
                        className="text-base font-bold text-foreground"
                      >
                        {passo === "assunto"
                          ? "Escolha o assunto"
                          : "Escolha o nível"}
                      </p>
                      <p className="mt-0.5 text-sm text-muted truncate">
                        {passo === "assunto"
                          ? `Duelo com ${amigoNome}`
                          : `${trilhaSel?.icone ?? ""} ${trilhaSel?.nome ?? ""} · ${amigoNome}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={fechar}
                      className="shrink-0 rounded-full p-1.5 text-muted hover:bg-background hover:text-foreground"
                      aria-label="Fechar"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 sm:pb-4">
                    {passo === "assunto" ? (
                      <div className="grid grid-cols-1 gap-1">
                        {trilhas.map((t) => (
                          <button
                            key={t.slug}
                            type="button"
                            onClick={() => {
                              setTrilhaSel(t);
                              setPasso("nivel");
                            }}
                            className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm hover:bg-accent/10 active:bg-accent/15"
                          >
                            <span className="shrink-0 text-lg leading-none">
                              {t.icone}
                            </span>
                            <span className="min-w-0 flex-1 font-medium leading-snug break-words">
                              {t.nome}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => setPasso("assunto")}
                          className="px-1 text-xs font-medium text-accent"
                        >
                          ← Trocar assunto
                        </button>
                        <div className="grid grid-cols-1 gap-1">
                          {DUELO_NIVEIS.map((n) => (
                            <button
                              key={n.key}
                              type="button"
                              onClick={() => {
                                if (!trilhaSel) return;
                                void onDesafiar(
                                  amigo.id,
                                  amigoNome,
                                  trilhaSel.slug,
                                  trilhaSel.nome,
                                  n.key
                                );
                                fechar();
                              }}
                              className="flex min-h-12 flex-col items-start justify-center gap-0.5 rounded-xl px-3 py-3 text-left hover:bg-accent/10 active:bg-accent/15"
                            >
                              <span className="text-sm font-semibold">{n.label}</span>
                              <span className="text-xs text-muted">{n.desc}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

interface AmigosGridProps {
  amigos: AmigoComRanking[];
  onDesafiar: (
    amigoId: string,
    amigoNome: string,
    slug: TrilhaDueloSlug,
    nome: string,
    dificuldade: DueloNivelFiltro
  ) => void | Promise<void>;
  conviteEnviadoPara?: string | null;
  /** Após ~3s, Desafiar volta a ficar clicável mesmo com convite pendente */
  podeReenviarConvite?: boolean;
  onCancelarConvite?: () => void | Promise<void>;
  loading?: boolean;
  /** Desabilita Desafiar (ex.: lobby Realtime ainda conectando) */
  desafiarDisabled?: boolean;
}

export function AmigosGrid({
  amigos,
  onDesafiar,
  conviteEnviadoPara,
  podeReenviarConvite,
  onCancelarConvite,
  loading,
  desafiarDisabled,
}: AmigosGridProps) {
  if (loading) {
    return <p className="text-sm text-muted text-center py-6">Carregando amigos...</p>;
  }

  if (amigos.length === 0) {
    return (
      <Card className="py-8 text-center">
        <p className="text-sm text-muted">
          Nenhum amigo ainda. Adicione colegas pelo ID (ex.: INFO-0001)!
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {amigos.map((amigo) => {
        const patente = getPatente(amigo.pontos_temporada);
        const initial = (amigo.username || "A").charAt(0).toUpperCase();
        const aguardando = conviteEnviadoPara === amigo.id;
        const bloquearDesafiar =
          desafiarDisabled || (aguardando && !podeReenviarConvite);
        const amigoNome = profilePublicName(amigo);

        return (
        <Card
          key={amigo.id}
          className={`flex flex-col gap-3 border ${patente.borderClass} ${patente.cardClass}`}
        >
          <Link
            href={`/perfil/${amigo.username}`}
            className="flex items-center gap-3 rounded-lg -m-1 p-1 hover:bg-surface-elevated/80 transition-colors"
          >
            {amigo.avatar_url ? (
              <div className="relative h-11 w-11 rounded-full overflow-hidden border border-surface-border shrink-0">
                <Image
                  src={amigo.avatar_url}
                  alt=""
                  fill
                  className={AVATAR_FACE_CLASS}
                  unoptimized={isRemoteAvatarUrl(amigo.avatar_url)}
                />
              </div>
            ) : (
              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-accent/60 to-accent/30 flex items-center justify-center text-lg font-bold shrink-0">
                {initial}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="font-semibold truncate">{amigoNome}</p>
                {isTeacherAccount(amigo.role) ? (
                  <TeacherVerifiedBadge size={16} />
                ) : null}
                <OnlineStatusDot online={amigo.online} />
              </div>
              <p className={`text-xs ${patente.textClass}`}>Patente {patente.nome}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted">
            <PatenteIcon patente={patente} size="sm" />
            <span className="font-semibold text-foreground tabular-nums">
              {amigo.pontos_temporada} PA
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={buildAmigosChatUrl(amigo.username)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-surface-border bg-surface-elevated py-2 text-sm font-semibold text-foreground hover:bg-surface-elevated/80"
            >
              <MessageCircle size={14} />
              Mensagem
            </Link>
            <DesafiarPopover
              amigo={amigo}
              onDesafiar={onDesafiar}
              disabled={bloquearDesafiar}
            />
          </div>
          {aguardando && (
            <div className="flex flex-col items-center gap-2">
              <p className="text-center text-xs text-accent">
                {podeReenviarConvite
                  ? "Pode enviar outro convite"
                  : "Convite enviado..."}
              </p>
              {onCancelarConvite && (
                <button
                  type="button"
                  onClick={() => void onCancelarConvite()}
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/20"
                >
                  Cancelar envio
                </button>
              )}
            </div>
          )}
        </Card>
        );
      })}
    </div>
  );
}

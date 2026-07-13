"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Swords, Trophy } from "@/lib/icons/game";
import { buildAmigosChatUrl } from "@/lib/social/chat-url";
import { Card } from "@/components/ui/Card";
import { getPatente } from "@/lib/gamification/patentes";
import { isRemoteAvatarUrl } from "@/lib/avatars";
import { trilhasDueloDisponiveis } from "@/types/arena-duelo";
import { useFase1Unlock } from "@/hooks/useFase1Unlock";
import type { AmigoComRanking, TrilhaDueloSlug } from "@/types/arena-duelo";
import { profilePublicName } from "@/lib/profile/display-name";
import { feedbackSpring } from "@/lib/motion/presets";
import { OnlineStatusDot } from "@/components/social/OnlineStatusDot";

interface DesafiarPopoverProps {
  amigo: AmigoComRanking;
  onDesafiar: (amigoId: string, amigoNome: string, slug: TrilhaDueloSlug, nome: string) => void;
  disabled?: boolean;
}

export function DesafiarPopover({ amigo, onDesafiar, disabled }: DesafiarPopoverProps) {
  const [open, setOpen] = useState(false);
  const { unlocked: fase1Ok } = useFase1Unlock();
  const trilhas = trilhasDueloDisponiveis(fase1Ok);

  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent/15 border border-accent/40 py-2 text-sm font-semibold text-accent hover:bg-accent/25 disabled:opacity-50"
      >
        <Swords size={14} />
        Desafiar
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 8 }}
              transition={feedbackSpring}
              className="absolute bottom-full left-0 right-0 z-50 mb-2 rounded-xl border border-surface-border bg-surface-elevated p-2 shadow-xl"
            >
              <p className="mb-2 px-2 text-xs font-medium text-muted">Escolha o assunto</p>
              <div className="grid grid-cols-1 gap-1 max-h-48 overflow-y-auto">
                {trilhas.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => {
                      onDesafiar(amigo.id, profilePublicName(amigo), t.slug, t.nome);
                      setOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-accent/10"
                  >
                    <span>{t.icone}</span>
                    <span className="font-medium">{t.nome}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

interface AmigosGridProps {
  amigos: AmigoComRanking[];
  onDesafiar: (amigoId: string, amigoNome: string, slug: TrilhaDueloSlug, nome: string) => void;
  conviteEnviadoPara?: string | null;
  loading?: boolean;
}

export function AmigosGrid({
  amigos,
  onDesafiar,
  conviteEnviadoPara,
  loading,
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
                  className="object-cover"
                  unoptimized={isRemoteAvatarUrl(amigo.avatar_url)}
                />
              </div>
            ) : (
              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-accent/60 to-accent/30 flex items-center justify-center text-lg font-bold shrink-0">
                {initial}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold truncate">{profilePublicName(amigo)}</p>
                <OnlineStatusDot online={amigo.online} />
              </div>
              <p className={`text-xs ${patente.textClass}`}>Patente {patente.nome}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted">
            <Trophy size={12} className={patente.iconClass} />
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
              disabled={conviteEnviadoPara === amigo.id}
            />
          </div>
          {conviteEnviadoPara === amigo.id && (
            <p className="text-center text-xs text-accent">Convite enviado...</p>
          )}
        </Card>
        );
      })}
    </div>
  );
}

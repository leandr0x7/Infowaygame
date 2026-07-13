"use client";

import Image from "next/image";
import { isRemoteAvatarUrl } from "@/lib/avatars";
import { motion } from "framer-motion";
import {
  Flame,
  Zap,
  Award,
  GraduationCap,
  Share2,
  Star,
  Trophy,
  Medal,
  type AppIcon,
} from "@/lib/icons/game";
import { formatXp } from "@/lib/gamification/xp";
import { getPatente } from "@/lib/gamification/patentes";
import { PatenteBadge } from "@/components/gamification/PatenteBadge";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";
import { AvatarPicker } from "@/components/profile/AvatarPicker";
import { Card } from "@/components/ui/Card";
import { staggerContainer, bounceIn, fadeInUp, feedbackSpring } from "@/lib/motion/presets";
import type { Profile, Streak, ProgressoTrilha, Badge } from "@/types/database";
import type { TurmaDisplayInfo } from "@/lib/data/turma";
import { diasStreakAtivos } from "@/lib/gamification/streak";
import { profileDisplayName } from "@/lib/profile/display-name";
import { OnlineStatusDot } from "@/components/social/OnlineStatusDot";
import { onlineStatusLabel } from "@/lib/presence/online";

const BADGE_ICONS: Record<string, AppIcon> = {
  star: Star,
  flame: Flame,
  zap: Zap,
  trophy: Trophy,
  award: Award,
  medal: Medal,
  swords: Trophy,
  crown: Trophy,
  book: Award,
  users: Medal,
};

function BadgeIcon({ icone, className }: { icone: string; className?: string }) {
  const Icon = BADGE_ICONS[icone] ?? Medal;
  return <Icon size={22} className={className} />;
}

interface ProfileHeaderProps {
  profile: Profile;
  isOwn?: boolean;
  turmaLabel?: string;
  onAvatarChange?: (url: string) => void;
  /** Presença online (perfil de terceiros). */
  online?: boolean | null;
  lastSeenAt?: string | null;
  /** PA da temporada ativa — exibe ícone estático de patente (public/patentes). */
  pontosArena?: number;
  isTop3Global?: boolean;
}

function ProfileAvatar({
  profile,
  size = 96,
}: {
  profile: Profile;
  size?: number;
}) {
  const name = profileDisplayName(profile);
  const initial = name.charAt(0).toUpperCase();

  if (profile.avatar_url) {
    return (
      <div
        className="relative rounded-full overflow-hidden border-2 border-accent/40 bg-surface-elevated"
        style={{ width: size, height: size }}
      >
        <Image
          src={profile.avatar_url}
          alt={name}
          fill
          className="object-cover"
          unoptimized={isRemoteAvatarUrl(profile.avatar_url)}
        />
      </div>
    );
  }

  return (
    <div
      className="rounded-full bg-gradient-to-br from-accent to-accent/50 flex items-center justify-center font-bold"
      style={{ width: size, height: size, fontSize: size * 0.35 }}
    >
      {initial}
    </div>
  );
}

export function ProfileHeader({
  profile,
  isOwn,
  turmaLabel,
  onAvatarChange,
  online = null,
  lastSeenAt = null,
  pontosArena,
  isTop3Global = false,
}: ProfileHeaderProps) {
  const showPresence = !isOwn && online !== null;
  const patente =
    pontosArena != null ? getPatente(pontosArena, isTop3Global) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-3 py-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        className="relative"
      >
        <ProfileAvatar profile={profile} />
        {showPresence && (
          <span className="absolute bottom-0 right-0 ring-2 ring-background rounded-full">
            <OnlineStatusDot online={online ?? false} size="md" />
          </span>
        )}
        {patente && (
          <PatenteTrigger
            patente={patente}
            pontosAtuais={pontosArena}
            className="absolute -bottom-1 -left-1 flex h-9 w-9 items-center justify-center"
          >
            <PatenteIcon patente={patente} size="lg" />
          </PatenteTrigger>
        )}
      </motion.div>
      <div className="text-center">
        <h1 className="text-xl font-bold">{profileDisplayName(profile)}</h1>
        <p className="text-muted text-sm">@{profile.username}</p>
        {showPresence && (
          <p className="text-xs mt-1 text-muted">
            {onlineStatusLabel(lastSeenAt)}
          </p>
        )}
        {patente && pontosArena != null && (
          <div className="mt-2 flex justify-center">
            <PatenteBadge
              pontos={pontosArena}
              isTop3Global={isTop3Global}
              size="sm"
              showPoints
            />
          </div>
        )}
      </div>
      {turmaLabel && (
        <div className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-3 py-1 text-xs font-medium text-muted">
          <GraduationCap size={14} className="text-accent" />
          {turmaLabel}
        </div>
      )}
      {isOwn && onAvatarChange && (
        <AvatarPicker
          currentUrl={profile.avatar_url}
          onSaved={onAvatarChange}
        />
      )}
      {isOwn && !profile.bio && !onAvatarChange && (
        <button className="text-sm text-accent border border-accent/50 rounded-full px-4 py-1.5">
          + Adicionar Biografia
        </button>
      )}
      {profile.bio && (
        <p className="text-sm text-muted text-center max-w-xs">{profile.bio}</p>
      )}
    </motion.div>
  );
}

interface CodigoAlunoCardProps {
  codigo: string;
}

export function CodigoAlunoCard({ codigo }: CodigoAlunoCardProps) {
  async function compartilhar() {
    const texto = `Me adicione no Infoway Pro! Meu código: ${codigo}`;
    const url = typeof window !== "undefined" ? window.location.origin : "";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Infoway Pro — Código de amigo",
          text: texto,
          url,
        });
        return;
      } catch {
        /* usuário cancelou ou share indisponível */
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(`${texto}\n${url}`);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={feedbackSpring}
      className="mb-6"
    >
      <h2 className="text-lg font-bold mb-3">Código de amigo</h2>
      <Card className="flex flex-col items-center gap-3 py-5 bg-gradient-to-br from-accent/10 to-surface-elevated border-accent/30">
        <p className="text-2xl font-black tracking-widest text-accent">{codigo}</p>
        <p className="text-xs text-muted text-center px-4">
          Compartilhe para seus colegas te adicionarem na Arena
        </p>
        <button
          type="button"
          onClick={compartilhar}
          className="flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white"
        >
          <Share2 size={16} />
          Compartilhar código
        </button>
      </Card>
    </motion.div>
  );
}

interface ProfileTurmaInfoProps {
  profile: Profile;
  turmaInfo: TurmaDisplayInfo;
  isTeacher?: boolean;
}

export function ProfileTurmaInfo({
  profile,
  turmaInfo,
  isTeacher,
}: ProfileTurmaInfoProps) {
  if (isTeacher) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h2 className="text-lg font-bold mb-3">Informações</h2>
        <Card className="space-y-2 text-sm">
          <InfoRow label="Perfil" value="Professor" />
          <InfoRow label="Nome completo" value={profileDisplayName(profile)} />
          <InfoRow label="Usuário" value={`@${profile.username}`} />
          {turmaInfo.professor && (
            <InfoRow label="Professor" value={turmaInfo.professor} />
          )}
        </Card>
      </motion.div>
    );
  }

  const rows = [
    { label: "Nome completo", value: profileDisplayName(profile) },
    { label: "Usuário", value: `@${profile.username}` },
    { label: "Curso", value: turmaInfo.curso },
    { label: "Turma", value: turmaInfo.turmaLabel },
  ].filter((r) => r.value);

  if (rows.length <= 2) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <h2 className="text-lg font-bold mb-3">Matrícula</h2>
      <Card className="space-y-2 text-sm">
        {rows.map((r) => (
          <InfoRow key={r.label} label={r.label} value={r.value} />
        ))}
      </Card>
    </motion.div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}

interface StatsGridProps {
  streak: Streak | null;
  xpTotal: number;
  pontosArena?: number;
  isTop3Global?: boolean;
}

export function StatsGrid({
  streak,
  xpTotal,
  pontosArena = 0,
  isTop3Global = false,
}: StatsGridProps) {
  const patente = getPatente(pontosArena, isTop3Global);

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-3 gap-2 mb-6"
    >
      <motion.div variants={bounceIn}>
        <Card className="flex flex-col items-center py-3 text-center">
          <Flame size={20} className="text-orange-400 mb-1" />
          <span className="text-lg font-bold">{diasStreakAtivos(streak)}</span>
          <span className="text-[10px] text-muted uppercase">Foguinho</span>
        </Card>
      </motion.div>
      <motion.div variants={bounceIn}>
        <Card className="flex flex-col items-center py-3 text-center">
          <Zap size={20} className="text-yellow-400 mb-1" />
          <span className="text-lg font-bold">{formatXp(xpTotal)}</span>
          <span className="text-[10px] text-muted uppercase">XP</span>
        </Card>
      </motion.div>
      <motion.div variants={bounceIn}>
        <PatenteTrigger
          patente={patente}
          pontosAtuais={pontosArena}
          className="w-full"
        >
          <Card className="flex flex-col items-center py-3 text-center hover:border-accent/40 transition-colors">
            <PatenteIcon patente={patente} size="md" className="mb-1" />
            <span className={`text-sm font-bold leading-tight ${patente.textClass}`}>
              {patente.nome}
            </span>
            <span className="text-[10px] text-muted uppercase">Patente</span>
          </Card>
        </PatenteTrigger>
      </motion.div>
    </motion.div>
  );
}

interface CertListProps {
  trilhas: ProgressoTrilha[];
}

export function CertList({ trilhas }: CertListProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      <h2 className="text-lg font-bold mb-3">Certificados</h2>
      <div className="flex flex-col divide-y divide-surface-border">
        {trilhas.map((t) => (
          <motion.div
            key={t.trilha_id}
            variants={fadeInUp}
            className="flex items-center gap-4 py-4"
          >
            <div className="h-12 w-12 rounded-xl bg-surface-elevated border border-surface-border flex items-center justify-center">
              <Award size={20} className="text-muted" />
            </div>
            <div className="flex-1">
              <p className="font-medium">{t.trilha_nome}</p>
              <p className="text-xs text-muted">
                {t.licoes_concluidas}/{t.total_licoes} lições
              </p>
            </div>
            <div className="relative h-12 w-12">
              <svg className="h-12 w-12 -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="text-surface-border"
                />
                <motion.circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeDasharray={`${t.percentual} 100`}
                  className="text-accent"
                  initial={{ strokeDasharray: "0 100" }}
                  animate={{ strokeDasharray: `${t.percentual} 100` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-bold">
                {t.percentual}%
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export type BadgeDisplay = Badge & {
  desbloqueado: boolean;
  desbloqueado_em?: string | null;
};

interface BadgesListProps {
  badges: BadgeDisplay[];
  /** Total no catálogo (inclui bloqueadas não carregadas). */
  totalCount?: number;
}

export function BadgesList({ badges, totalCount }: BadgesListProps) {
  const desbloqueadas = badges.filter((b) => b.desbloqueado);
  const total = totalCount ?? badges.length;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="mt-8"
    >
      <div className="mb-3 flex items-end justify-between gap-2">
        <h2 className="text-lg font-bold">Conquistas</h2>
        <span className="text-xs text-muted tabular-nums">
          {desbloqueadas.length}/{total}
        </span>
      </div>
      <p className="text-xs text-muted mb-3">
        Mostrando só as medalhas que você já desbloqueou. Continue jogando para
        conquistar as demais.
      </p>
      {desbloqueadas.length === 0 ? (
        <Card className="py-6 text-center">
          <p className="text-sm text-muted">
            Nenhuma conquista ainda. Complete lições, ofensiva e Arena para
            desbloquear!
          </p>
          <p className="text-[10px] text-muted mt-2 tabular-nums">
            {total} conquistas disponíveis no jogo
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {desbloqueadas.map((b) => (
            <motion.div key={b.id} variants={fadeInUp}>
              <Card className="flex flex-col items-center gap-2 py-4 text-center border-accent/40 bg-accent/5">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/50 bg-accent/15 text-accent">
                  <BadgeIcon icone={b.icone} />
                </div>
                <p className="text-sm font-semibold leading-snug px-1">{b.nome}</p>
                {b.desbloqueado_em && (
                  <p className="text-[10px] text-muted">
                    {new Date(b.desbloqueado_em).toLocaleDateString("pt-BR")}
                  </p>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

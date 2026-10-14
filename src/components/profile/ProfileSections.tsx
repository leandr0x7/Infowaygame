"use client";

import { PerfilBanner } from "@/components/profile/banners/PerfilBanner";
import { MedalhaIcone } from "@/components/loja/LojaPreview";
import { MolduraAvatar, formaDaMoldura } from "@/components/loja/MolduraForma";
import { useState } from "react";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import {
  Coins,
  Flame,
  Zap,
  Award,
  GraduationCap,
  Share2,
  Star,
  Trophy,
  Medal,
  Lock,
  type AppIcon,
} from "@/lib/icons/game";
import { nivelConta } from "@/lib/gamification/xp";
import { NivelXpButton } from "@/components/gamification/NivelXpButton";
import { getPatente } from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";
import { EditProfileButton } from "@/components/profile/EditProfileSheet";
import { Card } from "@/components/ui/Card";
import { staggerContainer, bounceIn, fadeInUp, feedbackSpring } from "@/lib/motion/presets";
import type { Profile, Streak, ProgressoTrilha, Badge } from "@/types/database";
import type { TurmaDisplayInfo } from "@/lib/data/turma";
import { diasStreakAtivos, streakFlameState } from "@/lib/gamification/streak";
import { profileDisplayName } from "@/lib/profile/display-name";
import { OnlineStatusDot } from "@/components/social/OnlineStatusDot";
import { onlineStatusLabel } from "@/lib/presence/online";
import {
  hasVerifiedRoleBadge,
  VerifiedRoleBadge,
} from "@/components/profile/TeacherVerifiedBadge";
import { EmblemaMarcoBadge } from "@/components/profile/EmblemaMarcoBadge";
import { createClient } from "@/lib/supabase/client";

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
  onEditProfile?: () => void;
  /** Presença online (perfil de terceiros). */
  online?: boolean | null;
  lastSeenAt?: string | null;
  /** PA da temporada ativa — exibe ícone estático de patente (public/patentes). */
  pontosArena?: number;
  isTop3Global?: number | boolean | null;
  tagTexto?: string | null;
  tagTone?: string | null;
  molduraCssClass?: string | null;
  /** Banner, efeito do nome e medalha equipados (loja). */
  cosmeticos?: PerfilCosmeticos | null;
  /** Emblema de marco ativo ao lado do nome (1k / 10k / 20k). */
  emblemaMarco?: {
    nome: string;
    icone_path: string;
    slug?: string;
    concedido_em?: string | null;
    marco_em?: string | null;
  } | null;
}

export type PerfilCosmeticos = {
  bannerEstilo?: string | null;
  efeitoNome?: string | null;
  medalha?: Record<string, unknown> | null;
};

function tagToneClass(tone?: string | null) {
  switch (tone) {
    case "gold":
      return "bg-yellow-400/20 text-yellow-300 border-yellow-400/40";
    case "green":
      return "bg-[#58cc02]/20 text-[#58cc02] border-[#58cc02]/40";
    case "rose":
      return "bg-rose-400/20 text-rose-300 border-rose-400/40";
    case "orange":
      return "bg-orange-400/20 text-orange-300 border-orange-400/40";
    case "violet":
      return "bg-violet-400/20 text-violet-300 border-violet-400/40";
    case "sky":
      return "bg-sky-400/20 text-sky-300 border-sky-400/40";
    case "red":
      return "bg-red-500/20 text-red-300 border-red-500/40";
    case "white":
      return "bg-white/15 text-white border-white/50";
    default:
      return "bg-accent/15 text-accent border-accent/40";
  }
}

function ProfileAvatar({
  profile,
  size = 96,
  molduraCssClass,
  showVerifiedBadge = false,
}: {
  profile: Profile;
  size?: number;
  molduraCssClass?: string | null;
  showVerifiedBadge?: boolean;
}) {
  const name = profileDisplayName(profile);
  const initial = name.charAt(0).toUpperCase();
  const frame = molduraCssClass?.trim() || "border-2 border-accent/40";
  const formaMoldura = formaDaMoldura(molduraCssClass);
  const badgeSize = Math.max(22, Math.round(size * 0.26));

  const teacherBadge = showVerifiedBadge ? (
    <span
      className="absolute z-10"
      style={{
        left: -6,
        bottom: -2,
      }}
    >
      <VerifiedRoleBadge role={profile.role} size={badgeSize} labelSide="top" />
    </span>
  ) : null;

  if (formaMoldura) {
    return (
      <MolduraAvatar cssClass={molduraCssClass} size={size} innerClassName="bg-surface-elevated" extra={teacherBadge}>
        {profile.avatar_url ? (
          <AvatarImage src={profile.avatar_url} alt={name} fill className={AVATAR_FACE_CLASS} />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent to-accent/50 font-bold"
            style={{ fontSize: size * 0.35 }}
          >
            {initial}
          </div>
        )}
      </MolduraAvatar>
    );
  }

  if (profile.avatar_url) {
    return (
      <div className="relative" style={{ width: size, height: size }}>
        <div
          className={`relative h-full w-full overflow-hidden rounded-full bg-surface-elevated ${frame}`}
        >
          <AvatarImage
            src={profile.avatar_url}
            alt={name}
            fill
            className={AVATAR_FACE_CLASS}
          />
        </div>
        {teacherBadge}
      </div>
    );
  }

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div
        className={`flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent/50 font-bold ${frame}`}
        style={{ fontSize: size * 0.35 }}
      >
        {initial}
      </div>
      {teacherBadge}
    </div>
  );
}

const BIO_MAX_WORDS = 40;

function countBioWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function ProfileBioBlock({
  bio,
  isOwn,
  onBioChange,
}: {
  bio: string | null | undefined;
  isOwn?: boolean;
  onBioChange?: (bio: string | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(bio ?? "");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");
  const words = countBioWords(draft);
  const overLimit = words > BIO_MAX_WORDS;
  const canEdit = Boolean(isOwn && onBioChange);

  if (!bio && !canEdit) return null;

  async function salvar() {
    if (!onBioChange || overLimit) return;
    const next = draft.trim() || null;
    if (next && countBioWords(next) > BIO_MAX_WORDS) {
      setErro(`Máximo de ${BIO_MAX_WORDS} palavras.`);
      return;
    }
    setSaving(true);
    setErro("");
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaving(false);
      setErro("Faça login novamente.");
      return;
    }
    const { error } = await supabase
      .from("profiles")
      .update({ bio: next })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      setErro("Não foi possível salvar.");
      return;
    }
    onBioChange(next);
    setEditing(false);
  }

  if (editing && canEdit) {
    return (
      <div className="mx-auto mb-4 w-full max-w-sm rounded-2xl border border-surface-border bg-surface-elevated px-3 py-2.5">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          maxLength={280}
          placeholder="Escreva uma biografia curta…"
          className="w-full resize-none bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
          aria-label="Biografia"
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span
            className={`text-[10px] tabular-nums ${
              overLimit ? "font-bold text-red-400" : "text-muted"
            }`}
          >
            {words}/{BIO_MAX_WORDS} palavras
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setDraft(bio ?? "");
                setEditing(false);
                setErro("");
              }}
              className="rounded-full border border-surface-border px-3 py-1 text-[11px] font-semibold text-muted"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={saving || overLimit}
              onClick={() => void salvar()}
              className="rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-[11px] font-bold text-accent disabled:opacity-50"
            >
              {saving ? "…" : "Salvar"}
            </button>
          </div>
        </div>
        {erro ? <p className="mt-1 text-[10px] text-red-400">{erro}</p> : null}
      </div>
    );
  }

  if (bio) {
    return (
      <div className="mx-auto mb-4 flex w-full max-w-sm flex-col items-center gap-1.5">
        <div className="w-full rounded-2xl border border-surface-border bg-surface-elevated px-3 py-2 text-center text-sm leading-snug text-muted">
          {bio}
        </div>
        {canEdit ? (
          <button
            type="button"
            onClick={() => {
              setDraft(bio);
              setEditing(true);
            }}
            className="text-[11px] font-semibold text-accent"
          >
            Editar biografia
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mb-4 flex justify-center">
      <button
        type="button"
        onClick={() => {
          setDraft("");
          setEditing(true);
        }}
        className="rounded-full border border-accent/50 bg-accent/10 px-4 py-1.5 text-sm font-semibold text-accent"
      >
        + Adicionar biografia
      </button>
    </div>
  );
}

export function ProfileHeader({
  profile,
  isOwn,
  turmaLabel,
  onEditProfile,
  online = null,
  lastSeenAt = null,
  pontosArena,
  isTop3Global = false,
  tagTexto = null,
  tagTone = null,
  molduraCssClass = null,
  cosmeticos = null,
  emblemaMarco = null,
}: ProfileHeaderProps) {
  const showPresence = !isOwn && online !== null;
  const showVerified = hasVerifiedRoleBadge(profile.role);
  const patente =
    pontosArena != null ? getPatente(pontosArena, isTop3Global) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative flex flex-col items-center gap-3 pb-4"
    >
      {/* Banner no topo; a patente fica pequena no canto inferior esquerdo e nada mais fica por cima dele */}
      <div
        className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-surface-elevated to-background ${
          cosmeticos?.bannerEstilo?.startsWith("img:") ? "" : "h-36"
        }`}
      >
        {cosmeticos?.bannerEstilo && <PerfilBanner estilo={cosmeticos.bannerEstilo} inteiro />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
        {patente && pontosArena != null && (
          <PatenteTrigger
            patente={patente}
            pontosAtuais={pontosArena}
            className="absolute bottom-2 left-2 z-[2] flex items-center justify-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]"
          >
            <PatenteIcon patente={patente} size="sm" />
          </PatenteTrigger>
        )}
      </div>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        // A foto fica abaixo do banner; molduras com forma passam ~25% do avatar para fora, então afasta mais
        className={`relative ${formaDaMoldura(molduraCssClass) ? "mb-7 mt-8" : "mt-2"}`}
      >
        <ProfileAvatar
          profile={profile}
          molduraCssClass={molduraCssClass}
          showVerifiedBadge={showVerified}
        />
        {showPresence && (
          <span className="absolute bottom-0 right-0 rounded-full ring-2 ring-background">
            <OnlineStatusDot online={online ?? false} size="md" />
          </span>
        )}
      </motion.div>
      <div className="text-center">
        <h1 className="flex items-center justify-center gap-2 text-xl font-bold">
          <span className={cosmeticos?.efeitoNome ?? ""}>{profileDisplayName(profile)}</span>
          {cosmeticos?.medalha && <MedalhaIcone payload={cosmeticos.medalha} tamanho={26} />}
          {emblemaMarco ? (
            <EmblemaMarcoBadge emblema={emblemaMarco} size={18} labelSide="left" />
          ) : null}
        </h1>
        <p className="text-muted text-sm">@{profile.username}</p>
        {tagTexto && (
          <span
            className={`mt-1.5 inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tagToneClass(tagTone)}`}
          >
            {tagTexto}
          </span>
        )}
        {showPresence && (
          <p className="text-xs mt-1 text-muted">
            {onlineStatusLabel(lastSeenAt)}
          </p>
        )}
      </div>
      {turmaLabel && (
        <div className="flex items-center gap-1.5 rounded-full bg-surface-elevated border border-surface-border px-3 py-1 text-xs font-medium text-muted">
          <GraduationCap size={14} className="text-accent" />
          {turmaLabel}
        </div>
      )}
      {isOwn && onEditProfile && (
        <EditProfileButton onClick={onEditProfile} />
      )}
    </motion.div>
  );
}

interface CodigoAlunoCardProps {
  codigo: string;
  /** Se false, só exibe o ID (perfil de outra pessoa). */
  isOwn?: boolean;
}

export function CodigoAlunoCard({ codigo, isOwn = true }: CodigoAlunoCardProps) {
  async function compartilhar() {
    const texto = `Me adicione no Infoway Pro! Meu ID: ${codigo}`;
    const url = typeof window !== "undefined" ? window.location.origin : "";

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Infoway Pro — ID",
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

  async function copiar() {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(codigo);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={feedbackSpring}
      className="mb-6"
    >
      <h2 className="text-lg font-bold mb-3">ID</h2>
      <Card className="flex flex-col items-center gap-3 py-5 bg-gradient-to-br from-accent/10 to-surface-elevated border-accent/30">
        <p className="text-2xl font-black tracking-widest text-accent">{codigo}</p>
        <p className="text-xs text-muted text-center px-4">
          {isOwn
            ? "Compartilhe seu ID para colegas te adicionarem como amigo"
            : "Use este ID para adicionar esta pessoa como amigo"}
        </p>
        {isOwn ? (
          <button
            type="button"
            onClick={compartilhar}
            className="flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-white"
          >
            <Share2 size={16} />
            Compartilhar ID
          </button>
        ) : (
          <button
            type="button"
            onClick={copiar}
            className="flex items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-5 py-2 text-sm font-semibold text-accent"
          >
            Copiar ID
          </button>
        )}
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
      <h2 className="text-lg font-bold mb-3">Informações</h2>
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
  isTop3Global?: number | boolean | null;
}

export function StatsGrid({
  streak,
  xpTotal,
  pontosArena = 0,
  isTop3Global = false,
}: StatsGridProps) {
  const patente = getPatente(pontosArena, isTop3Global);
  const flames = streakFlameState(
    streak?.dias_consecutivos ?? streak?.semanas_consecutivas ?? 0,
    streak?.ultimo_dia_ativo,
    streak?.ultimo_gap_dias ?? 0
  );
  const ofensivaCount = flames.showBlue
    ? flames.diasSemEntrar
    : flames.showOrange
      ? diasStreakAtivos(streak)
      : 0;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="mb-6 grid grid-cols-3 gap-2"
    >
      <motion.div variants={bounceIn} className="min-w-0">
        <Card className="flex h-full flex-col items-center py-3 text-center">
          <Flame
            size={20}
            className={`mb-1 shrink-0 ${
              flames.showBlue
                ? "text-sky-400"
                : flames.showOrange
                  ? "text-orange-400"
                  : "text-muted"
            }`}
            fill={
              flames.showBlue
                ? "#38bdf8"
                : flames.showOrange
                  ? "#f97316"
                  : "none"
            }
          />
          <span
            className={`text-lg font-bold tabular-nums ${
              flames.showBlue
                ? "text-sky-400"
                : flames.showOrange
                  ? "text-orange-400"
                  : ""
            }`}
          >
            {ofensivaCount}
          </span>
          <span className="text-[10px] text-muted uppercase">Ofensiva</span>
        </Card>
      </motion.div>
      <motion.div variants={bounceIn} className="min-w-0">
        <NivelXpButton
          xp={xpTotal}
          className="w-full border-0 bg-transparent p-0 text-inherit"
        >
          <Card className="flex h-full w-full flex-col items-center py-3 text-center transition-colors hover:border-accent/40">
            <Zap size={20} className="mb-1 shrink-0 text-yellow-400" />
            <span className="text-lg font-bold tabular-nums">
              {nivelConta(xpTotal)}
            </span>
            <span className="text-[10px] text-muted uppercase">Nível</span>
          </Card>
        </NivelXpButton>
      </motion.div>
      <motion.div variants={bounceIn} className="min-w-0">
        <PatenteTrigger
          patente={patente}
          pontosAtuais={pontosArena}
          className="flex h-full w-full"
        >
          <Card className="flex h-full w-full flex-col items-center py-3 text-center transition-colors hover:border-accent/40">
            <PatenteIcon patente={patente} size="md" className="mb-1" />
            <span
              className={`text-sm font-bold leading-tight ${patente.textClass}`}
            >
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
              <p className="text-xs text-muted tabular-nums">{t.percentual}%</p>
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
  moedas_coletadas?: boolean;
  recompensa_moedas?: number;
};

function badgeUnlockTime(b: BadgeDisplay): number {
  if (!b.desbloqueado_em) return 0;
  const t = new Date(b.desbloqueado_em).getTime();
  return Number.isFinite(t) ? t : 0;
}

function badgeCriterioTipo(b: BadgeDisplay): string | null {
  const c = b.criterio as { tipo?: unknown } | null;
  return typeof c?.tipo === "string" && c.tipo ? c.tipo : null;
}

function badgeCriterioValor(b: BadgeDisplay): number {
  const c = b.criterio as { valor?: unknown } | null;
  const n = Number(c?.valor);
  return Number.isFinite(n) ? n : 0;
}

/** Em ranking (posição), menor valor = melhor. */
function badgeLowerIsBetter(tipo: string | null): boolean {
  return tipo === "arena_posicao";
}

function sortBadgesByTier(
  list: BadgeDisplay[],
  preferHighest: boolean
): BadgeDisplay[] {
  return [...list].sort((a, b) => {
    const tipo = badgeCriterioTipo(a) ?? badgeCriterioTipo(b);
    const va = badgeCriterioValor(a);
    const vb = badgeCriterioValor(b);
    const lowerBetter = badgeLowerIsBetter(tipo);
    if (preferHighest) {
      if (lowerBetter) return va - vb;
      return vb - va;
    }
    if (lowerBetter) return vb - va;
    return va - vb;
  });
}

type BadgeSeries = {
  key: string;
  featured: BadgeDisplay;
  rest: BadgeDisplay[];
};

/**
 * Agrupa conquistas do mesmo `criterio.tipo` (só muda a quantidade).
 * Desbloqueadas: maior no topo; bloqueadas: próxima meta no topo.
 */
function buildBadgeSeries(
  list: BadgeDisplay[],
  mode: "unlocked" | "locked"
): BadgeSeries[] {
  const buckets = new Map<string, BadgeDisplay[]>();
  const singles: BadgeDisplay[] = [];

  for (const b of list) {
    const tipo = badgeCriterioTipo(b);
    if (!tipo) {
      singles.push(b);
      continue;
    }
    const arr = buckets.get(tipo) ?? [];
    arr.push(b);
    buckets.set(tipo, arr);
  }

  const series: BadgeSeries[] = [];
  for (const [tipo, items] of buckets) {
    if (items.length === 1) {
      series.push({ key: tipo, featured: items[0]!, rest: [] });
      continue;
    }
    const ordered = sortBadgesByTier(items, mode === "unlocked");
    series.push({
      key: tipo,
      featured: ordered[0]!,
      rest: ordered.slice(1),
    });
  }

  for (const b of singles) {
    series.push({ key: b.id, featured: b, rest: [] });
  }

  if (mode === "unlocked") {
    series.sort(
      (a, b) => badgeUnlockTime(b.featured) - badgeUnlockTime(a.featured)
    );
  } else {
    series.sort((a, b) => {
      const ta = badgeCriterioTipo(a.featured) ?? a.featured.slug;
      const tb = badgeCriterioTipo(b.featured) ?? b.featured.slug;
      if (ta !== tb) return ta.localeCompare(tb);
      return badgeCriterioValor(a.featured) - badgeCriterioValor(b.featured);
    });
  }

  return series;
}

interface BadgesListProps {
  badges: BadgeDisplay[];
  /** Total no catálogo (fallback quando `badges` já inclui bloqueadas). */
  totalCount?: number;
  isOwn?: boolean;
  onColetar?: (badgeId: string) => void | Promise<void>;
  onColetarTodas?: () => void | Promise<void>;
  coletando?: boolean;
}

function UnlockedBadgeRow({
  badge: b,
  isOwn,
  coletando,
  onColetar,
}: {
  badge: BadgeDisplay;
  isOwn: boolean;
  coletando: boolean;
  onColetar?: (badgeId: string) => void | Promise<void>;
}) {
  const podeColetar = isOwn && !b.moedas_coletadas && Boolean(onColetar);

  return (
    <Card
      className={`flex flex-row items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 border-accent/40 bg-accent/5 ring-1 ring-accent/25 ${
        podeColetar ? "ring-yellow-400/35" : ""
      }`}
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/50 bg-accent/15 text-accent sm:h-12 sm:w-12">
        <BadgeIcon icone={b.icone} />
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="text-sm font-semibold leading-snug">{b.nome}</p>
        {b.desbloqueado_em && (
          <p className="text-[10px] text-muted">
            {new Date(b.desbloqueado_em).toLocaleDateString("pt-BR")}
          </p>
        )}
        {isOwn && !podeColetar && (b.recompensa_moedas ?? 0) > 0 && (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold text-yellow-300/80">
            <Coins size={12} className="shrink-0" />
            +{b.recompensa_moedas}
          </span>
        )}
      </div>
      {podeColetar ? (
        <button
          type="button"
          disabled={coletando}
          onClick={() => void onColetar?.(b.id)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-yellow-400 px-3 py-1.5 text-[11px] font-black text-[#1a1400] disabled:opacity-60"
        >
          <Coins size={14} className="shrink-0" />
          +{b.recompensa_moedas ?? 10}
        </button>
      ) : null}
    </Card>
  );
}

function LockedBadgeRow({ badge: b }: { badge: BadgeDisplay }) {
  return (
    <Card className="flex flex-row items-center gap-3 px-3 py-3 sm:gap-4 sm:px-4 border-surface-border/80 bg-surface/40 opacity-70">
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-surface-border bg-surface-elevated text-muted grayscale sm:h-12 sm:w-12">
        <BadgeIcon icone={b.icone} className="opacity-40" />
        <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-surface-border bg-surface-elevated">
          <Lock size={10} className="text-muted" />
        </span>
      </div>
      <div className="min-w-0 flex-1 text-left">
        <p className="text-sm font-medium leading-snug text-muted">{b.nome}</p>
        <p className="text-[10px] text-muted/70">Bloqueada</p>
      </div>
    </Card>
  );
}

function BadgeSeriesBlock({
  series,
  mode,
  isOwn,
  coletando,
  onColetar,
}: {
  series: BadgeSeries;
  mode: "unlocked" | "locked";
  isOwn: boolean;
  coletando: boolean;
  onColetar?: (badgeId: string) => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const { featured, rest } = series;
  const pendentesRest = rest.filter((b) => !b.moedas_coletadas).length;

  return (
    <div className="flex flex-col gap-1.5">
      {mode === "unlocked" ? (
        <UnlockedBadgeRow
          badge={featured}
          isOwn={isOwn}
          coletando={coletando}
          onColetar={onColetar}
        />
      ) : (
        <LockedBadgeRow badge={featured} />
      )}
      {rest.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="mx-1 flex items-center justify-between gap-2 rounded-lg border border-surface-border/70 bg-surface/50 px-3 py-1.5 text-left text-[11px] font-semibold text-muted hover:text-foreground"
            aria-expanded={open}
          >
            <span>
              {open
                ? "Ocultar níveis desta série"
                : mode === "unlocked"
                  ? `Ver outras ${rest.length} desta série`
                  : `Ver outras ${rest.length} metas`}
              {mode === "unlocked" && !open && pendentesRest > 0 && isOwn
                ? ` · ${pendentesRest} p/ coletar`
                : ""}
            </span>
            {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {open &&
            rest.map((b) =>
              mode === "unlocked" ? (
                <motion.div key={b.id} variants={fadeInUp} layout>
                  <UnlockedBadgeRow
                    badge={b}
                    isOwn={isOwn}
                    coletando={coletando}
                    onColetar={onColetar}
                  />
                </motion.div>
              ) : (
                <motion.div key={b.id} variants={fadeInUp} layout>
                  <LockedBadgeRow badge={b} />
                </motion.div>
              )
            )}
        </>
      )}
    </div>
  );
}

export function BadgesList({
  badges,
  totalCount,
  isOwn = false,
  onColetar,
  onColetarTodas,
  coletando = false,
}: BadgesListProps) {
  const desbloqueadas = badges.filter((b) => b.desbloqueado);
  const bloqueadas = badges.filter((b) => !b.desbloqueado);
  const pendentes = desbloqueadas.filter((b) => !b.moedas_coletadas);
  const total = totalCount ?? badges.length;
  const unlockedSeries = buildBadgeSeries(desbloqueadas, "unlocked");
  const lockedSeries = buildBadgeSeries(bloqueadas, "locked");

  return (
    <motion.div
      id="conquistas"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
      className="mt-8 scroll-mt-24"
    >
      <div className="mb-3 flex items-end justify-between gap-2">
        <h2 className="text-lg font-bold">Conquistas</h2>
        <span className="text-xs text-muted tabular-nums">
          {desbloqueadas.length}/{total}
        </span>
      </div>
      {isOwn && pendentes.length > 0 && onColetarTodas && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-yellow-400/40 bg-yellow-400/10 px-3 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-yellow-300">
            <Coins size={16} className="shrink-0" />
            +{pendentes.reduce((s, b) => s + (b.recompensa_moedas ?? 0), 0)} moedas
          </span>
          <button
            type="button"
            disabled={coletando}
            onClick={() => void onColetarTodas()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-yellow-400 px-3 py-1.5 text-xs font-black text-[#1a1400] hover:bg-yellow-300 disabled:opacity-60"
          >
            <Coins size={14} className="shrink-0" />
            {coletando ? "Coletando…" : `Coletar todas (${pendentes.length})`}
          </button>
        </div>
      )}
      {desbloqueadas.length === 0 && bloqueadas.length === 0 ? (
        <Card className="py-6 text-center">
          <p className="text-sm text-muted">
            Nenhuma conquista disponível no momento.
          </p>
        </Card>
      ) : (
        <>
          {desbloqueadas.length > 0 && (
            <div className="mb-4">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-accent/90">
                Desbloqueadas
              </p>
              <div className="flex flex-col gap-2">
                {unlockedSeries.map((s) => (
                  <motion.div key={s.key} variants={fadeInUp} layout>
                    <BadgeSeriesBlock
                      series={s}
                      mode="unlocked"
                      isOwn={isOwn}
                      coletando={coletando}
                      onColetar={onColetar}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
          {desbloqueadas.length === 0 && (
            <Card className="mb-4 py-5 text-center">
              <p className="text-sm text-muted">
                Nenhuma conquista ainda. Complete lições, ofensiva e Arena para
                desbloquear!
              </p>
            </Card>
          )}
          {bloqueadas.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                A desbloquear
              </p>
              <div className="flex flex-col gap-2">
                {lockedSeries.map((s) => (
                  <motion.div key={s.key} variants={fadeInUp} layout>
                    <BadgeSeriesBlock
                      series={s}
                      mode="locked"
                      isOwn={isOwn}
                      coletando={coletando}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}

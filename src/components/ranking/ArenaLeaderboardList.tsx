"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Crown, Medal } from "lucide-react";
import { getPatente, DESAFIANTE_MIN_PA } from "@/lib/gamification/patentes";
import { bounceIn, staggerContainer } from "@/lib/motion/presets";
import { AVATAR_FACE_CLASS, isRemoteAvatarUrl } from "@/lib/avatars";
import { profilePublicName } from "@/lib/profile/display-name";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";
import {
  isTeacherAccount,
  TeacherVerifiedBadge,
} from "@/components/profile/TeacherVerifiedBadge";
import type { ArenaLeaderboardEntry } from "@/hooks/useArenaLeaderboard";

interface ArenaRankRowProps {
  entry: ArenaLeaderboardEntry;
  isCurrentUser?: boolean;
  isMeuAluno?: boolean;
  podium?: "gold" | "silver" | "bronze" | null;
}

const podiumStyles = {
  gold: "ring-2 ring-yellow-400/60 bg-yellow-400/10",
  silver: "ring-2 ring-gray-300/40 bg-gray-300/5",
  bronze: "ring-2 ring-amber-600/40 bg-amber-600/10",
};

function EntryAvatar({ entry }: { entry: ArenaLeaderboardEntry }) {
  const initial = (entry.username || "A").charAt(0).toUpperCase();

  if (entry.avatar_url) {
    return (
      <div className="relative h-10 w-10 shrink-0 rounded-full overflow-hidden border border-surface-border bg-surface-elevated">
        <Image
          src={entry.avatar_url}
          alt=""
          fill
          className={AVATAR_FACE_CLASS}
          unoptimized={isRemoteAvatarUrl(entry.avatar_url)}
        />
      </div>
    );
  }

  return (
    <div className="h-10 w-10 shrink-0 rounded-full bg-accent/30 flex items-center justify-center text-sm font-bold">
      {initial}
    </div>
  );
}

function ArenaRankRow({ entry, isCurrentUser, isMeuAluno, podium }: ArenaRankRowProps) {
  const patente = getPatente(
    entry.pontos_temporada,
    entry.posicao <= 3 && entry.pontos_temporada >= DESAFIANTE_MIN_PA
  );

  const profileHref = entry.username
    ? `/perfil/${encodeURIComponent(entry.username)}`
    : null;

  const rowContent = (
    <>
      <span
        className={`w-8 text-center font-bold text-sm flex items-center justify-center ${
          podium === "gold" ? "text-yellow-400" : "text-muted"
        }`}
      >
        {podium === "gold" ? (
          <Crown size={18} className="text-yellow-400" />
        ) : podium ? (
          <Medal
            size={16}
            className={
              podium === "silver" ? "text-gray-300" : "text-amber-600"
            }
          />
        ) : (
          entry.posicao
        )}
      </span>
      <EntryAvatar entry={entry} />
      <div className="flex-1 min-w-0">
        <p className="flex items-center gap-1 font-semibold min-w-0">
          <span className="truncate">{profilePublicName(entry)}</span>
          {isTeacherAccount(entry.role) ? (
            <TeacherVerifiedBadge size={16} />
          ) : null}
          {isCurrentUser && (
            <span className="text-xs text-accent shrink-0">(você)</span>
          )}
          {isMeuAluno && !isCurrentUser && (
            <span className="text-xs text-yellow-400 shrink-0">Seu aluno</span>
          )}
        </p>
        <PatenteTrigger
          patente={patente}
          pontosAtuais={entry.pontos_temporada}
          className="mt-0.5 inline-flex items-center gap-1.5 max-w-full"
        >
          <PatenteIcon patente={patente} size="sm" />
          <span className={`text-xs truncate ${patente.textClass}`}>
            {patente.nome}
          </span>
        </PatenteTrigger>
      </div>
      <span className="text-sm font-bold text-accent shrink-0 tabular-nums">
        {entry.pontos_temporada} PA
      </span>
    </>
  );

  const rowClass = `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
    isCurrentUser
      ? "bg-accent/15 border border-accent/30"
      : isMeuAluno
        ? "bg-yellow-400/10 border border-yellow-400/40 shadow-[0_0_12px_rgba(250,204,21,0.15)]"
        : podium
          ? podiumStyles[podium]
          : profileHref
            ? "hover:bg-surface-elevated"
            : ""
  }`;

  return (
    <motion.div variants={bounceIn}>
      {profileHref ? (
        <Link href={profileHref} className={rowClass}>
          {rowContent}
        </Link>
      ) : (
        <div className={rowClass}>{rowContent}</div>
      )}
    </motion.div>
  );
}

interface ArenaLeaderboardListProps {
  entries: ArenaLeaderboardEntry[];
  currentUserId?: string;
  meuAlunoIds?: Set<string>;
}

function podiumForPosition(pos: number): "gold" | "silver" | "bronze" | null {
  if (pos === 1) return "gold";
  if (pos === 2) return "silver";
  if (pos === 3) return "bronze";
  return null;
}

export function ArenaLeaderboardList({
  entries,
  currentUserId,
  meuAlunoIds,
}: ArenaLeaderboardListProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-1"
    >
      {entries.map((entry) => (
        <ArenaRankRow
          key={entry.profile_id}
          entry={entry}
          isCurrentUser={entry.profile_id === currentUserId}
          isMeuAluno={meuAlunoIds?.has(entry.profile_id)}
          podium={podiumForPosition(entry.posicao)}
        />
      ))}
    </motion.div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Crown, Medal } from "lucide-react";
import { getPatente, patenteFromSlug } from "@/lib/gamification/patentes";
import { LendarioFundo } from "@/components/ranking/LendarioFundo";
import { BannerFundo } from "@/components/profile/banners/BannerFundo";
import { MedalhaIcone } from "@/components/loja/LojaPreview";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { profilePublicName } from "@/lib/profile/display-name";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { PatenteTrigger } from "@/components/gamification/PatenteTrigger";
import {
  hasVerifiedRoleBadge,
  VerifiedRoleBadge,
} from "@/components/profile/TeacherVerifiedBadge";
import { EmblemaMarcoBadge } from "@/components/profile/EmblemaMarcoBadge";
import { OnlineStatusDot } from "@/components/social/OnlineStatusDot";
import type { ArenaLeaderboardEntry } from "@/hooks/useArenaLeaderboard";
import { useEmblemasMarcoAtivos } from "@/hooks/useEmblemasMarcoAtivos";
import type { EmblemaMarcoAtivoNome } from "@/lib/data/emblemas-marco";
import { RANKING_PAGE_SIZE } from "@/lib/ranking/page-size";
import { patchRankingUi, readRankingUi } from "@/lib/ranking/ranking-ui";
import { saveMainScroll } from "@/lib/page-session";

interface ArenaRankRowProps {
  entry: ArenaLeaderboardEntry;
  isCurrentUser?: boolean;
  isMeuAluno?: boolean;
  podium?: "gold" | "silver" | "bronze" | null;
  emblemaMarco?: EmblemaMarcoAtivoNome | null;
}

const podiumStyles = {
  gold: "ring-2 ring-yellow-400/60 bg-yellow-400/10",
  silver: "ring-2 ring-gray-300/40 bg-gray-300/5",
  bronze: "ring-2 ring-amber-600/40 bg-amber-600/10",
};

function EntryAvatar({ entry }: { entry: ArenaLeaderboardEntry }) {
  const initial = (entry.username || "A").charAt(0).toUpperCase();
  const online = Boolean(entry.online);

  if (entry.avatar_url) {
    return (
      <div className="relative h-10 w-10 shrink-0">
        <div className="relative h-10 w-10 overflow-hidden rounded-full border border-surface-border bg-surface-elevated">
          <AvatarImage
            src={entry.avatar_url}
            alt=""
            fill
            className={AVATAR_FACE_CLASS}
          />
        </div>
        {online ? (
          <span className="absolute -left-0.5 -top-0.5 rounded-full ring-2 ring-background">
            <OnlineStatusDot online size="sm" />
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div className="relative h-10 w-10 shrink-0">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/30 text-sm font-bold">
        {initial}
      </div>
      {online ? (
        <span className="absolute -left-0.5 -top-0.5 rounded-full ring-2 ring-background">
          <OnlineStatusDot online size="sm" />
        </span>
      ) : null}
    </div>
  );
}

function ArenaRankRow({
  entry,
  isCurrentUser,
  isMeuAluno,
  podium,
  emblemaMarco,
}: ArenaRankRowProps) {
  const patente = entry.patente_slug
    ? patenteFromSlug(
        entry.patente_slug,
        entry.pontos_temporada,
        entry.posicao_global ?? entry.posicao
      )
    : getPatente(entry.pontos_temporada, entry.posicao_global ?? entry.posicao, {
        posicaoAluno: entry.posicao_aluno,
        role: entry.role,
      });
  const lendario = patente.slug === "lendario";

  const profileHref = entry.username
    ? `/perfil/${encodeURIComponent(entry.username)}`
    : null;

  const conteudo = (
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
          <span className={`truncate ${entry.efeito_nome ?? ""}`}>{profilePublicName(entry)}</span>
          {entry.medalha && <MedalhaIcone payload={entry.medalha} tamanho={18} />}
          {hasVerifiedRoleBadge(entry.role) ? (
            <VerifiedRoleBadge role={entry.role} size={16} />
          ) : null}
          {emblemaMarco ? (
            <EmblemaMarcoBadge emblema={emblemaMarco} size={16} />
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
      <span
        className={`text-sm font-bold shrink-0 tabular-nums ${
          lendario ? "text-sky-200" : entry.banner ? "rounded-full bg-black/60 px-2 py-0.5 text-white" : "text-accent"
        }`}
      >
        {entry.pontos_temporada} PA
      </span>
    </>
  );

  const comBanner = !lendario && !!entry.banner;

  // Lendário: retângulo preto com raios; quem tem banner equipado: o banner vira o fundo da linha
  const rowContent = lendario ? (
    <>
      <LendarioFundo />
      <div className="relative z-10 flex w-full items-center gap-3 text-white">{conteudo}</div>
    </>
  ) : comBanner ? (
    <>
      <BannerFundo estilo={entry.banner} />
      <div className="relative z-10 flex w-full items-center gap-3 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]">{conteudo}</div>
    </>
  ) : (
    conteudo
  );

  const rowClass = `flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${
    lendario
      ? `rank-lendario overflow-hidden ${isCurrentUser ? "ring-2 ring-accent/60" : ""}`
      : comBanner
      ? `relative min-h-[4.25rem] overflow-hidden ${isCurrentUser ? "ring-2 ring-accent/70" : podium ? podiumStyles[podium].split(" ").filter((c) => c.startsWith("ring")).join(" ") : "ring-1 ring-white/10"}`
      : isCurrentUser
      ? "bg-accent/15 border border-accent/30"
      : isMeuAluno
        ? "bg-yellow-400/10 border border-yellow-400/40 shadow-[0_0_12px_rgba(250,204,21,0.15)]"
        : podium
          ? podiumStyles[podium]
          : profileHref
            ? "hover:bg-surface-elevated"
            : ""
  }`;

  if (profileHref) {
    return (
      <Link
        href={profileHref}
        className={rowClass}
        onClick={() => saveMainScroll("pratica")}
      >
        {rowContent}
      </Link>
    );
  }

  return <div className={rowClass}>{rowContent}</div>;
}

interface ArenaLeaderboardListProps {
  entries: ArenaLeaderboardEntry[];
  currentUserId?: string;
  meuAlunoIds?: Set<string>;
  listKey?: string;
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
  listKey = "default",
}: ArenaLeaderboardListProps) {
  const { byProfile: emblemasAtivos } = useEmblemasMarcoAtivos();
  const [shown, setShown] = useState(
    () => readRankingUi().shown[listKey] ?? RANKING_PAGE_SIZE
  );

  useEffect(() => {
    setShown(readRankingUi().shown[listKey] ?? RANKING_PAGE_SIZE);
  }, [listKey]);

  function showMore() {
    setShown((n) => {
      const next = n + RANKING_PAGE_SIZE;
      const ui = readRankingUi();
      patchRankingUi({ shown: { ...ui.shown, [listKey]: next } });
      return next;
    });
  }

  const visible = entries.slice(0, shown);
  const hidden = entries.length - visible.length;

  return (
    <div className="flex flex-col gap-1">
      {visible.map((entry) => (
        <ArenaRankRow
          key={entry.profile_id}
          entry={entry}
          isCurrentUser={entry.profile_id === currentUserId}
          isMeuAluno={meuAlunoIds?.has(entry.profile_id)}
          podium={podiumForPosition(entry.posicao)}
          emblemaMarco={emblemasAtivos[entry.profile_id] ?? null}
        />
      ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={showMore}
          className="mx-2 mt-1 rounded-xl border border-surface-border py-2.5 text-sm font-semibold text-accent hover:bg-surface-elevated"
        >
          Mostrar mais {Math.min(hidden, RANKING_PAGE_SIZE)} de {hidden}
        </button>
      )}
    </div>
  );
}

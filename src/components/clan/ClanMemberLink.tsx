"use client";

import Link from "next/link";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import {
  CLAN_PAPEL_LABEL,
  hrefPerfilAluno,
  type ClanPapel,
} from "@/lib/clan/roles";

export function ClanMemberLink({
  username,
  displayName,
  avatarUrl,
  papel,
}: {
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  papel?: ClanPapel;
}) {
  return (
    <Link
      href={hrefPerfilAluno(username)}
      className="flex min-w-0 flex-1 items-center gap-2 rounded-lg hover:bg-surface-border/40"
    >
      <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-surface-border">
        {avatarUrl ? (
          <AvatarImage
            src={avatarUrl}
            alt={displayName}
            fill
            className={AVATAR_FACE_CLASS}
            sizes="36px"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[11px] font-bold text-muted">
            {displayName.slice(0, 1).toUpperCase()}
          </span>
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-foreground">
          {displayName}
        </span>
        <span className="block truncate text-[10px] text-muted">
          @{username}
          {papel ? ` · ${CLAN_PAPEL_LABEL[papel]}` : ""}
        </span>
      </span>
    </Link>
  );
}

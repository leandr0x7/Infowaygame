"use client";

import Image from "next/image";
import { Users } from "lucide-react";
import { DEFAULT_CLAN_AVATAR } from "@/lib/data/clan-avatars";
import { isRemoteAvatarUrl } from "@/lib/avatars";

export function ClanAvatar({
  url,
  tag,
  size = "md",
}: {
  url?: string | null;
  tag?: string;
  size?: "sm" | "md" | "lg";
}) {
  const src = url || DEFAULT_CLAN_AVATAR;
  const dim = size === "sm" ? 40 : size === "lg" ? 72 : 56;

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-violet-400/30 bg-violet-500/10"
      style={{ width: dim, height: dim }}
    >
      <Image
        src={src}
        alt={tag ? `Clã ${tag}` : "Clã"}
        fill
        className="object-cover"
        sizes={`${dim}px`}
        unoptimized={isRemoteAvatarUrl(src)}
      />
    </span>
  );
}

export function ClanAvatarFallback({ tag, size = "md" }: { tag: string; size?: "sm" | "md" | "lg" }) {
  const dim = size === "sm" ? 40 : size === "lg" ? 72 : 56;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/15 text-violet-200"
      style={{ width: dim, height: dim }}
    >
      <Users size={dim * 0.4} />
      <span className="sr-only">{tag}</span>
    </span>
  );
}

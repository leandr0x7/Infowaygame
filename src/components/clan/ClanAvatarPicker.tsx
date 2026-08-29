"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import { CLAN_AVATAR_PRESETS } from "@/lib/data/clan-avatars";
import { isRemoteAvatarUrl } from "@/lib/avatars";

export function ClanAvatarPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
      {CLAN_AVATAR_PRESETS.map((preset) => {
        const selected = value === preset.url;
        return (
          <button
            key={preset.id}
            type="button"
            title={preset.label}
            onClick={() => onChange(preset.url)}
            className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
              selected
                ? "border-accent ring-2 ring-accent/30"
                : "border-surface-border hover:border-accent/40"
            }`}
          >
            <Image
              src={preset.url}
              alt={preset.label}
              fill
              className="object-cover"
              sizes="64px"
              unoptimized={isRemoteAvatarUrl(preset.url)}
            />
            {selected && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                <Check size={18} className="text-white" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

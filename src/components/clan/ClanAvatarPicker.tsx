"use client";

import { Check } from "lucide-react";
import { CLAN_AVATAR_PRESETS, type ClanAvatarPreset } from "@/lib/data/clan-avatars";
import { AvatarImage } from "@/components/profile/AvatarImage";

function Grid({
  presets,
  value,
  onChange,
}: {
  presets: ClanAvatarPreset[];
  value: string;
  onChange: (url: string) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
      {presets.map((preset) => {
        const selected = value === preset.url;
        return (
          <button
            key={preset.id}
            type="button"
            title={preset.label}
            onClick={() => onChange(preset.url)}
            className={`flex flex-col items-center gap-1 rounded-xl p-1 transition ${
              selected ? "bg-accent/15" : "hover:bg-surface-border/40"
            }`}
          >
            <span
              className={`relative aspect-square w-full overflow-hidden rounded-xl border-2 ${
                selected
                  ? "border-accent ring-2 ring-accent/30"
                  : "border-surface-border"
              }`}
            >
              <AvatarImage
                src={preset.url}
                alt={preset.label}
                fill
                className="object-cover"
                sizes="72px"
                unoptimized
              />
              {selected && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                  <Check size={18} className="text-white" />
                </span>
              )}
            </span>
            <span className="w-full truncate text-center text-[9px] font-bold text-muted">
              {preset.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function ClanAvatarPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const criaturas = CLAN_AVATAR_PRESETS.filter((p) => p.group === "criaturas");
  const emblemas = CLAN_AVATAR_PRESETS.filter((p) => p.group === "emblemas");

  return (
    <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-muted">
          Criaturas
        </p>
        <Grid presets={criaturas} value={value} onChange={onChange} />
      </div>
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-muted">
          Emblemas
        </p>
        <Grid presets={emblemas} value={value} onChange={onChange} />
      </div>
    </div>
  );
}

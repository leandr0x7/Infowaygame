"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Pencil } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_PRESETS } from "@/lib/data/avatar-presets";
import { isRemoteAvatarUrl } from "@/lib/avatars";
import { NARUTO_AVATARS } from "naruto-avatars";
import { AVENGERS_AVATARS } from "avengers-avatars";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface AvatarPickerProps {
  currentUrl: string | null;
  onSaved: (url: string) => void;
}

type AvatarTab = "naruto" | "avengers" | "classic";

export function AvatarPicker({ currentUrl, onSaved }: AvatarPickerProps) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<AvatarTab>("naruto");
  const [selected, setSelected] = useState<string | null>(currentUrl);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar() {
    if (!selected) return;
    setSaving(true);
    setErro("");
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setErro("Sessão expirada.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url: selected })
      .eq("id", userData.user.id);

    setSaving(false);
    if (error) {
      setErro("Não foi possível salvar o avatar.");
      return;
    }
    onSaved(selected);
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setSelected(currentUrl);
          setOpen(true);
        }}
        className="flex items-center gap-1.5 text-sm text-accent border border-accent/50 rounded-full px-4 py-1.5 hover:bg-accent/10"
      >
        <Pencil size={14} />
        Trocar avatar
      </button>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">Escolha seu avatar</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-muted hover:text-foreground"
        >
          Fechar
        </button>
      </div>

      <div className="flex gap-1 rounded-xl bg-background border border-surface-border p-1">
        <button
          type="button"
          onClick={() => setTab("naruto")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === "naruto"
              ? "bg-orange-500/20 text-orange-300 border border-orange-500/40"
              : "text-muted hover:text-foreground"
          }`}
        >
          🍥 Naruto
        </button>
        <button
          type="button"
          onClick={() => setTab("avengers")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === "avengers"
              ? "bg-blue-500/20 text-blue-300 border border-blue-500/40"
              : "text-muted hover:text-foreground"
          }`}
        >
          🛡️ Vingadores
        </button>
        <button
          type="button"
          onClick={() => setTab("classic")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            tab === "classic"
              ? "bg-accent/20 text-accent border border-accent/40"
              : "text-muted hover:text-foreground"
          }`}
        >
          Estilos
        </button>
      </div>

      {tab === "naruto" ? (
        <div className="grid grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
          {NARUTO_AVATARS.map((char) => {
            const active = selected === char.url;
            return (
              <button
                key={char.id}
                type="button"
                title={char.name}
                onClick={() => setSelected(char.url)}
                className={`relative flex flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition-all ${
                  active
                    ? "border-orange-400 ring-2 ring-orange-400/40 bg-orange-500/10"
                    : "border-surface-border hover:border-orange-400/50"
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface-elevated">
                  <Image
                    src={char.url}
                    alt={char.name}
                    fill
                    className="object-cover object-top"
                    unoptimized
                  />
                  {active && (
                    <span className="absolute inset-0 flex items-center justify-center bg-orange-500/30">
                      <Check size={18} className="text-white" />
                    </span>
                  )}
                </div>
                <span className="w-full truncate text-center text-[9px] font-medium leading-tight">
                  {char.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      ) : tab === "avengers" ? (
        <div className="grid grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
          {AVENGERS_AVATARS.map((char) => {
            const active = selected === char.url;
            return (
              <button
                key={char.id}
                type="button"
                title={char.name}
                onClick={() => setSelected(char.url)}
                className={`relative flex flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition-all ${
                  active
                    ? "border-blue-400 ring-2 ring-blue-400/40 bg-blue-500/10"
                    : "border-surface-border hover:border-blue-400/50"
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface-elevated">
                  <Image
                    src={char.url}
                    alt={char.name}
                    fill
                    className="object-cover object-top"
                    unoptimized
                  />
                  {active && (
                    <span className="absolute inset-0 flex items-center justify-center bg-blue-500/30">
                      <Check size={18} className="text-white" />
                    </span>
                  )}
                </div>
                <span className="w-full truncate text-center text-[9px] font-medium leading-tight">
                  {char.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1">
          {AVATAR_PRESETS.map((preset) => {
            const active = selected === preset.url;
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.label}
                onClick={() => setSelected(preset.url)}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  active
                    ? "border-accent ring-2 ring-accent/40 scale-105"
                    : "border-surface-border hover:border-accent/50"
                }`}
              >
                <Image
                  src={preset.url}
                  alt={preset.label}
                  fill
                  className="object-cover bg-surface-elevated"
                  unoptimized={isRemoteAvatarUrl(preset.url)}
                />
                {active && (
                  <span className="absolute inset-0 flex items-center justify-center bg-accent/30">
                    <Check size={20} className="text-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {erro && <p className="text-xs text-red-400 text-center">{erro}</p>}

      <Button
        fullWidth
        variant="duolingo"
        onClick={salvar}
        disabled={!selected || saving}
      >
        {saving ? "Salvando..." : "Salvar avatar"}
      </Button>
    </Card>
  );
}

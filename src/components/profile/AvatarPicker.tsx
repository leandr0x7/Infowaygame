"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_PRESETS } from "@/lib/data/avatar-presets";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface AvatarPickerProps {
  currentUrl: string | null;
  onSaved: (url: string) => void;
}

export function AvatarPicker({ currentUrl, onSaved }: AvatarPickerProps) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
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
                unoptimized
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

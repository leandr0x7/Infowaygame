"use client";

import { useState } from "react";
import { Check, Pencil } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { profileDisplayName } from "@/lib/profile/display-name";
import type { Profile } from "@/types/database";

interface ProfileOwnNameProps {
  profile: Profile;
  onSaved: (nome: string) => void;
}

export function ProfileOwnName({ profile, onSaved }: ProfileOwnNameProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profileDisplayName(profile));
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar() {
    const next = draft.trim().replace(/\s+/g, " ");
    if (next.length < 2) {
      setErro("Nome muito curto.");
      return;
    }
    if (next.length > 40) {
      setErro("Nome muito longo.");
      return;
    }
    if (next === profileDisplayName(profile)) {
      setEditing(false);
      setErro("");
      return;
    }
    setSaving(true);
    setErro("");
    const supabase = createClient();
    const { data, error } = await supabase.rpc("atualizar_meu_nome", {
      p_nome: next,
    });
    setSaving(false);
    if (error) {
      setErro(error.message || "Não foi possível salvar.");
      return;
    }
    const saved =
      (data as { display_name?: string } | null)?.display_name?.trim() || next;
    onSaved(saved);
    setDraft(saved);
    setEditing(false);
  }

  if (editing) {
    return (
      <form
        className="flex flex-col items-center gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          void salvar();
        }}
      >
        <div className="flex items-center gap-1">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setDraft(profileDisplayName(profile));
                setEditing(false);
                setErro("");
              }
            }}
            autoFocus
            maxLength={40}
            disabled={saving}
            aria-label="Nome"
            className="w-[12rem] rounded-lg border border-accent/40 bg-surface-elevated px-2 py-1 text-center text-xl font-bold text-foreground outline-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-full p-1 text-accent disabled:opacity-50"
            aria-label="Salvar nome"
          >
            <Check size={16} />
          </button>
        </div>
        {erro ? <p className="text-[10px] text-red-400">{erro}</p> : null}
      </form>
    );
  }

  return (
    <h1 className="flex items-center justify-center gap-1 text-xl font-bold">
      <span>{profileDisplayName(profile)}</span>
      <button
        type="button"
        onClick={() => {
          setDraft(profileDisplayName(profile));
          setErro("");
          setEditing(true);
        }}
        className="rounded-full p-1 text-muted hover:text-accent"
        aria-label="Editar nome"
        title="Editar nome"
      >
        <Pencil size={14} />
      </button>
    </h1>
  );
}

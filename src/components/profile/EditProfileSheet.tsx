"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, Pencil } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { AvatarPicker } from "@/components/profile/AvatarPicker";
import { Button } from "@/components/ui/Button";
import { profileDisplayName } from "@/lib/profile/display-name";
import { feedbackSpring } from "@/lib/motion/presets";
import type { Profile } from "@/types/database";

const BIO_MAX_WORDS = 40;

function countBioWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function canStaffChangeName(role: Profile["role"]) {
  return role === "teacher" || role === "admin";
}

interface EditProfileSheetProps {
  open: boolean;
  profile: Profile;
  onClose: () => void;
  onAvatarChange: (url: string) => void;
  onNameChange: (nome: string) => void;
  onBioChange: (bio: string | null) => void;
  onTokensChange?: (tokens: number) => void;
}

export function EditProfileSheet({
  open,
  profile,
  onClose,
  onAvatarChange,
  onNameChange,
  onBioChange,
  onTokensChange,
}: EditProfileSheetProps) {
  const staff = canStaffChangeName(profile.role);
  const tokens = profile.tokens_troca_nome ?? 0;
  const nameUnlocked = staff || tokens > 0;

  const [nomeDraft, setNomeDraft] = useState(profileDisplayName(profile));
  const [bioDraft, setBioDraft] = useState(profile.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!open) return;
    setNomeDraft(profileDisplayName(profile));
    setBioDraft(profile.bio ?? "");
    setErro("");
  }, [open, profile]);

  const bioWords = countBioWords(bioDraft);
  const bioOver = bioWords > BIO_MAX_WORDS;

  async function salvarDados() {
    const nextNome = nomeDraft.trim().replace(/\s+/g, " ");
    const nextBio = bioDraft.trim() || null;
    if (nextBio && countBioWords(nextBio) > BIO_MAX_WORDS) {
      setErro(`Máximo de ${BIO_MAX_WORDS} palavras na biografia.`);
      return;
    }

    setSaving(true);
    setErro("");
    const supabase = createClient();

    try {
      if (nameUnlocked && nextNome !== profileDisplayName(profile)) {
        if (nextNome.length < 2) {
          setErro("Nome muito curto.");
          setSaving(false);
          return;
        }
        if (nextNome.length > 40) {
          setErro("Nome muito longo.");
          setSaving(false);
          return;
        }
        const { data, error } = await supabase.rpc("atualizar_meu_nome", {
          p_nome: nextNome,
        });
        if (error) {
          setErro(error.message || "Não foi possível salvar o nome.");
          setSaving(false);
          return;
        }
        const payload = data as {
          display_name?: string;
          tokens_troca_nome?: number;
        } | null;
        onNameChange(payload?.display_name?.trim() || nextNome);
        if (typeof payload?.tokens_troca_nome === "number") {
          onTokensChange?.(payload.tokens_troca_nome);
        } else if (!staff) {
          onTokensChange?.(Math.max(0, tokens - 1));
        }
      }

      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setErro("Faça login novamente.");
        setSaving(false);
        return;
      }

      if ((profile.bio ?? null) !== nextBio) {
        const { error } = await supabase
          .from("profiles")
          .update({ bio: nextBio })
          .eq("id", userData.user.id);
        if (error) {
          setErro("Não foi possível salvar a biografia.");
          setSaving(false);
          return;
        }
        onBioChange(nextBio);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bottom-sheet-backdrop bg-black/50"
            aria-label="Fechar"
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-title"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={feedbackSpring}
            className="bottom-sheet mx-auto flex max-h-[min(92vh,40rem)] max-w-lg flex-col overflow-hidden rounded-t-3xl border border-surface-border bg-surface-elevated shadow-2xl"
          >
            <div className="shrink-0 px-5 pt-4 pb-2">
              <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-surface-border" />
              <div className="flex items-center justify-between gap-3">
                <h2 id="edit-profile-title" className="text-lg font-bold">
                  Editar perfil
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm font-semibold text-muted hover:text-foreground"
                >
                  Fechar
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-6">
              <section className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Nome
                </label>
                <div className="relative">
                  <input
                    value={nomeDraft}
                    onChange={(e) => setNomeDraft(e.target.value)}
                    disabled={!nameUnlocked || saving}
                    maxLength={40}
                    aria-label="Nome"
                    className={`w-full rounded-xl border bg-background px-3 py-2.5 text-sm font-semibold outline-none ${
                      nameUnlocked
                        ? "border-accent/40 text-foreground"
                        : "border-surface-border text-muted"
                    }`}
                  />
                  {!nameUnlocked && (
                    <Lock
                      size={16}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                  )}
                </div>
                {!staff && (
                  <p className="text-[11px] text-muted">
                    {nameUnlocked
                      ? `Você tem ${tokens} ${tokens === 1 ? "token" : "tokens"} de troca de nome.`
                      : "Para trocar o nome você precisa de um token de troca de nome."}
                  </p>
                )}
              </section>

              <section className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Biografia
                </label>
                <textarea
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  rows={3}
                  maxLength={280}
                  disabled={saving}
                  placeholder="Escreva uma biografia curta…"
                  className="w-full resize-none rounded-xl border border-surface-border bg-background px-3 py-2.5 text-sm outline-none placeholder:text-muted"
                  aria-label="Biografia"
                />
                <p
                  className={`text-[11px] tabular-nums ${
                    bioOver ? "font-bold text-red-400" : "text-muted"
                  }`}
                >
                  {bioWords}/{BIO_MAX_WORDS} palavras
                </p>
              </section>

              {erro ? <p className="text-xs text-red-400">{erro}</p> : null}

              <Button
                fullWidth
                variant="duolingo"
                disabled={saving || bioOver}
                onClick={() => void salvarDados()}
              >
                {saving ? "Salvando…" : "Salvar nome e biografia"}
              </Button>

              <section className="space-y-2 border-t border-surface-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Avatar
                </p>
                <AvatarPicker
                  currentUrl={profile.avatar_url}
                  onSaved={onAvatarChange}
                  embedded
                />
              </section>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function EditProfileButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-full border border-accent/50 px-4 py-1.5 text-sm font-semibold text-accent hover:bg-accent/10"
    >
      <Pencil size={14} />
      Editar perfil
    </button>
  );
}

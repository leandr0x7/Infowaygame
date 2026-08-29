"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ClanAvatarPicker } from "@/components/clan/ClanAvatarPicker";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import { DEFAULT_CLAN_AVATAR } from "@/lib/data/clan-avatars";
import { criarClan } from "@/lib/data/clans";
import type { ClanPrivacidade } from "@/lib/clan/roles";

export function ClanCreatePanel({ onCreated }: { onCreated: () => void }) {
  const [nome, setNome] = useState("");
  const [tag, setTag] = useState("");
  const [descricao, setDescricao] = useState("");
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_CLAN_AVATAR);
  const [privacidade, setPrivacidade] = useState<ClanPrivacidade>("fechado");
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErro(null);
    setBusy(true);
    const supabase = createClient();
    try {
      await criarClan(supabase, {
        nome: nome.trim(),
        tag: tag.trim().toUpperCase(),
        descricao: descricao.trim() || undefined,
        avatarUrl,
        privacidade,
      });
      onCreated();
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao criar clã");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h2 className="text-base font-bold">Criar clã</h2>
      <p className="mt-1 text-xs text-muted">
        Você será o líder. Até 8 membros (expansível). Pontos vêm de duelos contra
        outros clãs.
      </p>

      <form onSubmit={(e) => void submit(e)} className="mt-4 space-y-4">
        <div className="flex items-center gap-3">
          <ClanAvatar url={avatarUrl} tag={tag || "CLAN"} size="lg" />
          <div className="min-w-0 flex-1 space-y-2">
            <Input
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome do clã (3–32)"
              maxLength={32}
              required
            />
            <Input
              value={tag}
              onChange={(e) => setTag(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
              placeholder="Tag (2–5, ex: INF)"
              maxLength={5}
              required
            />
          </div>
        </div>

        <textarea
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descrição opcional (máx. 200 caracteres)"
          maxLength={200}
          rows={2}
          className="w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm outline-none focus:border-accent/50"
        />

        <div>
          <p className="mb-2 text-xs font-semibold text-muted">Emblema do clã</p>
          <ClanAvatarPicker value={avatarUrl} onChange={setAvatarUrl} />
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-muted">Entrada</p>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={privacidade === "fechado" ? "primary" : "outline"}
              onClick={() => setPrivacidade("fechado")}
            >
              Fechado (pedir)
            </Button>
            <Button
              type="button"
              size="sm"
              variant={privacidade === "aberto" ? "primary" : "outline"}
              onClick={() => setPrivacidade("aberto")}
            >
              Aberto (entrar)
            </Button>
          </div>
        </div>

        {erro && <p className="text-xs text-red-400">{erro}</p>}

        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Criando…" : "Criar clã"}
        </Button>
      </form>
    </Card>
  );
}

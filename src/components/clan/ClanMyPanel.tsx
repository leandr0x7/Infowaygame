"use client";

import { useState } from "react";
import { Crown, Shield, UserMinus, Settings, UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import { ClanAvatarPicker } from "@/components/clan/ClanAvatarPicker";
import { ClanMemberLink } from "@/components/clan/ClanMemberLink";
import { ClanInviteFriendsSheet } from "@/components/clan/ClanInviteFriendsSheet";
import {
  CLAN_PAPEL_LABEL,
  podeExpulsar,
  podeGerenciarClan,
  type ClanPapel,
} from "@/lib/clan/roles";
import {
  alterarPapelMembroClan,
  atualizarClan,
  expulsarMembroClan,
  responderSolicitacaoClan,
  sairClan,
  transferirLiderancaClan,
  type ObterMeuClan,
} from "@/lib/data/clans";
import type { ClanPrivacidade } from "@/lib/clan/roles";

function PapelBadge({ papel }: { papel: ClanPapel }) {
  const cls =
    papel === "lider"
      ? "bg-amber-500/20 text-amber-200"
      : papel === "vice_lider"
        ? "bg-violet-500/20 text-violet-200"
        : papel === "anciao"
          ? "bg-sky-500/20 text-sky-200"
          : "bg-surface-border/60 text-muted";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${cls}`}>
      {CLAN_PAPEL_LABEL[papel]}
    </span>
  );
}

export function ClanMyPanel({
  data,
  onRefresh,
  onLeft,
}: {
  data: ObterMeuClan;
  onRefresh: () => void;
  onLeft: () => void;
}) {
  const clan = data.clan!;
  const membros = data.membros ?? [];
  const solicitacoes = data.solicitacoes_pendentes ?? [];
  const meuPapel = clan.papel;

  const [adminOpen, setAdminOpen] = useState(false);
  const [nome, setNome] = useState(clan.nome);
  const [tag, setTag] = useState(clan.tag);
  const [descricao, setDescricao] = useState(clan.descricao ?? "");
  const [avatarUrl, setAvatarUrl] = useState(clan.avatar_url ?? "");
  const [privacidade, setPrivacidade] = useState<ClanPrivacidade>(clan.privacidade);
  const [busy, setBusy] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmSair, setConfirmSair] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);

  async function salvarConfig() {
    setBusy("save");
    setErro(null);
    const supabase = createClient();
    try {
      await atualizarClan(supabase, {
        nome: nome.trim(),
        tag: tag.trim().toUpperCase(),
        descricao: descricao.trim(),
        avatarUrl: avatarUrl || undefined,
        privacidade,
      });
      onRefresh();
      setAdminOpen(false);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setBusy(null);
    }
  }

  async function responderSol(id: string, aceitar: boolean) {
    setBusy(id);
    const supabase = createClient();
    try {
      await responderSolicitacaoClan(supabase, id, aceitar);
      onRefresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha");
    } finally {
      setBusy(null);
    }
  }

  async function mudarPapel(profileId: string, papel: Exclude<ClanPapel, "lider">) {
    setBusy(profileId);
    const supabase = createClient();
    try {
      await alterarPapelMembroClan(supabase, profileId, papel);
      onRefresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha");
    } finally {
      setBusy(null);
    }
  }

  async function expulsar(profileId: string) {
    setBusy(`kick-${profileId}`);
    const supabase = createClient();
    try {
      await expulsarMembroClan(supabase, profileId);
      onRefresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha");
    } finally {
      setBusy(null);
    }
  }

  async function transferir(profileId: string) {
    setBusy(`lead-${profileId}`);
    const supabase = createClient();
    try {
      await transferirLiderancaClan(supabase, profileId);
      onRefresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha");
    } finally {
      setBusy(null);
    }
  }

  async function confirmarSair() {
    setBusy("sair");
    const supabase = createClient();
    try {
      await sairClan(supabase);
      setConfirmSair(false);
      onLeft();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao sair");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <Card>
        <div className="flex items-start gap-3">
          <ClanAvatar url={clan.avatar_url} tag={clan.tag} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold">
              {clan.nome}{" "}
              <span className="text-muted">[{clan.tag}]</span>
            </h2>
            <PapelBadge papel={meuPapel} />
            <p className="mt-1 text-xs text-muted">
              {clan.membros_total}/{clan.max_membros} membros · {clan.pontos_temporada} pts
              · {clan.vitorias}V / {clan.derrotas}D
            </p>
            {clan.descricao && (
              <p className="mt-1 text-sm text-muted">{clan.descricao}</p>
            )}
            <p className="mt-1 text-[10px] uppercase text-muted">
              {clan.privacidade === "aberto" ? "Entrada aberta" : "Entrada com solicitação"}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setInviteOpen(true)}>
            <UserPlus size={14} className="mr-1" /> Convidar para o clã
          </Button>
          {meuPapel === "lider" && (
            <Button size="sm" variant="outline" onClick={() => setAdminOpen((v) => !v)}>
              <Settings size={14} className="mr-1" /> Configurações
            </Button>
          )}
          <Button size="sm" variant="outline" onClick={() => setConfirmSair(true)}>
            Sair do clã
          </Button>
        </div>
      </Card>

      {adminOpen && meuPapel === "lider" && (
        <Card>
          <h3 className="text-sm font-bold">Administração do clã</h3>
          <div className="mt-3 space-y-3">
            <Input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" />
            <Input
              value={tag}
              onChange={(e) => setTag(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
              placeholder="Tag"
            />
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descrição"
              maxLength={200}
              rows={2}
              className="w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm"
            />
            <ClanAvatarPicker value={avatarUrl} onChange={setAvatarUrl} />
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={privacidade === "fechado" ? "primary" : "outline"}
                onClick={() => setPrivacidade("fechado")}
              >
                Fechado
              </Button>
              <Button
                type="button"
                size="sm"
                variant={privacidade === "aberto" ? "primary" : "outline"}
                onClick={() => setPrivacidade("aberto")}
              >
                Aberto
              </Button>
            </div>
            <Button size="sm" disabled={busy === "save"} onClick={() => void salvarConfig()}>
              Salvar alterações
            </Button>
          </div>
        </Card>
      )}

      {podeGerenciarClan(meuPapel) && solicitacoes.length > 0 && (
        <Card>
          <h3 className="text-sm font-bold">Pedidos de entrada ({solicitacoes.length})</h3>
          <ul className="mt-2 space-y-2">
            {solicitacoes.map((s) => (
              <li
                key={s.id}
                className="rounded-xl border border-surface-border/60 px-3 py-2"
              >
                <p className="text-sm font-medium">{s.display_name}</p>
                <p className="text-[10px] text-muted">@{s.username}</p>
                {s.mensagem && <p className="mt-1 text-xs text-muted">{s.mensagem}</p>}
                <div className="mt-2 flex gap-2">
                  <Button
                    size="sm"
                    disabled={!!busy}
                    onClick={() => void responderSol(s.id, true)}
                  >
                    Aceitar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!!busy}
                    onClick={() => void responderSol(s.id, false)}
                  >
                    Recusar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <h3 className="text-sm font-bold">Membros</h3>
        <ul className="mt-2 space-y-2">
          {membros.map((m) => (
            <li
              key={m.profile_id}
              className="flex flex-wrap items-center gap-2 rounded-xl border border-surface-border/60 px-3 py-2"
            >
              <ClanMemberLink
                username={m.username}
                displayName={m.display_name}
                avatarUrl={m.avatar_url}
              />
              <PapelBadge papel={m.papel} />

              {meuPapel === "lider" && m.papel !== "lider" && (
                <div className="flex flex-wrap gap-1">
                  <select
                    className="rounded-lg border border-surface-border bg-background px-2 py-1 text-[10px]"
                    value={m.papel}
                    disabled={!!busy}
                    onChange={(e) =>
                      void mudarPapel(m.profile_id, e.target.value as Exclude<ClanPapel, "lider">)
                    }
                  >
                    <option value="vice_lider">Vice-líder</option>
                    <option value="anciao">Ancião</option>
                    <option value="membro">Membro</option>
                  </select>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!!busy}
                    title="Transferir liderança"
                    onClick={() => void transferir(m.profile_id)}
                  >
                    <Crown size={14} />
                  </Button>
                </div>
              )}

              {podeExpulsar(meuPapel, m.papel) && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!!busy}
                  onClick={() => void expulsar(m.profile_id)}
                >
                  <UserMinus size={14} />
                </Button>
              )}
            </li>
          ))}
        </ul>

        <p className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-muted">
          <Shield size={12} className="mt-0.5 shrink-0" />
          Hierarquia: Líder define cargos e configurações · Vice-líder e Ancião aprovam
          pedidos · Vice-líder pode expulsar membros e anciões · Líder pode expulsar todos
          abaixo.
        </p>
      </Card>

      {erro && <p className="text-xs text-red-400">{erro}</p>}

      <ClanInviteFriendsSheet open={inviteOpen} onClose={() => setInviteOpen(false)} />

      <ConfirmDialog
        open={confirmSair}
        message={
          meuPapel === "lider"
            ? "Sair do clã? Se você for o único membro, o clã será dissolvido. Caso contrário, a liderança passa ao próximo cargo."
            : "Tem certeza que deseja sair do clã?"
        }
        confirmLabel="Sair"
        cancelLabel="Cancelar"
        loading={busy === "sair"}
        onCancel={() => setConfirmSair(false)}
        onConfirm={() => void confirmarSair()}
      />
    </div>
  );
}

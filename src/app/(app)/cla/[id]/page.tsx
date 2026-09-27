"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DoorOpen, Lock } from "lucide-react";
import { AprenderBackLink } from "@/components/learn/AprenderModeSelector";
import { ClanAvatar } from "@/components/clan/ClanAvatar";
import { ClanLockedNotice } from "@/components/clan/ClanLockedNotice";
import { ClanMemberLink } from "@/components/clan/ClanMemberLink";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAreaBloqueada } from "@/hooks/useAreasApp";
import { useClan } from "@/hooks/useClan";
import { CLAN_PAPEL_LABEL } from "@/lib/clan/roles";
import {
  cancelarSolicitacaoClan,
  entrarClan,
  obterClan,
  solicitarEntradaClan,
  type ClanDetalhe,
} from "@/lib/data/clans";
import { createClient } from "@/lib/supabase/client";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function ClanPerfilPage() {
  const bloqueado = useAreaBloqueada("clan");
  const params = useParams();
  const clanId = String(params.id ?? "");
  const { temClan, refresh } = useClan();
  const [detalhe, setDetalhe] = useState<ClanDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);
  const [mensagem, setMensagem] = useState("");

  const carregar = useCallback(async () => {
    if (!UUID_RE.test(clanId)) {
      setErro("Clã não encontrado.");
      setLoading(false);
      return;
    }
    setLoading(true);
    const supabase = createClient();
    try {
      const d = await obterClan(supabase, clanId);
      setDetalhe(d);
      setErro("");
    } catch (e) {
      setDetalhe(null);
      setErro(e instanceof Error ? e.message : "Clã não encontrado.");
    } finally {
      setLoading(false);
    }
  }, [clanId]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  if (bloqueado) {
    return <ClanLockedNotice />;
  }

  async function acao() {
    if (!detalhe) return;
    setBusy(true);
    setErro("");
    const supabase = createClient();
    try {
      if (detalhe.solicitacao_pendente) {
        await cancelarSolicitacaoClan(supabase, detalhe.id);
      } else if (detalhe.privacidade === "aberto") {
        await entrarClan(supabase, detalhe.id);
        await refresh();
      } else {
        await solicitarEntradaClan(
          supabase,
          detalhe.id,
          mensagem.trim() || undefined
        );
      }
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível concluir.");
    } finally {
      setBusy(false);
    }
  }

  const cheio = detalhe
    ? detalhe.membros_total >= detalhe.max_membros
    : false;
  const podeEntrar = Boolean(detalhe && !temClan && !detalhe.sou_membro);

  return (
    <div className="space-y-4">
      <AprenderBackLink label="Voltar aos clãs" href="/cla" />

      {loading ? (
        <p className="text-sm text-muted">Carregando clã…</p>
      ) : !detalhe ? (
        <Card className="py-10 text-center text-sm text-muted">
          {erro || "Clã não encontrado."}
        </Card>
      ) : (
        <>
          <Card className="space-y-3">
            <div className="flex items-start gap-3">
              <ClanAvatar url={detalhe.avatar_url} tag={detalhe.tag} size="lg" />
              <div className="min-w-0 flex-1">
                <h1 className="text-xl font-bold">
                  {detalhe.nome}{" "}
                  <span className="text-muted">[{detalhe.tag}]</span>
                </h1>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span>
                    {detalhe.membros_total}/{detalhe.max_membros} membros
                  </span>
                  <span>· {detalhe.pontos_temporada} pts</span>
                  <span>
                    · {detalhe.vitorias}V / {detalhe.derrotas}D
                  </span>
                  <span className="inline-flex items-center gap-1">
                    {detalhe.privacidade === "fechado" ? (
                      <>
                        <Lock size={12} /> Pedido ao líder
                      </>
                    ) : (
                      <>
                        <DoorOpen size={12} /> Aberto
                      </>
                    )}
                  </span>
                </p>
                {detalhe.descricao ? (
                  <p className="mt-2 text-sm text-muted">{detalhe.descricao}</p>
                ) : (
                  <p className="mt-2 text-sm text-muted">Sem descrição.</p>
                )}
                {detalhe.sou_membro && detalhe.meu_papel ? (
                  <p className="mt-2 text-xs font-semibold text-accent">
                    Você é {CLAN_PAPEL_LABEL[detalhe.meu_papel]} neste clã
                  </p>
                ) : null}
              </div>
            </div>

            {podeEntrar && detalhe.privacidade === "fechado" ? (
              <textarea
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Mensagem ao pedir entrada (opcional)"
                maxLength={200}
                rows={2}
                className="w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm outline-none focus:border-accent/50"
              />
            ) : null}

            {podeEntrar ? (
              detalhe.solicitacao_pendente ? (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => void acao()}
                >
                  Cancelar pedido
                </Button>
              ) : cheio ? (
                <p className="text-xs font-bold text-muted">Clã cheio</p>
              ) : (
                <Button
                  size="sm"
                  disabled={busy}
                  variant={
                    detalhe.privacidade === "aberto" ? "duolingo" : "outline"
                  }
                  onClick={() => void acao()}
                >
                  {detalhe.privacidade === "aberto"
                    ? "Entrar no clã"
                    : "Pedir entrada"}
                </Button>
              )
            ) : null}
          </Card>

          <Card>
            <h2 className="text-sm font-bold">Membros</h2>
            <ul className="mt-2 space-y-2">
              {detalhe.membros.map((m) => (
                <li
                  key={m.profile_id}
                  className="rounded-xl border border-surface-border/60 px-2 py-1.5"
                >
                  <ClanMemberLink
                    username={m.username}
                    displayName={m.display_name}
                    avatarUrl={m.avatar_url}
                    papel={m.papel}
                  />
                </li>
              ))}
            </ul>
          </Card>
        </>
      )}

      {erro && detalhe ? (
        <p className="text-xs text-red-400">{erro}</p>
      ) : null}
    </div>
  );
}

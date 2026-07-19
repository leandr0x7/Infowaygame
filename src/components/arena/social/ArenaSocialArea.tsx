"use client";

import { useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { AmigoBuscaInput } from "./AmigoBuscaInput";
import { AmigosGrid } from "./AmigosGrid";
import { useAmigos } from "@/hooks/useAmigos";
import type { TrilhaDueloSlug } from "@/types/arena-duelo";
import type { useArenaMatchmaking } from "@/hooks/useArenaMatchmaking";

type MatchmakingApi = ReturnType<typeof useArenaMatchmaking>;

interface ArenaSocialAreaProps {
  matchmaking: MatchmakingApi;
}

export function ArenaSocialArea({ matchmaking }: ArenaSocialAreaProps) {
  const {
    amigos,
    pendentes,
    loading,
    erro,
    solicitarAmizade,
    responderPedido,
    clearErro,
  } = useAmigos();

  const [statusMsg, setStatusMsg] = useState("");
  const [statusErro, setStatusErro] = useState("");

  async function handleDesafiar(
    amigoId: string,
    amigoNome: string,
    slug: TrilhaDueloSlug,
    nome: string
  ) {
    clearErro();
    setStatusMsg("");
    setStatusErro("");
    const res = await matchmaking.enviarConvite(amigoId, amigoNome, slug, nome);
    if (!res.success) {
      setStatusErro(res.error);
      return;
    }
    setStatusMsg(`Convite enviado para ${amigoNome}!`);
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <AmigoBuscaInput
          onSolicitar={async (codigo) => {
            clearErro();
            const res = await solicitarAmizade(codigo);
            return {
              success: res.success,
              display_name: res.display_name,
              error: res.error,
            };
          }}
          loading={loading}
        />
        {erro && <p className="text-xs text-red-400">{erro}</p>}
      </Card>

      {pendentes.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Pedidos de amizade</h3>
            <Link href="/notificacoes" className="text-xs text-accent font-medium">
              Ver notificações
            </Link>
          </div>
          {pendentes.map((p) => (
            <Card key={p.id} className="flex items-center justify-between gap-2 py-3">
              <span className="text-sm font-medium">{p.display_name}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => responderPedido(p.id, false)}
                  className="text-xs text-muted px-2 py-1"
                >
                  Recusar
                </button>
                <button
                  type="button"
                  onClick={() => responderPedido(p.id, true)}
                  className="text-xs font-semibold text-accent px-2 py-1"
                >
                  Aceitar
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Seus amigos</h3>
          {!matchmaking.conectado && (
            <span className="text-[10px] text-muted">Conectando...</span>
          )}
        </div>
        <AmigosGrid
          amigos={amigos}
          onDesafiar={handleDesafiar}
          conviteEnviadoPara={matchmaking.conviteEnviado?.para_id ?? null}
          loading={loading}
          desafiarDisabled={!matchmaking.conectado}
        />
      </div>

      {statusErro && (
        <p className="text-center text-sm text-red-400">{statusErro}</p>
      )}

      {statusMsg && !statusErro && (
        <p className="text-center text-sm text-accent">{statusMsg}</p>
      )}

      {matchmaking.conviteEnviado && (
        <Card className="text-center py-4 border-accent/30 bg-accent/5">
          <p className="text-sm">
            Aguardando{" "}
            <span className="font-bold">
              {matchmaking.conviteEnviado.trilha_nome}
            </span>
            ...
          </p>
          <p className="text-xs text-muted mt-1">
            O amigo tem 30 segundos para aceitar
          </p>
        </Card>
      )}
    </div>
  );
}

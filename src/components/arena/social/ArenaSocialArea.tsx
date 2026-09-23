"use client";

import { useState } from "react";
import Link from "next/link";
import { RotateCcw } from "@/lib/icons/game";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AmigoBuscaInput } from "./AmigoBuscaInput";
import { AmigosGrid } from "./AmigosGrid";
import { useAmigos } from "@/hooks/useAmigos";
import { labelDueloDificuldade } from "@/types/arena-duelo";
import type { DueloNivelFiltro, TrilhaDueloSlug } from "@/types/arena-duelo";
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
  const [atualizando, setAtualizando] = useState(false);

  async function handleDesafiar(
    amigoId: string,
    amigoNome: string,
    slug: TrilhaDueloSlug,
    nome: string,
    dificuldade: DueloNivelFiltro,
    apostaPa = 0
  ) {
    clearErro();
    setStatusMsg("");
    setStatusErro("");
    const res = await matchmaking.enviarConvite(
      amigoId,
      amigoNome,
      slug,
      nome,
      dificuldade,
      { apostaPa }
    );
    if (!res.success) {
      setStatusErro(res.error);
      return;
    }
    setStatusMsg(
      apostaPa > 0
        ? `Convite enviado para ${amigoNome} — vale ${apostaPa} PA!`
        : `Convite enviado para ${amigoNome}!`
    );
  }

  function handleAtualizarPagina() {
    setAtualizando(true);
    matchmaking.reconectarLobby();
    // Hard reload: desbloqueia UI / Realtime quando o lobby “trava”.
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted">
            Se o desafio travar, atualize a página ou aguarde 3s para enviar de novo.
          </p>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={atualizando}
            onClick={handleAtualizarPagina}
            className="shrink-0 gap-1.5"
          >
            <RotateCcw size={14} className={atualizando ? "animate-spin" : undefined} />
            Atualizar
          </Button>
        </div>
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
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold">Seus amigos</h3>
          <div className="flex items-center gap-2">
            {!matchmaking.conectado && (
              <span className="text-[10px] text-muted">Conectando...</span>
            )}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={atualizando}
              onClick={handleAtualizarPagina}
              className="gap-1.5 text-xs"
            >
              <RotateCcw size={12} className={atualizando ? "animate-spin" : undefined} />
              Atualizar
            </Button>
          </div>
        </div>
        <AmigosGrid
          amigos={amigos}
          onDesafiar={handleDesafiar}
          conviteEnviadoPara={matchmaking.conviteEnviado?.para_id ?? null}
          podeReenviarConvite={matchmaking.podeReenviarConvite}
          onCancelarConvite={matchmaking.cancelarConviteEnviado}
          loading={loading}
          desafiarDisabled={!matchmaking.conectado}
        />
      </div>

      {statusErro && (
        <p className="text-center text-sm text-red-400">{statusErro}</p>
      )}

      {statusMsg && !statusErro && !matchmaking.conviteEnviado && (
        <p className="text-center text-sm text-accent">{statusMsg}</p>
      )}

      {matchmaking.conviteEnviado && (
        <Card className="space-y-3 py-4 text-center border-accent/30 bg-accent/5">
          <p className="text-sm">
            Aguardando{" "}
            <span className="font-bold">
              {matchmaking.conviteEnviado.trilha_nome}
            </span>
            {" · "}
            <span className="font-semibold text-accent">
              {labelDueloDificuldade(matchmaking.conviteEnviado.dificuldade)}
            </span>
            {(matchmaking.conviteEnviado.aposta_pa ?? 0) > 0 ? (
              <>
                {" · "}
                <span className="font-semibold text-accent">
                  vale {matchmaking.conviteEnviado.aposta_pa} PA
                </span>
              </>
            ) : null}
          </p>
          <p className="text-xs text-muted">
            {matchmaking.podeReenviarConvite
              ? "Você já pode enviar outro convite (o anterior ainda vale até o amigo responder)."
              : "O amigo tem 30 segundos para aceitar · em 3s você pode enviar de novo"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => void matchmaking.cancelarConviteEnviado()}
            >
              Cancelar envio
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={atualizando}
              onClick={handleAtualizarPagina}
              className="gap-1.5"
            >
              <RotateCcw size={14} className={atualizando ? "animate-spin" : undefined} />
              Atualizar página
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}

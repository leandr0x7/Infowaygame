"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  isSalaCustomFfa,
  type SalaCustomPayload,
  type SalaCustomTime,
} from "@/types/sala-custom";

interface SalaCustomLobbyProps {
  sala: SalaCustomPayload;
  senhaVisivel: string | null;
  loading?: boolean;
  erro?: string;
  onIniciar: () => void;
  onSair: () => void;
  onTrocarTime: (time: SalaCustomTime) => void | Promise<unknown>;
}

export function SalaCustomLobby({
  sala,
  senhaVisivel,
  loading,
  erro,
  onIniciar,
  onSair,
  onTrocarTime,
}: SalaCustomLobbyProps) {
  const ffa = isSalaCustomFfa(sala.formato);
  const timeA = sala.membros.filter((m) => m.time === "A");
  const timeB = sala.membros.filter((m) => m.time === "B");
  const cheio = sala.membros.length >= sala.capacidade;
  const porTime = sala.capacidade / 2;
  const podeIrA =
    !ffa && sala.meu_time !== "A" && timeA.length < porTime && !loading;
  const podeIrB =
    !ffa && sala.meu_time !== "B" && timeB.length < porTime && !loading;
  const podeIniciarFfa = sala.membros.length >= 2;
  const podeIniciar = ffa ? podeIniciarFfa : cheio;

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted">ID da sala</p>
            <p className="text-xl font-black tracking-widest text-accent">
              {sala.codigo}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => void copiar(sala.codigo)}
          >
            Copiar ID
          </Button>
        </div>
        {senhaVisivel && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-elevated px-3 py-2">
            <div>
              <p className="text-[10px] text-muted uppercase">Senha</p>
              <p className="font-mono font-semibold">{senhaVisivel}</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => void copiar(senhaVisivel)}
            >
              Copiar
            </Button>
          </div>
        )}
        <p className="text-xs text-muted">
          {ffa ? "Todos contra todos" : `Formato ${sala.formato}`} ·{" "}
          {sala.membros.length}
          {ffa ? `/${sala.capacidade}` : `/${sala.capacidade}`} jogadores ·{" "}
          {sala.trilha_slug}
          {sala.dificuldade
            ? ` · ${
                sala.dificuldade === "aleatorio"
                  ? "Aleatório"
                  : sala.dificuldade === "basico"
                    ? "Básico"
                    : sala.dificuldade === "avancado"
                      ? "Avançado"
                      : "Intermediário"
              }`
            : ""}
        </p>
      </Card>

      {ffa ? (
        <Card className="space-y-2">
          <p className="text-xs font-bold text-accent">
            Jogadores ({sala.membros.length})
          </p>
          <ul className="space-y-1.5">
            {sala.membros.map((m) => (
              <li
                key={m.profile_id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate font-medium">
                  {m.display_name}
                  {m.profile_id === sala.host_id ? " · dono" : ""}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-muted pt-1">
            Compartilhe o ID e a senha. O dono inicia quando houver pelo menos 2
            pessoas.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!podeIrA && sala.meu_time !== "A"}
            onClick={() => {
              if (podeIrA) void onTrocarTime("A");
            }}
            className={`rounded-2xl border p-3 space-y-2 text-left transition-colors ${
              sala.meu_time === "A"
                ? "border-sky-400/60 bg-sky-400/10"
                : podeIrA
                  ? "border-surface-border bg-surface-elevated hover:border-sky-400/50 cursor-pointer"
                  : "border-surface-border bg-surface-elevated opacity-60"
            }`}
            aria-label="Ir para o Time A"
          >
            <p className="text-xs font-bold text-sky-400">
              Time A ({timeA.length}/{porTime})
              {sala.meu_time === "A" ? " · você" : ""}
            </p>
            {timeA.map((m) => (
              <p key={m.profile_id} className="text-sm truncate">
                {m.display_name}
                {m.profile_id === sala.host_id ? " · host" : ""}
              </p>
            ))}
            {Array.from({ length: Math.max(0, porTime - timeA.length) }).map(
              (_, i) => (
                <p key={`a-empty-${i}`} className="text-sm text-muted">
                  Aguardando…
                </p>
              )
            )}
          </button>

          <button
            type="button"
            disabled={!podeIrB && sala.meu_time !== "B"}
            onClick={() => {
              if (podeIrB) void onTrocarTime("B");
            }}
            className={`rounded-2xl border p-3 space-y-2 text-left transition-colors ${
              sala.meu_time === "B"
                ? "border-rose-400/60 bg-rose-400/10"
                : podeIrB
                  ? "border-surface-border bg-surface-elevated hover:border-rose-400/50 cursor-pointer"
                  : "border-surface-border bg-surface-elevated opacity-60"
            }`}
            aria-label="Ir para o Time B"
          >
            <p className="text-xs font-bold text-rose-400">
              Time B ({timeB.length}/{porTime})
              {sala.meu_time === "B" ? " · você" : ""}
            </p>
            {timeB.map((m) => (
              <p key={m.profile_id} className="text-sm truncate">
                {m.display_name}
              </p>
            ))}
            {Array.from({ length: Math.max(0, porTime - timeB.length) }).map(
              (_, i) => (
                <p key={`b-empty-${i}`} className="text-sm text-muted">
                  Aguardando…
                </p>
              )
            )}
          </button>
        </div>
      )}

      {erro && <p className="text-sm text-red-400">{erro}</p>}

      {sala.sou_host ? (
        <Button
          fullWidth
          size="lg"
          variant="duolingo"
          disabled={!podeIniciar || loading}
          onClick={onIniciar}
        >
          {loading
            ? "Iniciando..."
            : podeIniciar
              ? "Iniciar partida"
              : ffa
                ? `Aguardando jogadores (${sala.membros.length}/2 mín.)`
                : `Aguardando jogadores (${sala.membros.length}/${sala.capacidade})`}
        </Button>
      ) : (
        <p className="text-center text-sm text-muted py-2">
          Aguardando o anfitrião iniciar a partida…
        </p>
      )}

      <Button fullWidth variant="ghost" disabled={loading} onClick={onSair}>
        {sala.sou_host ? "Cancelar sala" : "Sair do lobby"}
      </Button>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Pedido = { status: "pendente" | "aprovado" | "recusado"; resposta: string | null };

/**
 * Aluno no fim do curso que não fechou as essenciais por falta de tempo pede
 * a liberação da Informática Concurso; o pedido cai no painel do admin.
 */
export function PedidoLiberacaoConcurso() {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    void createClient()
      .from("avancada_pedidos")
      .select("status, resposta")
      .maybeSingle()
      .then(({ data }) => setPedido((data as Pedido | null) ?? null));
  }, []);

  async function enviar() {
    setEnviando(true);
    setErro("");
    const { error } = await createClient().rpc("solicitar_liberacao_avancada", { p_motivo: motivo });
    setEnviando(false);
    if (error) {
      setErro(error.message.replace(/^.*?ERROR:\s*/i, ""));
      return;
    }
    setPedido({ status: "pendente", resposta: null });
    setAberto(false);
  }

  if (pedido?.status === "pendente") {
    return (
      <p className="mt-3 rounded-xl bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-200">
        ⏳ Pedido de liberação enviado — aguardando a análise.
      </p>
    );
  }
  if (pedido?.status === "aprovado") {
    return (
      <p className="mt-3 rounded-xl bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200">
        🔓 Pedido aprovado! Atualize a página para abrir a trilha.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      {pedido?.status === "recusado" && (
        <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
          Pedido anterior não aprovado{pedido.resposta ? `: ${pedido.resposta}` : "."}
        </p>
      )}
      {!aberto ? (
        <button
          type="button"
          onClick={() => setAberto(true)}
          className="rounded-xl border border-red-400/50 bg-red-500/15 px-3 py-2 text-xs font-bold text-red-100 hover:bg-red-500/25"
        >
          Estou no fim do curso — pedir liberação
        </button>
      ) : (
        <div className="space-y-2 rounded-xl border border-red-400/30 bg-black/20 p-3">
          <p className="text-xs text-red-100/90">
            Conte em poucas palavras por que precisa da liberação (ex.: o curso está acabando e não deu tempo de
            fechar todas as trilhas).
          </p>
          <textarea
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            maxLength={500}
            rows={3}
            className="w-full rounded-lg border border-surface-border bg-surface-elevated px-2.5 py-2 text-sm"
            placeholder="Meu motivo é…"
          />
          {erro && <p className="text-xs text-rose-300">{erro}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={enviando || motivo.trim().length < 10}
              onClick={() => void enviar()}
              className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
            >
              {enviando ? "Enviando…" : "Enviar pedido"}
            </button>
            <button type="button" onClick={() => setAberto(false)} className="px-2 text-xs text-muted">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

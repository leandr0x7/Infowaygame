"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { AmigoBuscaInput } from "@/components/arena/social/AmigoBuscaInput";
import { AmigosGrid } from "@/components/arena/social/AmigosGrid";
import { useAmigos } from "@/hooks/useAmigos";

export default function AmigosPage() {
  const router = useRouter();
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

  const handleSolicitar = useCallback(
    async (codigo: string) => {
      clearErro();
      const res = await solicitarAmizade(codigo);
      if (res.success) {
        setStatusMsg(`Pedido enviado para ${res.display_name ?? "colega"}!`);
      }
      return {
        success: res.success,
        display_name: res.display_name,
        error: res.error,
      };
    },
    [clearErro, solicitarAmizade]
  );

  return (
    <div className="space-y-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Amigos</h1>
        <Link href="/pratica/duelo" className="text-xs text-accent font-medium">
          Duelo na Arena
        </Link>
      </div>

      <Card className="space-y-4">
        <AmigoBuscaInput onSolicitar={handleSolicitar} loading={loading} />
        {erro && <p className="text-xs text-red-400">{erro}</p>}
        {statusMsg && <p className="text-xs text-accent">{statusMsg}</p>}
      </Card>

      {pendentes.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-bold">Pedidos pendentes</h2>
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
        <h2 className="text-sm font-bold">Sua lista ({amigos.length})</h2>
        <AmigosGrid
          amigos={amigos}
          onDesafiar={(id, nome, _slug, _trilhaNome) => {
            router.push(`/pratica/duelo?amigo=${encodeURIComponent(id)}&nome=${encodeURIComponent(nome)}`);
          }}
          loading={loading}
        />
      </div>
    </div>
  );
}

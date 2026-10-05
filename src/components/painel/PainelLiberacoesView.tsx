"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type Pedido = {
  id: string;
  motivo: string;
  status: "pendente" | "aprovado" | "recusado";
  resposta: string | null;
  created_at: string;
  respondido_em: string | null;
  aluno: string;
  username: string;
  progresso_essenciais: number;
};

const COR = { pendente: "text-amber-300", aprovado: "text-emerald-300", recusado: "text-rose-300" } as const;

/** Pedidos de liberação da Informática Concurso (alunos no fim do curso). */
export function PainelLiberacoesView() {
  const supabase = createClient();
  const [lista, setLista] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [respostas, setRespostas] = useState<Record<string, string>>({});

  const carregar = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.rpc("painel_listar_pedidos_avancada");
    if (error) setErro(error.message);
    else setLista((data as Pedido[]) ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function responder(id: string, aprovar: boolean) {
    setBusy(id);
    setErro("");
    const { error } = await supabase.rpc("painel_responder_pedido_avancada", {
      p_id: id,
      p_aprovar: aprovar,
      p_resposta: respostas[id] ?? null,
    });
    setBusy(null);
    if (error) setErro(error.message);
    else void carregar();
  }

  const pendentes = lista.filter((p) => p.status === "pendente").length;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Liberação da Informática Concurso</h2>
        <p className="mt-1 text-sm text-muted">
          Alunos no fim do curso que não concluíram as 7 trilhas essenciais por falta de tempo.
          {pendentes > 0 && <b className="ml-1 text-amber-300">{pendentes} pendente(s).</b>}
        </p>
      </div>
      {erro && <p className="text-sm text-red-400">{erro}</p>}
      {loading ? (
        <p className="text-sm text-muted">Carregando…</p>
      ) : lista.length === 0 ? (
        <Card className="text-sm text-muted">Nenhum pedido ainda.</Card>
      ) : (
        lista.map((p) => (
          <Card key={p.id} className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-bold">{p.aluno}</p>
              <span className="text-xs text-muted">@{p.username}</span>
              <span className={`ml-auto text-xs font-bold uppercase ${COR[p.status]}`}>{p.status}</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>Trilhas essenciais: {p.progresso_essenciais}%</span>
              <div className="h-1.5 w-32 overflow-hidden rounded-full bg-surface-border">
                <div className="h-full bg-accent" style={{ width: `${p.progresso_essenciais}%` }} />
              </div>
              <span className="ml-auto">{new Date(p.created_at).toLocaleString("pt-BR")}</span>
            </div>
            <p className="rounded-lg bg-surface-elevated px-3 py-2 text-sm">“{p.motivo}”</p>
            {p.status === "pendente" ? (
              <>
                <input
                  value={respostas[p.id] ?? ""}
                  onChange={(e) => setRespostas((r) => ({ ...r, [p.id]: e.target.value }))}
                  maxLength={300}
                  placeholder="Mensagem para o aluno (opcional)"
                  className="w-full rounded-lg border border-surface-border bg-surface-elevated px-3 py-2 text-sm"
                />
                <div className="flex gap-2">
                  <Button size="sm" variant="duolingo" disabled={busy === p.id} onClick={() => void responder(p.id, true)}>
                    Aprovar
                  </Button>
                  <Button size="sm" variant="ghost" disabled={busy === p.id} onClick={() => void responder(p.id, false)}>
                    Recusar
                  </Button>
                </div>
              </>
            ) : (
              p.resposta && <p className="text-xs text-muted">Resposta: {p.resposta}</p>
            )}
          </Card>
        ))
      )}
    </div>
  );
}

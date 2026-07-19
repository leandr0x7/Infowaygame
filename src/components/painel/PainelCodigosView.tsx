"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  painelCriarCodigo,
  painelListarCodigos,
  type PainelCodigo,
} from "@/lib/data/painel";

function qrUrl(data: string) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(data)}`;
}

export function PainelCodigosView() {
  const supabase = createClient();
  const [lista, setLista] = useState<PainelCodigo[]>([]);
  const [codigo, setCodigo] = useState("");
  const [pontos, setPontos] = useState(10);
  const [mensagem, setMensagem] = useState(
    "Parabéns! Você recebeu {pontos} pontos no ranking da Arena."
  );
  const [maxUsos, setMaxUsos] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");
  const [criado, setCriado] = useState<PainelCodigo | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://app.local";

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setLista(await painelListarCodigos(supabase));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao listar");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const linkResgate = useMemo(() => {
    const c = criado?.codigo ?? codigo.trim().toUpperCase();
    if (!c) return "";
    return `${origin}/resgatar?c=${encodeURIComponent(c)}`;
  }, [origin, criado, codigo]);

  async function criar() {
    setBusy(true);
    setErro("");
    setMsg("");
    try {
      const row = await painelCriarCodigo(supabase, {
        codigo,
        pontos,
        mensagemSucesso: mensagem,
        maxUsos: maxUsos ? Number(maxUsos) : null,
      });
      setCriado(row);
      setMsg("Código criado.");
      setCodigo("");
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao criar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Códigos / QR</h2>
        <p className="text-sm text-muted">
          Tipo MVP: bônus fixo de pontos na Arena (`bonus_pontos`).
        </p>
      </div>

      <Card className="space-y-3">
        <label className="block text-xs">
          Código
          <input
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm uppercase"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="EX: INFOPLAY10"
          />
        </label>
        <label className="block text-xs">
          Pontos (1–500)
          <input
            type="number"
            min={1}
            max={500}
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={pontos}
            onChange={(e) => setPontos(Number(e.target.value))}
          />
        </label>
        <label className="block text-xs">
          Mensagem (use {"{pontos}"})
          <input
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
          />
        </label>
        <label className="block text-xs">
          Máx. usos totais (vazio = ilimitado)
          <input
            className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
            value={maxUsos}
            onChange={(e) => setMaxUsos(e.target.value)}
            placeholder="ex: 40"
          />
        </label>
        <Button type="button" disabled={busy || !codigo.trim()} onClick={() => void criar()}>
          Criar código
        </Button>
      </Card>

      {erro && <p className="text-sm text-red-400">{erro}</p>}
      {msg && <p className="text-sm text-[#58cc02]">{msg}</p>}

      {linkResgate && (
        <Card className="space-y-3 text-center">
          <p className="text-xs text-muted break-all">{linkResgate}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrUrl(linkResgate)}
            alt="QR do código"
            className="mx-auto rounded-lg bg-white p-2"
            width={220}
            height={220}
          />
          <p className="text-[11px] text-muted">
            Escaneie ou compartilhe o link. O aluno precisa estar logado (ou faz
            login e o código é resgatado em seguida).
          </p>
        </Card>
      )}

      <div className="space-y-2">
        <h3 className="font-bold text-sm">Códigos existentes</h3>
        {loading ? (
          <p className="text-sm text-muted">Carregando…</p>
        ) : (
          lista.map((c) => (
            <Card key={c.id} className="text-sm">
              <p className="font-mono font-bold">{c.codigo}</p>
              <p className="text-xs text-muted">
                +{c.pontos} PA · usos {c.usos}
                {c.max_usos != null ? `/${c.max_usos}` : ""} ·{" "}
                {c.ativo ? "ativo" : "off"}
              </p>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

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

type CodigoTab = "arena" | "moedas" | "qr_premios";

function qrUrl(data: string) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(data)}`;
}

type PainelCodigosViewProps = {
  /** Painel Dev pode criar códigos de pontos Arena; Gestor só moedas. */
  allowArenaCodes?: boolean;
};

export function PainelCodigosView({ allowArenaCodes = true }: PainelCodigosViewProps) {
  const supabase = createClient();
  const [tab, setTab] = useState<CodigoTab>(allowArenaCodes ? "arena" : "moedas");
  const [lista, setLista] = useState<PainelCodigo[]>([]);
  const [codigo, setCodigo] = useState("");
  const [valor, setValor] = useState(10);
  const [mensagem, setMensagem] = useState("");
  const [maxUsos, setMaxUsos] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [msg, setMsg] = useState("");
  const [criado, setCriado] = useState<PainelCodigo | null>(null);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://app.local";

  const tipoAtual = tab === "moedas" ? "bonus_moedas" : "bonus_pontos";

  const mensagemPadrao =
    tab === "moedas"
      ? "Parabéns! Você recebeu {pontos} moedas."
      : "Parabéns! Você recebeu {pontos} pontos no ranking da Arena.";

  useEffect(() => {
    setMensagem(mensagemPadrao);
  }, [tab, mensagemPadrao]);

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

  const listaFiltrada = useMemo(
    () => lista.filter((c) => c.tipo === tipoAtual),
    [lista, tipoAtual]
  );

  async function criar() {
    setBusy(true);
    setErro("");
    setMsg("");
    try {
      const row = await painelCriarCodigo(supabase, {
        codigo,
        pontos: valor,
        tipo: tipoAtual,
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

  const tabs: { id: CodigoTab; label: string; show: boolean }[] = [
    { id: "arena", label: "Pontos Arena", show: allowArenaCodes },
    { id: "moedas", label: "Códigos de moedas", show: true },
    { id: "qr_premios", label: "QR de prêmios", show: true },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-bold">Códigos e resgates</h2>
        <p className="text-sm text-muted">
          Gere códigos resgatáveis pelos alunos em{" "}
          <span className="font-mono text-xs">/resgatar?c=…</span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs
          .filter((t) => t.show)
          .map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setCriado(null);
                setErro("");
                setMsg("");
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors ${
                tab === t.id
                  ? "border-accent bg-accent/15 text-accent"
                  : "border-surface-border text-muted hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
      </div>

      {tab === "qr_premios" ? (
        <Card className="space-y-3 border-dashed p-6 text-center">
          <span className="inline-block rounded-full bg-accent/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-accent">
            Muito em breve
          </span>
          <h3 className="text-lg font-bold">QR codes de prêmios e itens</h3>
          <p className="text-sm text-muted max-w-md mx-auto">
            Em breve você poderá gerar QR codes vinculados a itens da loja,
            conquistas especiais e recompensas físicas. Por enquanto use os
            códigos de moedas ou pontos Arena.
          </p>
          <div className="mx-auto mt-4 h-40 w-40 rounded-xl border-2 border-dashed border-surface-border flex items-center justify-center text-muted text-xs">
            QR placeholder
          </div>
        </Card>
      ) : (
        <>
          <Card className="space-y-3">
            <p className="text-xs text-muted">
              {tab === "moedas"
                ? "Tipo `bonus_moedas` — credita em profiles.moedas (loja/conquistas)."
                : "Tipo `bonus_pontos` — bônus fixo na Arena (PA)."}
            </p>
            <label className="block text-xs">
              Código
              <input
                className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm uppercase"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder={tab === "moedas" ? "EX: MOEDAS50" : "EX: INFOPLAY10"}
              />
            </label>
            <label className="block text-xs">
              {tab === "moedas" ? "Moedas (1–500)" : "Pontos Arena (1–500)"}
              <input
                type="number"
                min={1}
                max={500}
                className="mt-1 w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm"
                value={valor}
                onChange={(e) => setValor(Number(e.target.value))}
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
            <Button
              type="button"
              disabled={busy || !codigo.trim()}
              onClick={() => void criar()}
            >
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
                Escaneie ou compartilhe o link. O aluno precisa estar logado.
              </p>
            </Card>
          )}

          <div className="space-y-2">
            <h3 className="font-bold text-sm">
              Códigos existentes — {tab === "moedas" ? "moedas" : "Arena"}
            </h3>
            {loading ? (
              <p className="text-sm text-muted">Carregando…</p>
            ) : listaFiltrada.length === 0 ? (
              <p className="text-sm text-muted">Nenhum código deste tipo.</p>
            ) : (
              listaFiltrada.map((c) => (
                <Card key={c.id} className="text-sm">
                  <p className="font-mono font-bold">{c.codigo}</p>
                  <p className="text-xs text-muted">
                    +{c.pontos} {tab === "moedas" ? "moedas" : "PA"} · usos {c.usos}
                    {c.max_usos != null ? `/${c.max_usos}` : ""} ·{" "}
                    {c.ativo ? "ativo" : "off"}
                  </p>
                </Card>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

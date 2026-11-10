"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  painelBuscarPerfisEmblema,
  painelConcederEmblemaMarco,
  painelListarEmblemasMarco,
  painelRemoverEmblemaMarco,
  type PainelEmblemaMarco,
  type PainelPerfilEmblema,
} from "@/lib/data/emblemas-marco";

function formatarQuando(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PainelEmblemasView() {
  const supabase = createClient();
  const [lista, setLista] = useState<PainelEmblemaMarco[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");
  const [slugAtivo, setSlugAtivo] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [resultados, setResultados] = useState<PainelPerfilEmblema[]>([]);
  const [escolhido, setEscolhido] = useState<PainelPerfilEmblema | null>(null);
  const [busy, setBusy] = useState(false);
  const [removerSlug, setRemoverSlug] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro("");
    try {
      setLista(await painelListarEmblemasMarco(supabase));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar emblemas");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  useEffect(() => {
    const q = busca.trim();
    if (q.length < 1) {
      setResultados([]);
      return;
    }
    let cancelled = false;
    const t = setTimeout(() => {
      void painelBuscarPerfisEmblema(supabase, q)
        .then((rows) => {
          if (!cancelled) setResultados(rows);
        })
        .catch(() => {
          if (!cancelled) setResultados([]);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [supabase, busca]);

  async function conceder() {
    if (!slugAtivo || !escolhido) {
      setErro("Escolha o emblema e o usuário.");
      return;
    }
    setBusy(true);
    setErro("");
    setOk("");
    try {
      await painelConcederEmblemaMarco(supabase, slugAtivo, escolhido.id);
      setOk(
        `Emblema concedido a ${escolhido.display_name}. Notificação enviada.`
      );
      setEscolhido(null);
      setBusca("");
      setResultados([]);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao conceder");
    } finally {
      setBusy(false);
    }
  }

  async function confirmarRemover() {
    if (!removerSlug) return;
    setBusy(true);
    setErro("");
    setOk("");
    try {
      await painelRemoverEmblemaMarco(supabase, removerSlug);
      setOk("Titular removido. O emblema volta a ficar livre (auto ou painel).");
      setRemoverSlug(null);
      await carregar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao remover");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold">Emblemas de marco</h1>
        <p className="mt-1 text-sm text-muted">
          Tags exclusivas: primeiro a 1.000 / 10.000 / 20.000 / 30.000 PA. Só um titular
          por emblema. Ao cruzar o limiar sem dono, o sistema concede
          automaticamente (20k e 30k inclusos) e avisa no sino.
        </p>
      </div>

      {erro ? (
        <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {erro}
        </p>
      ) : null}
      {ok ? (
        <p className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-300">
          {ok}
        </p>
      ) : null}

      <Card className="space-y-3 p-4">
        <h2 className="text-sm font-bold">Conceder manualmente</h2>
        <div className="flex flex-wrap gap-2">
          {lista.map((e) => (
            <button
              key={e.slug}
              type="button"
              disabled={!!e.titular}
              onClick={() => setSlugAtivo(e.slug)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold ${
                slugAtivo === e.slug
                  ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-100"
                  : e.titular
                    ? "cursor-not-allowed border-surface-border opacity-40"
                    : "border-surface-border bg-surface-elevated hover:border-cyan-500/30"
              }`}
            >
              <Image
                src={e.icone_path}
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 object-contain"
                unoptimized
              />
              {e.nome}
            </button>
          ))}
        </div>

        <Input
          label="Buscar usuário"
          placeholder="username ou nome…"
          value={busca}
          onChange={(ev) => {
            setBusca(ev.target.value);
            setEscolhido(null);
          }}
        />

        {resultados.length > 0 && !escolhido ? (
          <ul className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-surface-border">
            {resultados.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-surface-elevated"
                  onClick={() => {
                    setEscolhido(p);
                    setBusca(p.username);
                    setResultados([]);
                  }}
                >
                  <span className="font-semibold">{p.display_name}</span>
                  <span className="text-muted">@{p.username}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        {escolhido ? (
          <p className="text-sm">
            Selecionado:{" "}
            <strong>{escolhido.display_name}</strong> (@{escolhido.username})
          </p>
        ) : null}

        <Button
          disabled={busy || !slugAtivo || !escolhido}
          onClick={() => void conceder()}
        >
          Conceder e notificar
        </Button>
      </Card>

      <Card className="space-y-3 p-4">
        <h2 className="text-sm font-bold">Titulares atuais</h2>
        {loading ? (
          <p className="text-sm text-muted">Carregando…</p>
        ) : (
          <ul className="space-y-3">
            {lista.map((e) => (
              <li
                key={e.id}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-surface-border bg-surface-elevated px-3 py-3"
              >
                <Image
                  src={e.icone_path}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                  unoptimized
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{e.nome}</p>
                  <p className="text-xs text-muted">{e.descricao}</p>
                  {e.titular ? (
                    <p className="mt-1 text-sm">
                      Titular:{" "}
                      <strong>{e.titular.display_name}</strong> (@
                      {e.titular.username}) ·{" "}
                      {e.titular.automatico ? "auto" : "painel"} ·{" "}
                      {formatarQuando(e.titular.concedido_em)}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-amber-300/90">
                      Livre — próximo a cruzar o limiar ou concessão no painel
                    </p>
                  )}
                </div>
                {e.titular ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => setRemoverSlug(e.slug)}
                  >
                    Remover titular
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={!!removerSlug}
        title="Remover titular?"
        message="O emblema fica livre de novo. O usuário perde a tag e a galeria desse marco."
        confirmLabel="Remover"
        onConfirm={() => void confirmarRemover()}
        onCancel={() => setRemoverSlug(null)}
      />
    </div>
  );
}

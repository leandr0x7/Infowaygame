"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LojaLockedNotice } from "@/components/loja/LojaLockedNotice";
import { useAreaBloqueada } from "@/hooks/useAreasApp";
import {
  comprarItemLoja,
  desequiparItemLoja,
  equiparItemLoja,
  fetchLoja,
} from "@/lib/data/loja";
import type { LojaItem, LojaPayload } from "@/types/database";
import { Coins } from "@/lib/icons/game";
import {
  readPageSession,
  useMainScrollMemory,
  writePageSession,
} from "@/lib/page-session";

let lojaMemo: { at: number; data: LojaPayload } | null = null;
const LOJA_MEMO_TTL_MS = 60_000;

type Tab = "consumivel" | "tag" | "moldura";

const TABS: { id: Tab; label: string }[] = [
  { id: "consumivel", label: "Consumíveis" },
  { id: "tag", label: "Tags" },
  { id: "moldura", label: "Molduras" },
];

export default function LojaPage() {
  const lojaBloqueada = useAreaBloqueada("loja");
  if (lojaBloqueada) {
    return <LojaLockedNotice />;
  }
  return <LojaPageContent />;
}

function LojaPageContent() {
  useMainScrollMemory("loja");
  const [tab, setTab] = useState<Tab>(() => {
    const saved = readPageSession<Tab>("loja-tab");
    return saved === "consumivel" || saved === "tag" || saved === "moldura"
      ? saved
      : "consumivel";
  });
  const [loja, setLoja] = useState<LojaPayload | null>(
    () =>
      lojaMemo && Date.now() - lojaMemo.at < LOJA_MEMO_TTL_MS
        ? lojaMemo.data
        : null
  );
  const [loading, setLoading] = useState(!loja);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const supabase = createClient();
    await supabase.rpc("sincronizar_ofensiva");
    const data = await fetchLoja(supabase);
    lojaMemo = { at: Date.now(), data };
    setLoja(data);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await reload();
      } catch (e) {
        console.error(e);
        setErro("Não foi possível carregar a loja.");
      } finally {
        setLoading(false);
      }
    })();
  }, [reload]);

  const owned = useMemo(() => {
    const set = new Set((loja?.compras ?? []).map((c) => c.item_id));
    return set;
  }, [loja]);

  const itens = useMemo(
    () => (loja?.itens ?? []).filter((i) => i.tipo === tab),
    [loja, tab]
  );

  async function handleComprar(item: LojaItem) {
    setErro(null);
    setMsg(null);
    setBusyId(item.id);
    try {
      const supabase = createClient();
      const res = await comprarItemLoja(supabase, item.id);
      await reload();
      window.dispatchEvent(new Event("profile-stats-changed"));
      if (res.efeito === "restaurar_ofensiva") {
        setMsg(`Ofensiva restaurada: ${res.dias_restaurados} dias!`);
      } else {
        setMsg(`Comprou: ${item.nome}`);
      }
    } catch (e: unknown) {
      const message =
        e && typeof e === "object" && "message" in e
          ? String((e as { message: string }).message)
          : "Falha na compra.";
      setErro(message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleEquipar(item: LojaItem) {
    setErro(null);
    setMsg(null);
    setBusyId(item.id);
    try {
      const supabase = createClient();
      await equiparItemLoja(supabase, item.id);
      await reload();
      setMsg(`Equipado: ${item.nome}`);
    } catch (e: unknown) {
      const message =
        e && typeof e === "object" && "message" in e
          ? String((e as { message: string }).message)
          : "Falha ao equipar.";
      setErro(message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDesequipar(tipo: "tag" | "moldura") {
    setBusyId(tipo);
    try {
      const supabase = createClient();
      await desequiparItemLoja(supabase, tipo);
      await reload();
      setMsg("Item removido do perfil.");
    } catch (e: unknown) {
      const message =
        e && typeof e === "object" && "message" in e
          ? String((e as { message: string }).message)
          : "Falha ao desequipar.";
      setErro(message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted py-8 text-center">Carregando loja…</p>;
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Loja</h1>
          <p className="text-sm text-muted mt-0.5">
            Gaste moedas das conquistas em ofensiva e cosméticos.
          </p>
        </div>
        <Link href="/perfil" className="text-sm text-accent font-medium">
          Perfil
        </Link>
      </div>

      <Card className="flex items-center justify-between gap-3 py-3 px-4">
        <div>
          <p className="text-[10px] uppercase text-muted font-bold tracking-wide">
            Seu saldo
          </p>
          <p className="flex items-center gap-2 text-2xl font-black text-yellow-300 tabular-nums">
            <Coins size={28} className="shrink-0" />
            {loja?.moedas ?? 0}
            <span className="text-sm font-semibold text-yellow-300/80">
              moedas
            </span>
          </p>
        </div>
        {(loja?.ofensiva_perdida_dias ?? 0) > 0 && (
          <p className="text-xs text-sky-300 text-right max-w-[10rem]">
            Ofensiva perdida: {loja?.ofensiva_perdida_dias} dias — use Recuperar
            ofensiva
          </p>
        )}
      </Card>

      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              writePageSession("loja-tab", t.id);
            }}
            className={`flex-1 rounded-xl py-2 text-sm font-semibold transition-colors ${
              tab === t.id
                ? "bg-accent text-white"
                : "bg-surface-elevated text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {erro && <p className="text-sm text-red-400">{erro}</p>}
      {msg && <p className="text-sm text-accent">{msg}</p>}

      <div className="space-y-3">
        {itens.map((item) => {
          const possui = owned.has(item.id);
          const equipado =
            (item.tipo === "tag" && loja?.tag_equipada_id === item.id) ||
            (item.tipo === "moldura" && loja?.moldura_equipada_id === item.id);
          const restoreBlocked =
            item.slug === "restaurar_ofensiva" &&
            (loja?.ofensiva_perdida_dias ?? 0) <= 0;
          const semMoedas = (loja?.moedas ?? 0) < item.preco_moedas;

          return (
            <Card key={item.id} className="space-y-2 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{item.nome}</p>
                  <p className="text-xs text-muted mt-0.5">{item.descricao}</p>
                  {item.tipo === "tag" && item.payload?.texto && (
                    <span className="mt-2 inline-flex rounded-full border border-surface-border px-2 py-0.5 text-[11px] font-bold">
                      {String(item.payload.texto)}
                    </span>
                  )}
                  {item.tipo === "moldura" && (
                    <div
                      className={`mt-2 h-10 w-10 rounded-full bg-surface-elevated ${String(item.payload?.cssClass ?? "")}`}
                    />
                  )}
                </div>
                <p className="flex items-center gap-1 text-sm font-black text-yellow-300 tabular-nums shrink-0">
                  <Coins size={18} className="shrink-0" />
                  {item.preco_moedas}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {item.tipo === "consumivel" ? (
                  <Button
                    size="sm"
                    variant="duolingo"
                    disabled={
                      busyId === item.id || restoreBlocked || semMoedas
                    }
                    onClick={() => void handleComprar(item)}
                  >
                    {busyId === item.id
                      ? "…"
                      : restoreBlocked
                        ? "Nada a recuperar"
                        : "Comprar e usar"}
                  </Button>
                ) : possui ? (
                  <>
                    {equipado ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busyId === item.id}
                        onClick={() =>
                          void handleDesequipar(item.tipo as "tag" | "moldura")
                        }
                      >
                        Desequipar
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="duolingo"
                        disabled={busyId === item.id}
                        onClick={() => void handleEquipar(item)}
                      >
                        Equipar
                      </Button>
                    )}
                    <span className="self-center text-[11px] text-muted">
                      Já possui
                    </span>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="duolingo"
                    disabled={busyId === item.id || semMoedas}
                    onClick={() => void handleComprar(item)}
                  >
                    {busyId === item.id
                      ? "…"
                      : semMoedas
                        ? "Sem moedas"
                        : "Comprar"}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  GiBackpack,
  GiFireShield,
  GiLightningFrequency,
  GiLockedChest,
  GiMedal,
  GiPhotoCamera,
  GiRing,
  GiScrollUnfurled,
  GiSparkles,
} from "react-icons/gi";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { BauRoleta } from "@/components/loja/BauRoleta";
import { progressoRequisito, requisitoCumprido, rotuloRequisito } from "@/components/loja/LojaPreview";
import { LojaItemCard, LojaItemSheet, Preco, type EstadoItem } from "@/components/loja/LojaItemCard";
import { useAreaBloqueada } from "@/hooks/useAreasApp";
import {
  abrirBauLoja,
  comprarItemLoja,
  desequiparItemLoja,
  equiparItemLoja,
  fetchLoja,
  usarBoostLoja,
  usarSalvaOfensiva,
  type PremioBau,
} from "@/lib/data/loja";
import type { LojaItem, LojaItemTipo, LojaPayload, LojaRaridade } from "@/types/database";
import { Coins } from "@/lib/icons/game";
import { readPageSession, useMainScrollMemory, writePageSession } from "@/lib/page-session";

let lojaMemo: { at: number; data: LojaPayload } | null = null;
const LOJA_MEMO_TTL_MS = 30_000;

type Tab = "meus" | "bau" | "boost" | "banner" | "moldura" | "medalha" | "efeito_nome" | "tag" | "consumivel";
type Equipavel = "tag" | "moldura" | "medalha" | "efeito_nome" | "banner";
type CategoriaBanner = "todos" | "anime" | "filmes" | "animais" | "feminino" | "masculino" | "paisagem";

const TABS: { id: Tab; label: string; Icone: IconType; dica: string }[] = [
  { id: "bau", label: "Baús", Icone: GiLockedChest, dica: "Toque num baú para ver o que pode vir." },
  { id: "boost", label: "Impulso", Icone: GiLightningFrequency, dica: "Valem só na Ranqueada. Ficam guardados até você usar." },
  { id: "banner", label: "Banners", Icone: GiPhotoCamera, dica: "Aparecem no seu perfil, no ranking e para os amigos." },
  { id: "moldura", label: "Molduras", Icone: GiRing, dica: "Enfeitam a sua foto de perfil." },
  { id: "medalha", label: "Medalhas", Icone: GiMedal, dica: "Só para quem conquistou. Aparecem ao lado do nome." },
  { id: "efeito_nome", label: "Nomes", Icone: GiSparkles, dica: "Efeito no seu nome no perfil, ranking e chat." },
  { id: "tag", label: "Títulos", Icone: GiScrollUnfurled, dica: "Aparecem embaixo do seu nome no perfil." },
  { id: "consumivel", label: "Extras", Icone: GiFireShield, dica: "Salva-ofensiva: guarde para quando perder a ofensiva." },
  { id: "meus", label: "Meus itens", Icone: GiBackpack, dica: "Tudo o que você tem. Toque para equipar ou usar." },
];

const CATEGORIAS_BANNER: { id: CategoriaBanner; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "anime", label: "Animes" },
  { id: "filmes", label: "Filmes" },
  { id: "animais", label: "Animais" },
  { id: "feminino", label: "Femininos" },
  { id: "masculino", label: "Masculinos" },
  { id: "paisagem", label: "Paisagens" },
];

const EQUIPAVEIS: Equipavel[] = ["banner", "moldura", "medalha", "efeito_nome", "tag"];
const NOME_TIPO: Record<Equipavel, string> = {
  banner: "Banners",
  moldura: "Molduras",
  medalha: "Medalhas",
  efeito_nome: "Efeitos de nome",
  tag: "Títulos",
};
const PESO_RARIDADE: Record<LojaRaridade, number> = { lendario: 4, epico: 3, raro: 2, comum: 1 };

export default function LojaPage() {
  // Todos podem abrir a vitrine; compra só se a área estiver liberada (painel).
  const compraTravada = useAreaBloqueada("loja");
  return <LojaPageContent compraTravada={compraTravada} />;
}

function msgErro(e: unknown, padrao: string) {
  return e && typeof e === "object" && "message" in e ? String((e as { message: string }).message) : padrao;
}

function LojaPageContent({ compraTravada }: { compraTravada: boolean }) {
  useMainScrollMemory("loja");
  const [tab, setTab] = useState<Tab>(() => {
    const saved = readPageSession<Tab>("loja-tab");
    return TABS.some((t) => t.id === saved) ? (saved as Tab) : "bau";
  });
  const [categoria, setCategoria] = useState<CategoriaBanner>("todos");
  const [loja, setLoja] = useState<LojaPayload | null>(() => (lojaMemo && Date.now() - lojaMemo.at < LOJA_MEMO_TTL_MS ? lojaMemo.data : null));
  const [loading, setLoading] = useState(!loja);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [selId, setSelId] = useState<string | null>(null);
  const [roleta, setRoleta] = useState<{ nome: string; tira: PremioBau[]; indice: number; premio: PremioBau } | null>(null);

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

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const owned = useMemo(() => new Set((loja?.compras ?? []).map((c) => c.item_id)), [loja]);
  const invMap = useMemo(() => new Map((loja?.inventario ?? []).map((i) => [i.item_id, i.quantidade])), [loja]);
  const porSlug = useMemo(() => new Map((loja?.itens ?? []).map((i) => [i.slug, i])), [loja]);
  const perdida = loja?.ofensiva_perdida_dias ?? 0;

  const itens = useMemo(() => {
    let lista = (loja?.itens ?? []).filter((i) => i.tipo === tab);
    if (tab === "banner" && categoria !== "todos") lista = lista.filter((i) => (i.payload.categoria ?? "paisagem") === categoria);
    if (tab === "banner" || tab === "moldura") {
      // mais raros em cima
      lista = [...lista].sort(
        (a, b) => PESO_RARIDADE[b.raridade ?? "comum"] - PESO_RARIDADE[a.raridade ?? "comum"] || b.preco_moedas - a.preco_moedas
      );
    }
    return lista;
  }, [loja, tab, categoria]);

  const guardados = useMemo(() => (loja?.itens ?? []).filter((i) => (invMap.get(i.id) ?? 0) > 0), [loja, invMap]);
  const meusCosmeticos = useMemo(
    () => (loja?.itens ?? []).filter((i) => owned.has(i.id) && (EQUIPAVEIS as string[]).includes(i.tipo)),
    [loja, owned]
  );
  const totalMeus = meusCosmeticos.length + guardados.reduce((s, i) => s + (invMap.get(i.id) ?? 0), 0);
  const sel = selId ? (loja?.itens ?? []).find((i) => i.id === selId) ?? null : null;

  function equipadoId(tipo: LojaItemTipo) {
    switch (tipo) {
      case "tag": return loja?.tag_equipada_id;
      case "moldura": return loja?.moldura_equipada_id;
      case "banner": return loja?.banner_equipado_id;
      case "efeito_nome": return loja?.efeito_nome_equipado_id;
      case "medalha": return loja?.medalha_equipada_id;
      default: return null;
    }
  }

  function estadoDe(item: LojaItem): EstadoItem {
    const possui = owned.has(item.id);
    const requisito = rotuloRequisito(item.requisito);
    const requisitoOk = requisitoCumprido(item.requisito, loja?.progresso);
    return {
      possui,
      equipado: possui && equipadoId(item.tipo) === item.id,
      qtd: invMap.get(item.id) ?? 0,
      bloqueado: !!requisito && !requisitoOk && !possui,
      compraTravada,
      requisito,
      requisitoOk,
      progresso: progressoRequisito(item.requisito, loja?.progresso),
    };
  }

  async function executar(id: string, fn: () => Promise<void>) {
    setErro(null);
    setBusyId(id);
    try {
      await fn();
    } catch (e) {
      setErro(msgErro(e, "Algo deu errado."));
    } finally {
      setBusyId(null);
    }
  }

  const comprar = (item: LojaItem) =>
    executar(item.id, async () => {
      if (compraTravada) {
        throw new Error(
          "As compras da loja ainda não estão liberadas para a sua conta."
        );
      }
      await comprarItemLoja(createClient(), item.id);
      await reload();
      window.dispatchEvent(new Event("profile-stats-changed"));
      if (item.tipo === "bau" || item.tipo === "boost" || item.tipo === "consumivel") setToast(`${item.nome} guardado em Meus itens.`);
      else setToast(`Comprou ${item.nome}! Agora é só equipar.`);
    });

  const equipar = (item: LojaItem) =>
    executar(item.id, async () => {
      await equiparItemLoja(createClient(), item.id);
      await reload();
      setSelId(null);
      setToast(`Equipado: ${item.nome}`);
    });

  const desequipar = (item: LojaItem) =>
    executar(item.id, async () => {
      await desequiparItemLoja(createClient(), item.tipo as Equipavel);
      await reload();
      setSelId(null);
      setToast("Item removido do perfil.");
    });

  const usarBoost = (item: LojaItem) =>
    executar(item.id, async () => {
      await usarBoostLoja(createClient(), item.id);
      await reload();
      setSelId(null);
      setToast(`${item.nome} ativado! Vale na Ranqueada.`);
    });

  const usarSalva = (item: LojaItem) =>
    executar(item.id, async () => {
      const r = await usarSalvaOfensiva(createClient());
      await reload();
      window.dispatchEvent(new Event("profile-stats-changed"));
      setSelId(null);
      setToast(`Ofensiva recuperada: ${r.dias_total ?? r.dias_restaurados} dias! Estude hoje para ela continuar.`);
    });

  const abrirBau = (item: LojaItem) =>
    executar(item.id, async () => {
      const r = await abrirBauLoja(createClient(), item.id);
      setSelId(null);
      setRoleta({ nome: item.nome, tira: r.tira, indice: r.indice, premio: r.premio });
      window.dispatchEvent(new Event("profile-stats-changed"));
    });

  function trocarTab(t: Tab) {
    setTab(t);
    writePageSession("loja-tab", t);
  }

  function abrirItem(item: LojaItem) {
    setErro(null);
    setSelId(item.id);
  }

  if (loading) {
    return <p className="py-8 text-center text-sm text-muted">Carregando loja…</p>;
  }

  const boosts = loja?.boosts;
  const escudoAte = boosts?.escudo_ate ? new Date(boosts.escudo_ate) : null;
  const ativos: string[] = [];
  if (boosts && boosts.mult_partidas > 0) ativos.push(`⚡ ${boosts.mult_fator}× PA · ${boosts.mult_partidas} partida${boosts.mult_partidas > 1 ? "s" : ""}`);
  if (escudoAte && escudoAte.getTime() > Date.now()) ativos.push(`🛡️ Escudo até ${escudoAte.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`);

  const nomeBoost = (slug: string) => porSlug.get(slug)?.nome ?? "Impulso";
  const tabAtual = TABS.find((t) => t.id === tab)!;
  const salva = porSlug.get("restaurar_ofensiva");
  const salvasGuardadas = salva ? invMap.get(salva.id) ?? 0 : 0;
  const moedas = loja?.moedas ?? 0;

  function acoes(item: LojaItem, e: EstadoItem) {
    const ocupado = busyId === item.id;
    const semMoedas = moedas < item.preco_moedas;
    const botaoComprar = (rotulo = "Comprar") => (
      <Button
        fullWidth
        variant="duolingo"
        disabled={ocupado || semMoedas || e.bloqueado || !!e.compraTravada}
        onClick={() => void comprar(item)}
      >
        {ocupado
          ? "…"
          : e.compraTravada
            ? "Compra em breve"
            : e.bloqueado
              ? "Bloqueado: conquiste primeiro"
              : semMoedas
                ? `Faltam ${(item.preco_moedas - moedas).toLocaleString("pt-BR")} moedas`
                : (
                  <span className="inline-flex items-center gap-2">
                    {rotulo} · <Preco valor={item.preco_moedas} className="!text-white" />
                  </span>
                )}
      </Button>
    );

    if (item.tipo === "bau") {
      return (
        <>
          {e.qtd > 0 && (
            <Button fullWidth variant="duolingo" disabled={ocupado} onClick={() => void abrirBau(item)}>
              {ocupado ? "…" : `Abrir agora (${e.qtd})`}
            </Button>
          )}
          {botaoComprar(e.qtd > 0 ? "Comprar mais um" : "Comprar")}
        </>
      );
    }
    if (item.tipo === "boost") {
      const grupo = typeof item.payload.grupo_semanal === "string" ? item.payload.grupo_semanal : null;
      const limite = loja?.limite_semanal ?? 4;
      const feitos = grupo ? (loja?.compras_semana?.[grupo] ?? 0) : 0;
      return (
        <>
          {e.qtd > 0 && (
            <Button fullWidth variant="duolingo" disabled={ocupado} onClick={() => void usarBoost(item)}>
              {ocupado ? "…" : `Usar agora (${e.qtd})`}
            </Button>
          )}
          {grupo && feitos >= limite ? (
            <p className="text-center text-xs font-semibold text-amber-300">Limite da semana atingido ({limite}/{limite}). Libera de novo na segunda-feira.</p>
          ) : (
            botaoComprar(e.qtd > 0 ? "Comprar mais um" : "Comprar")
          )}
          {grupo && (
            <p className="text-center text-[11px] text-muted">
              Compras desta semana: {feitos}/{limite}
              {grupo !== "triplo" ? ` (vale para todos os ${grupo === "dobro" ? "Dobros de PA" : "Escudos"})` : ""}
            </p>
          )}
        </>
      );
    }
    if (item.tipo === "consumivel") {
      return (
        <>
          {e.qtd > 0 && (
            <Button fullWidth variant="duolingo" disabled={ocupado || perdida <= 0} onClick={() => void usarSalva(item)}>
              {ocupado ? "…" : perdida > 0 ? `Recuperar ofensiva de ${perdida} dias` : "Usar (só quando perder a ofensiva)"}
            </Button>
          )}
          {e.qtd >= 5 ? <p className="text-center text-xs text-muted">Você já tem o máximo (5).</p> : botaoComprar(e.qtd > 0 ? "Guardar mais um" : "Comprar e guardar")}
        </>
      );
    }
    if (e.possui && !e.equipado && item.requisito?.top1_atual && !e.requisitoOk) {
      return (
        <Button fullWidth variant="outline" disabled>
          Só o 1º lugar atual da Arena pode usar
        </Button>
      );
    }
    if (e.possui) {
      return e.equipado ? (
        <Button fullWidth variant="outline" disabled={ocupado} onClick={() => void desequipar(item)}>
          Tirar do perfil
        </Button>
      ) : (
        <Button fullWidth variant="duolingo" disabled={ocupado} onClick={() => void equipar(item)}>
          {ocupado ? "…" : "Equipar"}
        </Button>
      );
    }
    return botaoComprar();
  }

  const grade = (lista: LojaItem[]) => (
    <div className="grid grid-cols-2 gap-3">
      {lista.map((item) => (
        <LojaItemCard key={item.id} item={item} estado={estadoDe(item)} onAbrir={() => abrirItem(item)} />
      ))}
    </div>
  );

  return (
    <div className="space-y-4 pb-8">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="text-2xl font-black">Loja</h1>
          <Link href="/perfil" className="text-xs font-semibold text-accent">
            Ver meu perfil →
          </Link>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-yellow-400/30 bg-yellow-400/10 px-3 py-2">
          <Coins size={26} className="shrink-0" />
          <div className="leading-none">
            <p className="text-lg font-black tabular-nums text-yellow-300">{moedas.toLocaleString("pt-BR")}</p>
            <p className="text-[10px] font-bold uppercase text-yellow-300/70">moedas</p>
          </div>
        </div>
      </div>

      {/* Ofensiva perdida */}
      {perdida > 0 && salva && (
        <div className="flex items-center gap-3 rounded-2xl border border-orange-400/40 bg-gradient-to-r from-orange-500/20 to-red-500/10 p-3">
          <GiFireShield size={34} className="shrink-0 text-orange-400" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-black">Você perdeu {perdida} dias de ofensiva</p>
            <p className="text-[11px] text-muted">
              {salvasGuardadas > 0 ? `Você tem ${salvasGuardadas} salva-ofensiva guardado.` : "Recupere antes de estudar hoje, senão ela some."}
            </p>
          </div>
          <Button size="sm" variant="duolingo" onClick={() => abrirItem(salva)}>
            Recuperar
          </Button>
        </div>
      )}

      {ativos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ativos.map((a) => (
            <span key={a} className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
              {a}
            </span>
          ))}
        </div>
      )}

      {/* Abas */}
      <div className="sticky top-0 z-20 -mx-4 bg-background/95 px-4 py-2 backdrop-blur">
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-9">
          {TABS.map(({ id, label, Icone }) => {
            const ativo = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => trocarTab(id)}
                className={`relative flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-bold transition-colors ${
                  ativo ? "bg-accent text-white" : "bg-surface-elevated text-muted hover:text-foreground"
                }`}
              >
                <Icone size={20} />
                <span className="truncate">{label}</span>
                {id === "meus" && totalMeus > 0 && (
                  <span className="absolute -right-1 -top-1 rounded-full bg-amber-400 px-1.5 text-[9px] font-black text-black">{totalMeus}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-muted">{tabAtual.dica}</p>

      {erro && !sel && <p className="text-sm text-red-400">{erro}</p>}

      {tab === "meus" ? (
        <div className="space-y-5">
          <section className="space-y-2">
            <h2 className="text-sm font-black">Guardados na mochila</h2>
            {guardados.length === 0 ? (
              <p className="text-xs text-muted">Nada guardado. Baús, impulsos e salva-ofensivas que você comprar ficam aqui.</p>
            ) : (
              grade(guardados)
            )}
          </section>
          {EQUIPAVEIS.map((tipo) => {
            const lista = meusCosmeticos.filter((i) => i.tipo === tipo);
            return (
              <section key={tipo} className="space-y-2">
                <h2 className="text-sm font-black">
                  {NOME_TIPO[tipo]} <span className="font-semibold text-muted">({lista.length})</span>
                </h2>
                {lista.length === 0 ? (
                  <button type="button" onClick={() => trocarTab(tipo)} className="text-xs font-semibold text-accent">
                    Você ainda não tem nenhum. Ver na loja →
                  </button>
                ) : (
                  grade(lista)
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <>
          {tab === "banner" && (
            <div className="flex gap-1.5 overflow-x-auto">
              {CATEGORIAS_BANNER.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoria(c.id)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${categoria === c.id ? "bg-white text-black" : "bg-surface-elevated text-muted"}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}
          {grade(itens)}
        </>
      )}

      <LojaItemSheet item={sel} estado={sel ? estadoDe(sel) : null} erro={erro} nomeBoost={nomeBoost} onFechar={() => setSelId(null)}>
        {sel && acoes(sel, estadoDe(sel))}
      </LojaItemSheet>

      {toast && (
        <div className="fixed inset-x-0 bottom-24 z-[90] flex justify-center px-4">
          <p className="rounded-2xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-black shadow-xl">{toast}</p>
        </div>
      )}

      {roleta && (
        <BauRoleta
          nomeBau={roleta.nome}
          tira={roleta.tira}
          indice={roleta.indice}
          premio={roleta.premio}
          onFechar={() => {
            setRoleta(null);
            void reload();
          }}
        />
      )}
    </div>
  );
}

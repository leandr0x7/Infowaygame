"use client";

import { useCallback, useEffect, useState } from "react";
import { Gift, Minus, Plus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { painelBuscarUsuariosLiberacao } from "@/lib/data/areas-app";

type Usuario = { id: string; username: string; display_name: string; role: string };
type ItemLoja = { id: string; slug: string; nome: string; tipo: string; raridade: string | null };
type PresenteEnviado = {
  id: string;
  titulo: string;
  mensagem: string;
  itens: { nome: string; quantidade: number }[];
  moedas: number;
  criado_em: string;
  destinatario: string;
  destinatario_username: string;
  enviado_por: string | null;
};

const TIPO_LABEL: Record<string, string> = {
  consumivel: "Consumível",
  boost: "Boost",
  bau: "Baú",
  tag: "Tag",
  moldura: "Moldura",
  medalha: "Medalha",
  efeito_nome: "Efeito de nome",
  banner: "Banner",
};
const EMPILHAVEL = new Set(["consumivel", "boost", "bau"]);

export function PainelPresentesView() {
  const [busca, setBusca] = useState("");
  const [sugestoes, setSugestoes] = useState<Usuario[]>([]);
  const [destinatarios, setDestinatarios] = useState<Usuario[]>([]);
  const [titulo, setTitulo] = useState("Presente para você 🎁");
  const [mensagem, setMensagem] = useState("");
  const [itens, setItens] = useState<ItemLoja[]>([]);
  const [qtd, setQtd] = useState<Record<string, number>>({});
  const [moedas, setMoedas] = useState(0);
  const [filtroItem, setFiltroItem] = useState("");
  const [historico, setHistorico] = useState<PresenteEnviado[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  const carregarHistorico = useCallback(async () => {
    const { data } = await createClient().rpc("painel_listar_presentes", { p_limit: 50 });
    setHistorico((data as PresenteEnviado[]) ?? []);
  }, []);

  useEffect(() => {
    void createClient()
      .from("loja_itens")
      .select("id, slug, nome, tipo, raridade, ordem")
      .eq("ativo", true)
      .order("ordem")
      .then(({ data }) => {
        // empilháveis (salva-ofensiva, boosts, baús) primeiro
        const lista = ((data as ItemLoja[]) ?? []).sort(
          (a, b) => Number(EMPILHAVEL.has(b.tipo)) - Number(EMPILHAVEL.has(a.tipo))
        );
        setItens(lista);
      });
    void carregarHistorico();
  }, [carregarHistorico]);

  useEffect(() => {
    const termo = busca.trim();
    if (termo.length < 2) {
      setSugestoes([]);
      return;
    }
    const t = setTimeout(() => {
      painelBuscarUsuariosLiberacao(createClient(), { busca: termo, limit: 8 })
        .then(setSugestoes)
        .catch(() => setSugestoes([]));
    }, 250);
    return () => clearTimeout(t);
  }, [busca]);

  const setQuantidade = (item: ItemLoja, n: number) => {
    const max = EMPILHAVEL.has(item.tipo) ? 99 : 1;
    setQtd((q) => {
      const novo = { ...q };
      const v = Math.max(0, Math.min(max, n));
      if (v === 0) delete novo[item.id];
      else novo[item.id] = v;
      return novo;
    });
  };

  const escolhidos = itens.filter((i) => qtd[i.id]);
  const itensVisiveis = itens.filter((i) => i.nome.toLowerCase().includes(filtroItem.trim().toLowerCase()));

  async function enviar() {
    setAviso(null);
    setEnviando(true);
    const { data, error } = await createClient().rpc("painel_enviar_presente", {
      p_profile_ids: destinatarios.map((d) => d.id),
      p_titulo: titulo,
      p_mensagem: mensagem,
      p_itens: escolhidos.map((i) => ({ item_id: i.id, quantidade: qtd[i.id] })),
      p_moedas: moedas,
    });
    setEnviando(false);
    if (error) {
      setAviso({ ok: false, texto: error.message });
      return;
    }
    const n = (data as { enviados: number }).enviados;
    setAviso({ ok: true, texto: `Presente enviado para ${n} jogador${n === 1 ? "" : "es"}! Eles recebem no sino de notificações.` });
    setDestinatarios([]);
    setQtd({});
    setMoedas(0);
    setMensagem("");
    void carregarHistorico();
  }

  const podeEnviar = destinatarios.length > 0 && titulo.trim() && mensagem.trim() && (escolhidos.length > 0 || moedas > 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-black">
          <Gift size={22} className="text-accent" /> Presentes
        </h1>
        <p className="text-sm text-muted">
          Os itens caem direto na mochila (ou na coleção, se for cosmético) e o jogador recebe a mensagem nas notificações.
        </p>
      </div>

      <Card className="space-y-3">
        <p className="text-sm font-bold">1. Para quem</p>
        <input
          className="w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm"
          placeholder="Buscar por nome ou usuário..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        {sugestoes.length > 0 && (
          <ul className="divide-y divide-surface-border rounded-xl border border-surface-border">
            {sugestoes.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-surface-border/40"
                  onClick={() => {
                    if (!destinatarios.some((d) => d.id === u.id)) setDestinatarios([...destinatarios, u]);
                    setBusca("");
                    setSugestoes([]);
                  }}
                >
                  <span className="truncate font-medium">{u.display_name}</span>
                  <span className="text-xs text-muted">@{u.username}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {destinatarios.length === 0 && <p className="text-xs text-muted">Nenhum jogador escolhido.</p>}
          {destinatarios.map((d) => (
            <span key={d.id} className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent">
              {d.display_name}
              <button type="button" aria-label={`Remover ${d.display_name}`} onClick={() => setDestinatarios(destinatarios.filter((x) => x.id !== d.id))}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </Card>

      <Card className="space-y-3">
        <p className="text-sm font-bold">2. Mensagem</p>
        <input
          className="w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm"
          maxLength={80}
          placeholder="Título da notificação"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
        />
        <textarea
          className="min-h-24 w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm"
          maxLength={600}
          placeholder="Ex.: Parabéns pela dedicação nesta temporada!"
          value={mensagem}
          onChange={(e) => setMensagem(e.target.value)}
        />
        <p className="text-[11px] text-muted">A lista de itens é adicionada automaticamente no fim da mensagem.</p>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-bold">3. Itens</p>
          <input
            className="w-40 rounded-lg border border-surface-border bg-background px-2 py-1 text-xs"
            placeholder="Filtrar itens..."
            value={filtroItem}
            onChange={(e) => setFiltroItem(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-border/30 px-3 py-2">
          <span className="text-sm font-semibold">🪙 Moedas</span>
          <input
            type="number"
            min={0}
            max={100000}
            className="w-28 rounded-lg border border-surface-border bg-background px-2 py-1 text-right text-sm"
            value={moedas}
            onChange={(e) => setMoedas(Math.max(0, Math.min(100000, Number(e.target.value) || 0)))}
          />
        </div>
        <ul className="max-h-96 space-y-1 overflow-y-auto pr-1">
          {itensVisiveis.map((item) => {
            const n = qtd[item.id] ?? 0;
            return (
              <li
                key={item.id}
                className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${n ? "bg-accent/10 ring-1 ring-accent/40" : "bg-surface-border/20"}`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.nome}</p>
                  <p className="text-[10px] uppercase tracking-wide text-muted">
                    {TIPO_LABEL[item.tipo] ?? item.tipo}
                    {item.raridade ? ` · ${item.raridade}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Menos"
                  className="rounded-lg border border-surface-border p-1 disabled:opacity-30"
                  disabled={n === 0}
                  onClick={() => setQuantidade(item, n - 1)}
                >
                  <Minus size={14} />
                </button>
                <span className="w-6 text-center font-bold tabular-nums">{n}</span>
                <button
                  type="button"
                  aria-label="Mais"
                  className="rounded-lg border border-surface-border p-1 disabled:opacity-30"
                  disabled={!EMPILHAVEL.has(item.tipo) && n >= 1}
                  onClick={() => setQuantidade(item, n + 1)}
                >
                  <Plus size={14} />
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      {aviso && (
        <p className={`rounded-xl px-3 py-2 text-sm ${aviso.ok ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"}`}>{aviso.texto}</p>
      )}
      <Button fullWidth size="lg" disabled={!podeEnviar || enviando} onClick={() => void enviar()}>
        {enviando
          ? "Enviando..."
          : `Enviar presente${destinatarios.length > 1 ? ` para ${destinatarios.length} jogadores` : ""}`}
      </Button>

      <Card className="space-y-2">
        <p className="text-sm font-bold">Últimos presentes enviados</p>
        {historico.length === 0 && <p className="text-xs text-muted">Nenhum presente enviado ainda.</p>}
        <ul className="divide-y divide-surface-border">
          {historico.map((h) => (
            <li key={h.id} className="py-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="truncate font-semibold">
                  {h.destinatario} <span className="text-xs font-normal text-muted">@{h.destinatario_username}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">{new Date(h.criado_em).toLocaleString("pt-BR")}</span>
              </div>
              <p className="text-xs text-muted">{h.titulo}</p>
              <p className="text-xs">
                {[...h.itens.map((i) => `${i.quantidade}× ${i.nome}`), ...(h.moedas ? [`${h.moedas} moedas`] : [])].join(", ")}
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

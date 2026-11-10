"use client";

import { useEffect, useState } from "react";
import { ChevronRight, Eye, Globe, Monitor, Plus, TriangleAlert, X } from "lucide-react";
import { ArenaBackLink } from "@/components/arena/ArenaHub";
import { palavrasDoTema, type ImpostorPalavra, type ImpostorTema } from "@/lib/impostor/impostor";
import { ImpostorOnline, TemaGrid, Toggle, btnPrimario, btnSecundario, inputCls, useTemas } from "@/components/impostor/ImpostorOnline";

type Tela = "inicio" | "local" | "online";

function sortear<T>(lista: T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

function embaralhar<T>(lista: T[]): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Temas (navegar pelas palavras) ──────────────────────────────────────────

function Temas({ temas }: { temas: ImpostorTema[] }) {
  const [aberto, setAberto] = useState<ImpostorTema | null>(null);
  const [palavras, setPalavras] = useState<ImpostorPalavra[] | null>(null);

  useEffect(() => {
    if (!aberto) return;
    setPalavras(null);
    palavrasDoTema(aberto.slug).then(setPalavras).catch(() => setPalavras([]));
  }, [aberto]);

  return (
    <div className="space-y-3">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">Temas</p>
      <div className="grid grid-cols-3 gap-2">
        {temas.map((t) => (
          <button
            key={t.slug}
            type="button"
            onClick={() => setAberto(aberto?.slug === t.slug ? null : t)}
            className={`overflow-hidden rounded-2xl border text-left transition ${
              aberto?.slug === t.slug ? "border-violet-400" : "border-surface-border hover:border-violet-400/50"
            }`}
          >
            <div className="flex h-14 items-center justify-center bg-violet-500/10 text-2xl">{t.emoji}</div>
            <div className="bg-surface-elevated px-2 py-1.5">
              <p className="truncate text-xs font-bold text-foreground">{t.nome}</p>
              <p className="text-[10px] text-muted">{t.total} palavras</p>
            </div>
          </button>
        ))}
      </div>
      {aberto && (
        <div className="rounded-2xl border border-surface-border bg-surface-elevated p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-bold text-foreground">
              {aberto.emoji} {aberto.nome} · {aberto.total} palavras
            </p>
            <button type="button" onClick={() => setAberto(null)} className="text-muted" aria-label="Fechar">
              <X size={18} />
            </button>
          </div>
          <p className="mb-2 text-xs text-muted">
            Cada rodada, todos recebem uma palavra deste tema — exceto o impostor, que precisa fingir que sabe qual é.
          </p>
          {palavras === null ? (
            <p className="text-sm text-muted">Carregando...</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {palavras.map((p) => (
                <span key={p.palavra} className="rounded-full bg-violet-500/15 px-2.5 py-1 text-xs font-medium text-violet-200">
                  {p.palavra}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Modo Local (passa o celular de mão em mão) ──────────────────────────────

type Local =
  | { fase: "config" }
  | { fase: "revelar"; idx: number; visivel: boolean }
  | { fase: "discussao" }
  | { fase: "votacao" }
  | { fase: "fim"; impostorVenceu: boolean; motivo: string; eliminado: number | null };

interface Rodada {
  palavra: ImpostorPalavra;
  impostores: number[];
  primeiro: number;
}

function ModoLocal({ temas, onVoltar }: { temas: ImpostorTema[]; onVoltar: () => void }) {
  const [jogadores, setJogadores] = useState<string[]>(["", "", ""]);
  const [tema, setTema] = useState("classico");
  const [dica, setDica] = useState(false);
  const [dois, setDois] = useState(false);
  const [estado, setEstado] = useState<Local>({ fase: "config" });
  const [rodada, setRodada] = useState<Rodada | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const nomes = jogadores.map((n, i) => n.trim() || `Jogador ${i + 1}`);
  const n = jogadores.length;
  const ehImpostor = (i: number) => rodada?.impostores.includes(i) ?? false;

  async function comecar() {
    setErro("");
    setCarregando(true);
    try {
      const palavras = await palavrasDoTema(tema);
      if (!palavras.length) throw new Error("Esse tema ainda não tem palavras.");
      const qtd = dois && n >= 7 ? 2 : 1;
      const impostores = embaralhar(nomes.map((_, i) => i)).slice(0, qtd);
      const primeiro = sortear(nomes.map((_, i) => i).filter((i) => !impostores.includes(i)));
      setRodada({ palavra: sortear(palavras), impostores, primeiro });
      setEstado({ fase: "revelar", idx: 0, visivel: false });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao sortear a palavra.");
    } finally {
      setCarregando(false);
    }
  }

  if (estado.fase === "config") {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Modo Local</h1>
          <p className="mt-1 text-sm text-muted">No mesmo celular, passando de mão em mão</p>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Jogadores ({n})</p>
          {jogadores.map((nome, i) => (
            <div key={i} className="flex gap-2">
              <input
                className={inputCls}
                value={nome}
                maxLength={20}
                placeholder={`Jogador ${i + 1}`}
                onChange={(e) => setJogadores(jogadores.map((x, j) => (j === i ? e.target.value : x)))}
              />
              {n > 3 && (
                <button
                  type="button"
                  aria-label="Remover jogador"
                  onClick={() => setJogadores(jogadores.filter((_, j) => j !== i))}
                  className="shrink-0 rounded-2xl border border-surface-border px-3 text-muted hover:text-red-300"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
          {n < 15 && (
            <button type="button" className={btnSecundario} onClick={() => setJogadores([...jogadores, ""])}>
              <Plus size={16} /> Adicionar jogador
            </button>
          )}
        </div>
        <div>
          <p className="mb-2 text-sm font-semibold text-foreground">Tema</p>
          <TemaGrid temas={temas} valor={tema} onChange={setTema} />
        </div>
        <Toggle titulo="Dica para o impostor" descricao="O impostor recebe uma pista vaga do assunto da palavra." valor={dica} onChange={setDica} />
        <Toggle
          titulo="Dois impostores"
          descricao={n < 7 ? "(Mínimo: 7 jogadores)" : "Dois jogadores recebem a função de impostor."}
          valor={dois && n >= 7}
          desabilitado={n < 7}
          onChange={setDois}
        />
        {erro && <p className="rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-300">{erro}</p>}
        <button type="button" className={btnPrimario} disabled={carregando} onClick={() => void comecar()}>
          {carregando ? "Sorteando..." : "▶ Começar"}
        </button>
        <button type="button" onClick={onVoltar} className="mx-auto block text-sm text-muted hover:text-foreground">
          Voltar
        </button>
      </div>
    );
  }

  if (!rodada) return null;

  if (estado.fase === "revelar") {
    const { idx, visivel } = estado;
    const imp = ehImpostor(idx);
    const ultimo = idx === n - 1;
    return (
      <div className="space-y-5 pt-4 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-muted">
          Jogador {idx + 1} de {n}
        </p>
        {!visivel ? (
          <>
            <h1 className="text-3xl font-black text-foreground">Passe para {nomes[idx]}</h1>
            <p className="text-sm text-muted">Só {nomes[idx]} pode olhar a tela agora.</p>
            <button type="button" className={btnPrimario} onClick={() => setEstado({ fase: "revelar", idx, visivel: true })}>
              <Eye size={18} /> Ver minha função
            </button>
          </>
        ) : (
          <>
            {imp ? (
              <div className="rounded-3xl bg-red-600 p-6 text-white">
                <TriangleAlert size={36} className="mx-auto" />
                <p className="mt-2 text-2xl font-black">Você é o Impostor</p>
                <p className="text-sm text-white/85">Finja saber e engane os outros!</p>
                {dica && <p className="mt-3 rounded-xl bg-black/20 px-3 py-2 text-sm">Dica: o assunto é “{rodada.palavra.categoria}”</p>}
              </div>
            ) : (
              <div className="rounded-3xl border border-surface-border bg-surface-elevated p-6">
                <p className="text-xs font-bold uppercase tracking-widest text-muted">Sua palavra secreta</p>
                <p className="mt-2 text-4xl font-black text-foreground">{rodada.palavra.palavra}</p>
              </div>
            )}
            <button
              type="button"
              className={btnPrimario}
              onClick={() => setEstado(ultimo ? { fase: "discussao" } : { fase: "revelar", idx: idx + 1, visivel: false })}
            >
              {ultimo ? "Todos viram · começar" : "Esconder e passar"}
            </button>
          </>
        )}
      </div>
    );
  }

  if (estado.fase === "discussao") {
    const ordem = [...nomes.slice(rodada.primeiro), ...nomes.slice(0, rodada.primeiro)];
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-black tracking-tight text-foreground">Discussão</h1>
        <div className="rounded-3xl bg-violet-700 p-4 text-white">
          <p className="font-bold">Cada um fala UMA palavra ligada à palavra secreta, na ordem:</p>
          <ol className="mt-2 list-inside list-decimal space-y-0.5 text-sm text-white/90">
            {ordem.map((nome, i) => (
              <li key={i}>{nome}</li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-white/75">Façam 3 rodadas. Depois discutam livremente e votem.</p>
        </div>
        <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3 text-sm text-amber-100">
          Regra da casa: se o impostor disser a palavra secreta na última rodada, ele vence na hora!
        </div>
        <button type="button" className={btnPrimario} onClick={() => setEstado({ fase: "votacao" })}>
          Ir para a votação
        </button>
      </div>
    );
  }

  if (estado.fase === "votacao") {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-black tracking-tight text-foreground">Votação</h1>
        <p className="text-sm text-muted">Votem juntos e toquem em quem a maioria escolheu.</p>
        <ul className="space-y-2">
          {nomes.map((nome, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() =>
                  setEstado({
                    fase: "fim",
                    impostorVenceu: !ehImpostor(i),
                    motivo: ehImpostor(i) ? "A tripulação descobriu o impostor!" : "Votaram em um inocente — o impostor escapou.",
                    eliminado: i,
                  })
                }
                className="w-full rounded-2xl border border-surface-border bg-surface-elevated p-3 text-left font-semibold text-foreground hover:border-red-400/60"
              >
                {nome}
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className={btnSecundario}
          onClick={() => setEstado({ fase: "fim", impostorVenceu: true, motivo: "O impostor acertou a palavra secreta na última rodada!", eliminado: null })}
        >
          O impostor disse a palavra na última rodada
        </button>
      </div>
    );
  }

  const { impostorVenceu, motivo, eliminado } = estado;
  return (
    <div className="space-y-4">
      <div className={`rounded-3xl p-5 text-center text-white ${impostorVenceu ? "bg-red-600" : "bg-emerald-600"}`}>
        <p className="text-2xl font-black">{impostorVenceu ? "O impostor venceu" : "A tripulação venceu"}</p>
        <p className="mt-1 text-sm text-white/85">{motivo}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-surface-border bg-surface-elevated p-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Palavra secreta</p>
          <p className="mt-1 text-lg font-black text-foreground">{rodada.palavra.palavra}</p>
        </div>
        <div className="rounded-2xl border border-surface-border bg-surface-elevated p-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Impostor</p>
          {rodada.impostores.map((i) => (
            <p key={i} className="mt-1 text-lg font-black text-red-300">
              {nomes[i]}
            </p>
          ))}
        </div>
      </div>
      {eliminado != null && <p className="text-center text-sm text-muted">Eliminado: {nomes[eliminado]}</p>}
      <button type="button" className={btnPrimario} disabled={carregando} onClick={() => void comecar()}>
        ▶ Jogar de novo
      </button>
      <button type="button" className={btnSecundario} onClick={() => setEstado({ fase: "config" })}>
        Mudar jogadores ou tema
      </button>
    </div>
  );
}

// ── Tela inicial ────────────────────────────────────────────────────────────

export function ImpostorGame() {
  const [tela, setTela] = useState<Tela>("inicio");
  const temas = useTemas();

  return (
    <div className="mx-auto max-w-lg space-y-4 pb-10">
      {tela === "inicio" ? (
        <ArenaBackLink label="Voltar à Arena" />
      ) : (
        <button type="button" onClick={() => setTela("inicio")} className="py-3 text-sm text-muted hover:text-violet-300">
          ← Jogo do Impostor
        </button>
      )}

      {tela === "inicio" && (
        <div className="space-y-6">
          <div className="pt-2 text-center">
            <h1 className="text-4xl font-black tracking-tight text-foreground">
              Quem é o <span className="text-violet-400">Impostor</span>?
            </h1>
            <p className="mt-2 text-sm text-muted">Descubra o impostor entre seus amigos!</p>
          </div>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setTela("local")}
              className="flex w-full items-center gap-4 rounded-3xl bg-violet-700 p-4 text-left text-white shadow-lg shadow-violet-700/30 transition active:scale-[0.98]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                <Monitor size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold">Local</span>
                <span className="block text-xs text-white/80">No mesmo celular, passando de mão em mão</span>
              </span>
              <ChevronRight size={20} />
            </button>
            <button
              type="button"
              onClick={() => setTela("online")}
              className="flex w-full items-center gap-4 rounded-3xl border-2 border-violet-400/50 bg-violet-500/10 p-4 text-left transition active:scale-[0.98]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white">
                <Globe size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold text-violet-200">Online</span>
                <span className="block text-xs text-muted">Cada um no seu celular, em qualquer lugar</span>
              </span>
              <ChevronRight size={20} className="text-violet-300" />
            </button>
          </div>

          <div className="rounded-2xl border border-surface-border bg-surface-elevated p-4 text-sm text-foreground/85">
            <p className="mb-1 font-bold text-foreground">Como jogar</p>
            <ol className="list-inside list-decimal space-y-1 text-xs text-muted">
              <li>Todos recebem a mesma palavra secreta — menos o impostor.</li>
              <li>Na sua vez, diga UMA palavra ligada à palavra secreta (sem entregá-la).</li>
              <li>Depois das rodadas, discutam e votem em quem parece ser o impostor.</li>
              <li>Pegou o impostor? A tripulação vence. Errou ou empatou? Vitória do impostor.</li>
              <li>Se o impostor digitar a palavra secreta na última rodada, ele vence na hora!</li>
            </ol>
          </div>

          <Temas temas={temas} />
        </div>
      )}

      {tela === "local" && <ModoLocal temas={temas} onVoltar={() => setTela("inicio")} />}
      {tela === "online" && <ImpostorOnline />}
    </div>
  );
}

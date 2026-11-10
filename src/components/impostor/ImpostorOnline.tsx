"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Check,
  Copy,
  Crown,
  Globe,
  Lock,
  LogIn,
  LogOut,
  Mic,
  MicOff,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  SkipForward,
  TriangleAlert,
  X,
} from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import {
  IMPOSTOR_MAX_JOGADORES,
  listarSalasAbertas,
  listarTemasImpostor,
  segundosRestantes,
  useImpostorSala,
  type ImpostorSala,
  type ImpostorSalaAberta,
  type ImpostorTema,
} from "@/lib/impostor/impostor";

// ── Peças compartilhadas (também usadas no modo Local) ──────────────────────

export const btnPrimario =
  "flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 px-5 py-3.5 text-base font-bold text-white shadow-lg shadow-violet-600/25 transition active:scale-[0.98] hover:bg-violet-500 disabled:pointer-events-none disabled:opacity-50";
export const btnSecundario =
  "flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-500/15 px-5 py-3 text-sm font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:pointer-events-none disabled:opacity-50";
export const inputCls =
  "w-full rounded-2xl border border-surface-border bg-surface-elevated px-4 py-3 text-foreground placeholder:text-muted focus:border-violet-400 focus:outline-none";

export function useTemas() {
  const [temas, setTemas] = useState<ImpostorTema[]>([]);
  useEffect(() => {
    listarTemasImpostor().then(setTemas).catch(() => setTemas([]));
  }, []);
  return temas;
}

export function TemaGrid({ temas, valor, onChange }: { temas: ImpostorTema[]; valor: string; onChange: (slug: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {temas.map((t) => (
        <button
          key={t.slug}
          type="button"
          onClick={() => onChange(t.slug)}
          className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition ${
            valor === t.slug
              ? "border-violet-400 bg-violet-500/15 text-violet-200"
              : "border-surface-border bg-surface-elevated text-foreground hover:border-violet-400/50"
          }`}
        >
          <span className="text-lg" aria-hidden>
            {t.emoji}
          </span>
          <span className="min-w-0 flex-1 truncate">{t.nome}</span>
          <span className="text-[10px] font-normal text-muted">{t.total}</span>
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  titulo,
  descricao,
  valor,
  onChange,
  desabilitado,
}: {
  titulo: string;
  descricao: string;
  valor: boolean;
  onChange: (v: boolean) => void;
  desabilitado?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={desabilitado}
      onClick={() => onChange(!valor)}
      className="flex w-full items-center gap-3 rounded-2xl border border-surface-border bg-surface-elevated p-4 text-left disabled:opacity-45"
      role="switch"
      aria-checked={valor}
    >
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-foreground">{titulo}</p>
        <p className="text-xs text-muted">{descricao}</p>
      </div>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${valor ? "bg-violet-600" : "bg-surface-border"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${valor ? "left-[22px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}

function Rotulo({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-sm font-semibold text-foreground">{children}</p>;
}

function Avatar({ nome, destaque }: { nome: string; destaque?: boolean }) {
  return (
    <span
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
        destaque ? "bg-violet-600" : "bg-violet-900/70"
      }`}
    >
      {nome.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}

function Erro({ texto }: { texto: string }) {
  if (!texto) return null;
  return <p className="rounded-xl bg-red-500/15 px-3 py-2 text-sm text-red-300">{texto}</p>;
}

// ── Entrada: criar / entrar ─────────────────────────────────────────────────

function EntradaOnline({ api }: { api: ReturnType<typeof useImpostorSala> }) {
  const { profile } = useProfile();
  const temas = useTemas();
  const [aba, setAba] = useState<"criar" | "entrar">("entrar");
  const [nome, setNome] = useState("");
  const [nomeSala, setNomeSala] = useState("");
  const [publica, setPublica] = useState(true);
  const [tema, setTema] = useState("classico");
  const [codigo, setCodigo] = useState("");
  const [salas, setSalas] = useState<ImpostorSalaAberta[] | null>(null);

  useEffect(() => {
    if (!nome && profile?.display_name) setNome(profile.display_name.slice(0, 20));
  }, [profile?.display_name, nome]);

  const atualizar = () => {
    setSalas(null);
    listarSalasAbertas().then(setSalas).catch(() => setSalas([]));
  };
  useEffect(atualizar, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-foreground">Modo Online</h1>
        <p className="mt-1 text-sm text-muted">Cada jogador usa seu próprio celular</p>
      </div>

      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-violet-500/10 p-1">
        {(["criar", "entrar"] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => {
              setAba(a);
              api.limparErro();
            }}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
              aba === a ? "bg-violet-600 text-white shadow" : "text-foreground/80"
            }`}
          >
            {a === "criar" ? <Crown size={16} /> : <LogIn size={16} />}
            {a === "criar" ? "Criar sala" : "Entrar em sala"}
          </button>
        ))}
      </div>

      <div>
        <Rotulo>Seu nome</Rotulo>
        <input className={inputCls} value={nome} maxLength={20} placeholder="Como quer ser chamado?" onChange={(e) => setNome(e.target.value)} />
      </div>

      {aba === "criar" ? (
        <>
          <div>
            <Rotulo>Nome da sala</Rotulo>
            <input className={inputCls} value={nomeSala} maxLength={30} placeholder="Ex.: Galera da turma" onChange={(e) => setNomeSala(e.target.value)} />
            <p className="mt-1 text-xs text-muted">Opcional. Ajuda a te encontrarem na lista.</p>
          </div>
          <div>
            <Rotulo>Visibilidade</Rotulo>
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: true, t: "Público", d: "Qualquer um pode encontrar e entrar", I: Globe },
                { v: false, t: "Privado", d: "Só entra quem tiver o código", I: Lock },
              ].map(({ v, t, d, I }) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPublica(v)}
                  className={`rounded-2xl border p-3 text-left transition ${
                    publica === v ? "border-violet-400 bg-violet-500/15" : "border-surface-border bg-surface-elevated"
                  }`}
                >
                  <p className={`flex items-center gap-1.5 font-bold ${publica === v ? "text-violet-200" : "text-foreground"}`}>
                    <I size={16} /> {t}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{d}</p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <Rotulo>Tema</Rotulo>
            <TemaGrid temas={temas} valor={tema} onChange={setTema} />
            <p className="mt-2 text-xs text-muted">Você pode alterar o tema e as demais configurações no lobby.</p>
          </div>
          <Erro texto={api.erro} />
          <button type="button" className={btnPrimario} disabled={api.ocupado} onClick={() => void api.criar(nome, nomeSala, publica, tema)}>
            {api.ocupado ? "Criando..." : "Criar sala"}
          </button>
        </>
      ) : (
        <>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Salas abertas</p>
              <button type="button" onClick={atualizar} className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-violet-300">
                <RefreshCw size={14} /> Atualizar
              </button>
            </div>
            <div className="space-y-2">
              {salas === null && <p className="py-4 text-center text-sm text-muted">Carregando salas...</p>}
              {salas?.length === 0 && (
                <p className="rounded-2xl border border-dashed border-surface-border py-5 text-center text-sm text-muted">
                  Nenhuma sala pública agora. Crie uma!
                </p>
              )}
              {salas?.map((s) => (
                <button
                  key={s.codigo}
                  type="button"
                  disabled={api.ocupado}
                  onClick={() => void api.entrar(s.codigo, nome)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-surface-border bg-surface-elevated p-3 text-left transition hover:border-violet-400/60"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-xl">{s.tema_emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-foreground">{s.nome || `Sala de ${s.host_nome ?? "alguém"}`}</p>
                    <p className="truncate text-xs text-muted">
                      {s.tema_nome} · de {s.host_nome ?? "?"}
                    </p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-semibold text-muted">
                      {s.jogadores}/{IMPOSTOR_MAX_JOGADORES}
                    </p>
                    <p className={s.em_jogo ? "text-amber-300" : "text-emerald-300"}>{s.em_jogo ? "Em jogo" : "No lobby"}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <Rotulo>ou entre com um código</Rotulo>
            <input
              className={`${inputCls} text-center font-mono text-lg font-bold uppercase tracking-[0.4em]`}
              value={codigo}
              maxLength={6}
              placeholder="ABC123"
              onChange={(e) => setCodigo(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
            />
          </div>
          <Erro texto={api.erro} />
          <button type="button" className={btnPrimario} disabled={api.ocupado || codigo.length < 6} onClick={() => void api.entrar(codigo, nome)}>
            {api.ocupado ? "Entrando..." : "Entrar na sala"}
          </button>
        </>
      )}
    </div>
  );
}

// ── Lobby + configurações ───────────────────────────────────────────────────

function ConfigModal({ sala, api, onClose }: { sala: ImpostorSala; api: ReturnType<typeof useImpostorSala>; onClose: () => void }) {
  const temas = useTemas();
  const [c, setC] = useState({
    tema: sala.tema,
    dois: sala.dois_impostores,
    dica: sala.dica_impostor,
    falas: sala.falas_por_turno,
    fechada: sala.fechada,
    rodadas: sala.rodadas_total,
  });
  const poucos = sala.membros.length < 7;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-surface-border bg-background p-5 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-black text-foreground">Configurações da sala</h2>
          <button type="button" onClick={onClose} className="text-muted hover:text-foreground" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <Rotulo>Tema</Rotulo>
            <TemaGrid temas={temas} valor={c.tema} onChange={(tema) => setC({ ...c, tema })} />
          </div>
          <div>
            <Rotulo>Rodadas de falas</Rotulo>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setC({ ...c, rodadas: n })}
                  className={`h-10 flex-1 rounded-xl border font-bold ${
                    c.rodadas === n ? "border-violet-400 bg-violet-500/15 text-violet-200" : "border-surface-border bg-surface-elevated text-foreground"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <Toggle
            titulo="Dois impostores"
            descricao={poucos ? "(Mínimo: 7 jogadores)" : "Dois jogadores recebem a função de impostor."}
            valor={c.dois && !poucos}
            desabilitado={poucos}
            onChange={(dois) => setC({ ...c, dois })}
          />
          <Toggle titulo="Dica para o impostor" descricao="O impostor recebe uma pista vaga do assunto da palavra." valor={c.dica} onChange={(dica) => setC({ ...c, dica })} />
          <Toggle
            titulo="Falas por turno"
            descricao="Cada jogador fala na sua vez, com 1 minuto. Depois o chat abre para todos."
            valor={c.falas}
            onChange={(falas) => setC({ ...c, falas })}
          />
          <Toggle titulo="Fechar a sala" descricao="Ninguém mais consegue entrar." valor={c.fechada} onChange={(fechada) => setC({ ...c, fechada })} />
          <Erro texto={api.erro} />
          <button
            type="button"
            className={btnPrimario}
            disabled={api.ocupado}
            onClick={async () => {
              if (await api.configurar(c)) onClose();
            }}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

function Lobby({ sala, api }: { sala: ImpostorSala; api: ReturnType<typeof useImpostorSala> }) {
  const [config, setConfig] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const souHost = sala.host_id === sala.eu.profile_id;
  const n = sala.membros.length;

  return (
    <div className="space-y-4">
      <div className="rounded-3xl bg-violet-700 p-5 text-center text-white shadow-lg shadow-violet-700/30">
        <p className="text-xs font-bold uppercase tracking-widest text-white/70">Código da sala</p>
        <div className="mt-1 flex items-center justify-center gap-3">
          <span className="font-mono text-4xl font-black tracking-[0.3em]">{sala.codigo}</span>
          <button
            type="button"
            aria-label="Copiar código"
            className="rounded-xl bg-white/90 p-2 text-violet-700"
            onClick={() => {
              void navigator.clipboard?.writeText(sala.codigo).then(() => {
                setCopiado(true);
                setTimeout(() => setCopiado(false), 1500);
              });
            }}
          >
            {copiado ? <Check size={18} /> : <Copy size={18} />}
          </button>
        </div>
        <p className="mt-1 text-xs text-white/70">Compartilhe este código para outros entrarem</p>
      </div>

      <div className="flex items-center gap-3 rounded-2xl border border-surface-border bg-surface-elevated p-4">
        <span className="text-2xl">{sala.tema_emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-foreground">Palavra Secreta</p>
          <p className="text-xs text-muted">
            Tema: {sala.tema_nome} · {sala.rodadas_total} rodada{sala.rodadas_total > 1 ? "s" : ""}
            {sala.dica_impostor ? " · com dica" : ""}
            {sala.fechada ? " · fechada" : ""}
          </p>
        </div>
        {souHost && (
          <button
            type="button"
            onClick={() => setConfig(true)}
            className="flex items-center gap-1.5 rounded-xl bg-violet-500/15 px-3 py-2 text-sm font-semibold text-violet-200"
          >
            <Settings size={16} /> Configurar
          </button>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">Jogadores</p>
          <span className="rounded-full bg-violet-500/15 px-2 py-0.5 text-xs font-bold text-violet-200">
            {n}/{IMPOSTOR_MAX_JOGADORES}
          </span>
        </div>
        <ul className="space-y-2">
          {sala.membros.map((m) => {
            const eu = m.profile_id === sala.eu.profile_id;
            return (
              <li key={m.profile_id} className={`flex items-center gap-3 rounded-2xl p-3 ${eu ? "bg-violet-500/15" : "bg-surface-elevated"}`}>
                <Avatar nome={m.nome} destaque={eu} />
                <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
                  {m.nome} {eu && <span className="text-xs font-normal text-muted">(Você)</span>}
                </span>
                {m.profile_id === sala.host_id && <Crown size={18} className="text-violet-300" aria-label="Dono da sala" />}
              </li>
            );
          })}
        </ul>
        {n < 3 && <p className="mt-2 text-center text-xs text-muted">Mínimo de 3 jogadores para iniciar</p>}
      </div>

      <Erro texto={api.erro} />
      {souHost ? (
        <button type="button" className={btnPrimario} disabled={n < 3 || api.ocupado} onClick={() => void api.iniciar()}>
          ▶ Iniciar Jogo
        </button>
      ) : (
        <p className="rounded-2xl bg-surface-elevated py-3 text-center text-sm text-muted">Aguardando o dono da sala iniciar...</p>
      )}
      <button type="button" onClick={() => void api.sair()} className="mx-auto flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <LogOut size={16} /> Sair da sala
      </button>

      {config && <ConfigModal sala={sala} api={api} onClose={() => setConfig(false)} />}
    </div>
  );
}

// ── Partida ─────────────────────────────────────────────────────────────────

function CartaoFuncao({ sala }: { sala: ImpostorSala }) {
  const { funcao, palavra, dica } = sala.eu;
  if (funcao === "impostor") {
    return (
      <div className="rounded-3xl bg-red-600 p-4 text-white shadow-lg shadow-red-600/30">
        <p className="text-[11px] font-bold uppercase tracking-widest text-white/75">Sua função</p>
        <p className="mt-1 flex items-center gap-2 text-xl font-black">
          <TriangleAlert size={22} /> Você é o Impostor
        </p>
        <p className="text-sm text-white/85">Finja saber e engane os outros!</p>
        {dica && <p className="mt-2 rounded-xl bg-black/20 px-3 py-1.5 text-sm">Dica: o assunto é “{dica}”</p>}
        {sala.status === "falas" && sala.rodada >= sala.rodadas_total && (
          <p className="mt-2 rounded-xl bg-black/25 px-3 py-1.5 text-sm font-semibold">
            Última rodada! Se você digitar a palavra secreta, vence na hora.
          </p>
        )}
      </div>
    );
  }
  if (funcao === "espectador") {
    return (
      <div className="rounded-3xl border border-surface-border bg-surface-elevated p-4">
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted">Assistindo</p>
        <p className="mt-1 font-semibold text-foreground">Você entrou com a partida em andamento. Joga na próxima!</p>
      </div>
    );
  }
  return (
    <div className="rounded-3xl border border-surface-border bg-surface-elevated p-4">
      <p className="text-[11px] font-bold uppercase tracking-widest text-muted">Sua palavra secreta</p>
      <p className="mt-1 text-3xl font-black text-foreground">{palavra}</p>
      <p className="mt-1 text-xs text-muted">Dê pistas sem entregar a palavra — o impostor está ouvindo.</p>
    </div>
  );
}

function useCronometro(sala: ImpostorSala, onZero: () => void) {
  const [, setT] = useState(0);
  const ultimo = useRef(0);
  useEffect(() => {
    const i = setInterval(() => setT((t) => t + 1), 500);
    return () => clearInterval(i);
  }, []);
  const rest = segundosRestantes(sala);
  useEffect(() => {
    if (rest === 0 && Date.now() - ultimo.current > 2500) {
      ultimo.current = Date.now();
      onZero();
    }
  });
  return rest;
}

function fmt(s: number | null) {
  if (s == null) return "";
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function Partida({ sala, api }: { sala: ImpostorSala; api: ReturnType<typeof useImpostorSala> }) {
  const [texto, setTexto] = useState("");
  const fimChat = useRef<HTMLDivElement>(null);
  const rest = useCronometro(sala, () => void api.tick());
  const eu = sala.eu.profile_id;
  const souHost = sala.host_id === eu;
  const naPartida = sala.ordem.includes(eu);
  const minhaVez = sala.status === "falas" && sala.falante_id === eu;
  const falante = sala.membros.find((m) => m.profile_id === sala.falante_id);
  const podeEscrever = naPartida && (minhaVez || sala.status === "chat");
  const dur = sala.status === "falas" ? sala.dur.fala : sala.dur.chat;
  const pct = rest == null ? 0 : (rest / dur) * 100;

  useEffect(() => {
    fimChat.current?.scrollIntoView({ block: "nearest" });
  }, [sala.mensagens.length]);

  async function enviar() {
    const t = texto.trim();
    if (!t) return;
    if (await api.enviar(t)) setTexto("");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black tracking-tight text-foreground">Discussão</h1>
      <CartaoFuncao sala={sala} />

      <div className={`rounded-3xl p-4 ${minhaVez ? "bg-violet-700 text-white" : "bg-violet-500/15 text-violet-100"}`}>
        <div className="flex items-center gap-3">
          {sala.status === "chat" || minhaVez ? <Mic size={20} /> : <MicOff size={20} />}
          <div className="min-w-0 flex-1">
            <p className="font-bold">
              {sala.status === "chat" ? "Chat aberto para todos" : minhaVez ? "Sua vez de falar" : `Vez de ${falante?.nome ?? "..."}`}
            </p>
            <p className="text-xs opacity-80">
              {sala.status === "chat"
                ? "Discutam quem é o impostor · depois vem a votação"
                : `${sala.rodada}ª rodada · ${sala.turno_idx + 1} de ${sala.ordem.length}`}
            </p>
          </div>
          <span className="font-mono text-lg font-bold">{fmt(rest)}</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
          <div className="h-full rounded-full bg-white transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-surface-border bg-surface-elevated">
        <div className="max-h-72 min-h-28 space-y-1.5 overflow-y-auto p-3">
          {sala.mensagens.length === 0 && <p className="py-6 text-center text-sm text-muted">Nenhuma mensagem ainda. Comece a discussão!</p>}
          {sala.mensagens.map((m, i) => {
            const novaRodada = m.tipo === "fala" && (i === 0 || sala.mensagens[i - 1].rodada !== m.rodada);
            const meu = m.profile_id === eu;
            return (
              <div key={m.id}>
                {novaRodada && <p className="pt-1 text-center text-[10px] font-bold uppercase tracking-widest text-muted">{m.rodada}ª rodada</p>}
                {sala.mensagens[i - 1]?.tipo === "fala" && m.tipo === "chat" && (
                  <p className="pt-1 text-center text-[10px] font-bold uppercase tracking-widest text-muted">Chat livre</p>
                )}
                <p className={`text-sm ${meu ? "text-violet-200" : "text-foreground"}`}>
                  <span className="font-bold">{m.nome}:</span>{" "}
                  <span className={m.tipo === "fala" ? "rounded-md bg-violet-500/20 px-1.5 py-0.5 font-semibold" : ""}>{m.texto}</span>
                </p>
              </div>
            );
          })}
          <div ref={fimChat} />
        </div>
        <form
          className="flex gap-2 border-t border-surface-border p-2"
          onSubmit={(e) => {
            e.preventDefault();
            void enviar();
          }}
        >
          <input
            className="min-w-0 flex-1 rounded-2xl bg-violet-500/10 px-4 py-2.5 text-sm text-foreground placeholder:text-muted focus:outline-none disabled:opacity-60"
            value={texto}
            maxLength={sala.status === "falas" ? 40 : 200}
            disabled={!podeEscrever || api.ocupado}
            placeholder={
              !naPartida
                ? "Você está assistindo"
                : minhaVez
                  ? `Digite sua ${sala.rodada}ª palavra`
                  : sala.status === "chat"
                    ? "Quem você acha que é o impostor?"
                    : "Aguarde a sua vez..."
            }
            onChange={(e) => setTexto(e.target.value)}
          />
          <button
            type="submit"
            disabled={!podeEscrever || !texto.trim() || api.ocupado}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white disabled:opacity-40"
            aria-label="Enviar"
          >
            <Send size={18} />
          </button>
        </form>
      </div>

      <Erro texto={api.erro} />
      {sala.status === "falas" && (minhaVez || souHost) && (
        <button type="button" className={btnSecundario} disabled={api.ocupado} onClick={() => void api.pular()}>
          <SkipForward size={16} /> {minhaVez ? "Pular minha vez" : "Pular vez"}
        </button>
      )}
      {sala.status === "chat" && souHost && (
        <button type="button" className={btnPrimario} disabled={api.ocupado} onClick={() => void api.pular()}>
          Ir para a votação
        </button>
      )}
      {souHost && (
        <button type="button" onClick={() => void api.voltarLobby()} className="mx-auto flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
          <RotateCcw size={16} /> Voltar ao Lobby
        </button>
      )}
    </div>
  );
}

function Votacao({ sala, api }: { sala: ImpostorSala; api: ReturnType<typeof useImpostorSala> }) {
  const rest = useCronometro(sala, () => void api.tick());
  const eu = sala.eu.profile_id;
  const naPartida = sala.ordem.includes(eu);
  const jogadores = sala.membros.filter((m) => m.na_partida);
  const votaram = jogadores.filter((m) => m.votou).length;

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Votação</h1>
          <p className="text-sm text-muted">Quem é o impostor? O mais votado é eliminado.</p>
        </div>
        <span className="font-mono text-xl font-bold text-violet-300">{fmt(rest)}</span>
      </div>
      <CartaoFuncao sala={sala} />
      <p className="text-xs font-bold uppercase tracking-wide text-muted">
        {votaram}/{jogadores.length} votaram
      </p>
      <ul className="space-y-2">
        {jogadores.map((m) => {
          const souEu = m.profile_id === eu;
          const meuVoto = sala.eu.voto === m.profile_id;
          return (
            <li key={m.profile_id}>
              <button
                type="button"
                disabled={!naPartida || souEu || api.ocupado}
                onClick={() => void api.votar(m.profile_id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition disabled:cursor-default ${
                  meuVoto ? "border-red-400 bg-red-500/15" : "border-surface-border bg-surface-elevated hover:border-red-400/60"
                }`}
              >
                <Avatar nome={m.nome} destaque={souEu} />
                <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
                  {m.nome} {souEu && <span className="text-xs font-normal text-muted">(Você)</span>}
                </span>
                {m.votou && <span className="text-xs text-emerald-300">votou ✓</span>}
                {meuVoto && <span className="rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-black uppercase text-white">Seu voto</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <Erro texto={api.erro} />
    </div>
  );
}

const MOTIVO: Record<string, string> = {
  descoberto: "A tripulação descobriu o impostor!",
  errou: "Votaram em um inocente — o impostor escapou.",
  empate: "A votação empatou — o impostor escapou.",
  palavra: "O impostor acertou a palavra secreta na última rodada!",
  saiu: "O impostor saiu da partida.",
};

function Resultado({ sala, api }: { sala: ImpostorSala; api: ReturnType<typeof useImpostorSala> }) {
  const r = sala.resultado!;
  const eu = sala.eu.profile_id;
  const souHost = sala.host_id === eu;
  const nome = (id: string | null) => sala.membros.find((m) => m.profile_id === id)?.nome ?? "Alguém que saiu";
  const impostorVenceu = r.vencedor === "impostor";
  const souImpostor = r.impostores.includes(eu);
  const ganhei = sala.ordem.includes(eu) && souImpostor === impostorVenceu;
  const votosPor = (id: string) => r.votos.filter((v) => v.alvo === id).length;

  return (
    <div className="space-y-4">
      <div className={`rounded-3xl p-5 text-center text-white shadow-lg ${impostorVenceu ? "bg-red-600 shadow-red-600/30" : "bg-emerald-600 shadow-emerald-600/30"}`}>
        <p className="text-xs font-bold uppercase tracking-widest text-white/75">{sala.ordem.includes(eu) ? (ganhei ? "Vitória!" : "Derrota") : "Fim de jogo"}</p>
        <p className="mt-1 text-2xl font-black">{impostorVenceu ? "O impostor venceu" : "A tripulação venceu"}</p>
        <p className="mt-1 text-sm text-white/85">{MOTIVO[r.motivo] ?? ""}</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl border border-surface-border bg-surface-elevated p-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">Palavra secreta</p>
          <p className="mt-1 text-lg font-black text-foreground">{r.palavra}</p>
          <p className="text-xs text-muted">{r.categoria}</p>
        </div>
        <div className="rounded-2xl border border-surface-border bg-surface-elevated p-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted">{r.impostores.length > 1 ? "Impostores" : "Impostor"}</p>
          {r.impostores.map((id) => (
            <p key={id} className="mt-1 text-lg font-black text-red-300">
              {nome(id)}
            </p>
          ))}
        </div>
      </div>

      {r.votos.length > 0 && (
        <div className="rounded-2xl border border-surface-border bg-surface-elevated p-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted">Votos</p>
          <ul className="space-y-1 text-sm">
            {sala.membros
              .filter((m) => m.na_partida)
              .sort((a, b) => votosPor(b.profile_id) - votosPor(a.profile_id))
              .map((m) => (
                <li key={m.profile_id} className="flex justify-between gap-2">
                  <span className={`truncate ${r.impostores.includes(m.profile_id) ? "font-bold text-red-300" : "text-foreground"}`}>
                    {m.nome}
                    {r.eliminado_id === m.profile_id ? " · eliminado" : ""}
                  </span>
                  <span className="text-muted">{votosPor(m.profile_id)} voto(s)</span>
                </li>
              ))}
          </ul>
        </div>
      )}

      <Erro texto={api.erro} />
      {souHost ? (
        <>
          <button type="button" className={btnPrimario} disabled={api.ocupado || sala.membros.length < 3} onClick={() => void api.iniciar()}>
            ▶ Jogar de novo
          </button>
          <button type="button" className={btnSecundario} disabled={api.ocupado} onClick={() => void api.voltarLobby()}>
            <RotateCcw size={16} /> Voltar ao Lobby
          </button>
        </>
      ) : (
        <p className="rounded-2xl bg-surface-elevated py-3 text-center text-sm text-muted">Aguardando o dono da sala...</p>
      )}
      <button type="button" onClick={() => void api.sair()} className="mx-auto flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <LogOut size={16} /> Sair da sala
      </button>
    </div>
  );
}

export function ImpostorOnline() {
  const api = useImpostorSala();
  const { sala } = api;

  if (api.carregando) return <p className="py-10 text-center text-sm text-muted">Carregando...</p>;
  if (!sala) return <EntradaOnline api={api} />;
  if (sala.status === "lobby") return <Lobby sala={sala} api={api} />;
  if (sala.status === "votacao") return <Votacao sala={sala} api={api} />;
  if (sala.status === "fim" && sala.resultado) return <Resultado sala={sala} api={api} />;
  return <Partida sala={sala} api={api} />;
}

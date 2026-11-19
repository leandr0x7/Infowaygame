"use client";

import { useTrilhasArena } from "@/hooks/useTrilhasArena";
import { normalizarCodigo } from "@/components/arena/CodigoInput";
import { useEffect, useState } from "react";
import { DoorOpen } from "@/lib/icons/game";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  AVISO_CONCURSO_SEM_BASICO,
  concursoSemBasico,
  DUELO_NIVEIS,
  type DueloNivelFiltro,
} from "@/types/arena-duelo";
import {
  SALA_CUSTOM_FORMATOS,
  type SalaCustomFormato,
} from "@/types/sala-custom";

interface SalaCustomPanelProps {
  loading?: boolean;
  erro?: string;
  onCriar: (
    formato: SalaCustomFormato,
    trilhas: string[],
    senha: string,
    dificuldade: DueloNivelFiltro,
    total: number,
    tempoSeg: number | null
  ) => void | Promise<unknown>;
  onEntrar: (codigo: string, senha: string) => void | Promise<unknown>;
}

export function SalaCustomPanel({
  loading,
  erro,
  onCriar,
  onEntrar,
}: SalaCustomPanelProps) {
  const [aberto, setAberto] = useState(false);
  const [tab, setTab] = useState<"criar" | "entrar">("entrar");
  const [formato, setFormato] = useState<SalaCustomFormato>("1x1");
  const [trilhaSel, setTrilhaSel] = useState<string[]>(["ipd"]);
  const [total, setTotal] = useState(8);
  const [tempo, setTempo] = useState<number | null>(null);
  const [avisoBasico, setAvisoBasico] = useState(false);
  const [dificuldade, setDificuldade] = useState<DueloNivelFiltro>("aleatorio");
  const [senha, setSenha] = useState("");
  const [codigo, setCodigo] = useState("");
  const [senhaEntrar, setSenhaEntrar] = useState("");
  const { trilhas } = useTrilhasArena();
  // Curso sem "ipd" (ex.: Farmácia): começa pela primeira matéria do curso.
  useEffect(() => {
    if (trilhas.length && !trilhas.some((t) => trilhaSel.includes(t.slug))) setTrilhaSel([trilhas[0].slug]);
  }, [trilhas, trilhaSel]);
  const semBasico = concursoSemBasico(trilhaSel);
  const toggleTrilha = (slug: string) => {
    setTrilhaSel((t) => {
      const novo = t.includes(slug) ? t.filter((x) => x !== slug) : [...t, slug];
      return novo.length ? novo : t; // sempre ao menos um assunto
    });
    if (slug === "informatica_avancada" && dificuldade === "basico") setDificuldade("aleatorio");
    setAvisoBasico(false);
  };

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-sky-300/50 border-b-[6px] border-b-sky-800 bg-gradient-to-br from-sky-500 to-indigo-700 px-4 py-3.5 text-left text-white shadow-[0_10px_26px_-10px_rgba(56,189,248,0.6)] transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/25 ring-2 ring-white/30"><DoorOpen size={22} className="text-white" /></span>
          <span>
            <span className="font-game texto-jogo block text-xl uppercase italic leading-none">Sala personalizada</span>
            <span className="mt-1 block text-xs font-semibold text-white/85">
              Times ou todos contra todos — ID e senha
            </span>
          </span>
        </span>
        <ChevronDown size={20} className="shrink-0 text-white/80" />
      </button>
    );
  }

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold text-lg">Sala personalizada</h2>
          <p className="text-xs text-muted mt-0.5">
            1×1, 2×2, 3×3 ou todos contra todos
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAberto(false)}
          className="text-xs font-medium text-muted hover:text-foreground px-2 py-1"
        >
          Fechar
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab("criar")}
          className={`flex-1 rounded-xl py-2 text-sm font-semibold transition-colors ${
            tab === "criar"
              ? "bg-accent text-white"
              : "animate-pulse bg-accent/20 text-accent ring-2 ring-accent/60 hover:bg-accent/30"
          }`}
        >
          Criar sala
        </button>
        <button
          type="button"
          onClick={() => setTab("entrar")}
          className={`flex-1 rounded-xl py-2 text-sm font-semibold transition-colors ${
            tab === "entrar"
              ? "bg-accent text-white"
              : "bg-surface-elevated text-muted hover:text-foreground"
          }`}
        >
          Entrar
        </button>
      </div>

      {tab === "criar" ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void onCriar(formato, trilhaSel, senha, dificuldade, total, tempo);
          }}
        >
          <div>
            <label className="text-xs font-medium text-muted">Formato</label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {SALA_CUSTOM_FORMATOS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormato(f.id)}
                  className={`rounded-xl border py-2.5 text-sm font-bold transition-colors ${
                    formato === f.id
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-surface-border bg-background text-muted"
                  }`}
                >
                  {f.label}
                  <span className="block text-[10px] font-normal opacity-80">
                    {f.descricao}
                  </span>
                </button>
              ))}
            </div>
            {formato === "ffa" && (
              <p className="mt-2 text-[11px] text-muted leading-snug">
                Quem tiver o ID e a senha entra. O dono inicia quando quiser
                (mínimo 2 jogadores). Vence quem fizer mais pontos.
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-muted">Assuntos (um ou mais)</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {trilhas.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => toggleTrilha(t.slug)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    trilhaSel.includes(t.slug)
                      ? "border-accent bg-accent text-slate-950"
                      : "border-surface-border bg-background text-muted"
                  }`}
                >
                  {t.icone} {t.nome}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted">Nível</label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {DUELO_NIVEIS.map((n) => (
                <button
                  key={n.key}
                  type="button"
                  onClick={() => {
                    if (n.key === "basico" && semBasico) return setAvisoBasico(true);
                    setAvisoBasico(false);
                    setDificuldade(n.key);
                  }}
                  className={`rounded-xl border py-2.5 px-2 text-left transition-colors ${
                    dificuldade === n.key
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-surface-border bg-background text-muted"
                  } ${n.key === "basico" && semBasico ? "opacity-40" : ""}`}
                >
                  <span className="block text-sm font-bold">{n.label}</span>
                  <span className="block text-[10px] font-normal opacity-80 leading-snug">
                    {n.desc}
                  </span>
                </button>
              ))}
            </div>
            {avisoBasico && semBasico && <p className="mt-1.5 text-[11px] text-amber-300">{AVISO_CONCURSO_SEM_BASICO}</p>}
          </div>

          <label className="block">
            <span className="text-xs font-medium text-muted">Número de perguntas: {total}</span>
            <input
              type="range"
              min={5}
              max={20}
              value={total}
              onChange={(e) => setTotal(Number(e.target.value))}
              className="mt-1.5 w-full"
            />
          </label>

          <div>
            <label className="text-xs font-medium text-muted">Tempo por pergunta</label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[null, 15, 20, 30, 45, 60].map((t) => (
                <button
                  key={t ?? "auto"}
                  type="button"
                  onClick={() => setTempo(t)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                    tempo === t
                      ? "border-accent bg-accent text-slate-950"
                      : "border-surface-border bg-background text-muted"
                  }`}
                >
                  {t === null ? "Automático" : `${t}s`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted">
              Senha (mín. 4 caracteres)
            </label>
            <input
              type="text"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              minLength={4}
              required
              autoComplete="off"
              className="mt-1.5 w-full rounded-xl border border-surface-border bg-background px-3 py-2.5 text-sm font-mono tracking-wider"
              placeholder="Ex.: aula01"
            />
          </div>

          <Button
            type="submit"
            variant="duolingo"
            fullWidth
            disabled={loading || senha.trim().length < 4}
          >
            {loading ? "Criando..." : "Criar e ir ao lobby"}
          </Button>
        </form>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            // Aceita "sala-ab12", "AB12" ou com espaços; o servidor compara em maiúsculas
            const cod = normalizarCodigo(codigo);
            void onEntrar(/^[A-Z0-9]{4}$/.test(cod) ? `SALA-${cod}` : cod, senhaEntrar.trim());
          }}
        >
          <div>
            <label className="text-xs font-medium text-muted">ID da sala</label>
            <input
              type="text"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              required
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="mt-1.5 w-full rounded-xl border border-surface-border bg-background px-3 py-2.5 text-sm font-mono tracking-wider uppercase"
              placeholder="SALA-XXXX"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted">Senha</label>
            <input
              type="text"
              value={senhaEntrar}
              onChange={(e) => setSenhaEntrar(e.target.value)}
              required
              autoComplete="off"
              className="mt-1.5 w-full rounded-xl border border-surface-border bg-background px-3 py-2.5 text-sm font-mono tracking-wider"
              placeholder="Senha da sala"
            />
          </div>
          <Button
            type="submit"
            variant="duolingo"
            fullWidth
            disabled={loading || !codigo.trim() || !senhaEntrar.trim()}
          >
            {loading ? "Entrando..." : "Entrar na sala"}
          </Button>
        </form>
      )}

      {erro && <p className="text-sm text-red-400">{erro}</p>}
    </Card>
  );
}

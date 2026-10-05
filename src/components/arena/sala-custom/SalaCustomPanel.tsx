"use client";

import { normalizarCodigo } from "@/components/arena/CodigoInput";
import { useState } from "react";
import { DoorOpen } from "@/lib/icons/game";
import { ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  DUELO_NIVEIS,
  trilhasDueloDisponiveis,
  type DueloNivelFiltro,
  type TrilhaDueloSlug,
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
    trilha: TrilhaDueloSlug,
    senha: string,
    dificuldade: DueloNivelFiltro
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
  const [tab, setTab] = useState<"criar" | "entrar">("criar");
  const [formato, setFormato] = useState<SalaCustomFormato>("1x1");
  const [trilha, setTrilha] = useState<TrilhaDueloSlug>("ipd");
  const [dificuldade, setDificuldade] = useState<DueloNivelFiltro>("aleatorio");
  const [senha, setSenha] = useState("");
  const [codigo, setCodigo] = useState("");
  const [senhaEntrar, setSenhaEntrar] = useState("");
  const trilhas = trilhasDueloDisponiveis();

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-surface-border bg-surface-elevated px-4 py-3.5 text-left transition-colors hover:border-accent/40"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <DoorOpen size={20} className="shrink-0 text-accent" />
          <span>
            <span className="block font-bold text-sm">Sala personalizada</span>
            <span className="block text-xs text-muted">
              Times ou todos contra todos — ID e senha
            </span>
          </span>
        </span>
        <ChevronDown size={18} className="shrink-0 text-muted" />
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
              : "bg-surface-elevated text-muted hover:text-foreground"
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
            void onCriar(formato, trilha, senha, dificuldade);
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
            <label className="text-xs font-medium text-muted">Assunto</label>
            <select
              value={trilha}
              onChange={(e) => setTrilha(e.target.value as TrilhaDueloSlug)}
              className="mt-1.5 w-full rounded-xl border border-surface-border bg-background px-3 py-2.5 text-sm"
            >
              {trilhas.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.icone} {t.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-muted">Nível</label>
            <div className="mt-1.5 grid grid-cols-2 gap-2">
              {DUELO_NIVEIS.map((n) => (
                <button
                  key={n.key}
                  type="button"
                  onClick={() => setDificuldade(n.key)}
                  className={`rounded-xl border py-2.5 px-2 text-left transition-colors ${
                    dificuldade === n.key
                      ? "border-accent bg-accent/15 text-accent"
                      : "border-surface-border bg-background text-muted"
                  }`}
                >
                  <span className="block text-sm font-bold">{n.label}</span>
                  <span className="block text-[10px] font-normal opacity-80 leading-snug">
                    {n.desc}
                  </span>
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

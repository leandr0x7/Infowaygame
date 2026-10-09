"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DoorOpen } from "@/lib/icons/game";
import { Button } from "@/components/ui/Button";
import { CodigoInput, normalizarCodigo } from "@/components/arena/CodigoInput";
import { createClient } from "@/lib/supabase/client";

type Achado = { tipo: "dinamica" | "campeonato" | "sala"; codigo: string; ativo: boolean };

/**
 * "ID da sala": aceita código de dinâmica, de campeonato ou de sala personalizada
 * e leva a pessoa para o lugar certo.
 */
export function CodigoSalaInput({ onEntrarSala }: { onEntrarSala?: (codigo: string, senha: string) => void | Promise<unknown> }) {
  const router = useRouter();
  const [codigo, setCodigo] = useState("");
  const [senha, setSenha] = useState("");
  const [sala, setSala] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [buscando, setBuscando] = useState(false);

  async function entrar() {
    const cod = normalizarCodigo(codigo);
    if (cod.replace(/-/g, "").length < 4 || buscando) return;
    if (sala) {
      if (!senha.trim()) return setMsg("Digite a senha da sala.");
      await onEntrarSala?.(sala, senha.trim());
      return;
    }
    setBuscando(true);
    setMsg("");
    const { data } = await createClient().rpc("identificar_codigo_sala", { p_codigo: cod });
    setBuscando(false);
    const a = data as Achado | null;
    if (!a) return setMsg("Não achei nenhuma dinâmica ou campeonato com esse ID. Confira com o professor.");
    if (a.tipo === "dinamica") {
      if (!a.ativo) return setMsg("Essa dinâmica já terminou.");
      router.push(`/pratica/dinamica?codigo=${encodeURIComponent(a.codigo)}`);
    } else if (a.tipo === "campeonato") {
      router.push(`/pratica/campeonato?codigo=${encodeURIComponent(a.codigo)}`);
    } else {
      if (!a.ativo) return setMsg("Essa sala personalizada já foi encerrada.");
      setSala(a.codigo);
      setMsg("É uma sala personalizada: digite a senha para entrar.");
    }
  }

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        void entrar();
      }}
    >
      <label className="flex items-center gap-1.5 text-sm font-medium">
        <DoorOpen size={16} className="text-accent" /> Entrar com o ID da sala
      </label>
      <div className="flex gap-2">
        <CodigoInput
          value={codigo}
          onChange={(v) => {
            setCodigo(v);
            setSala(null);
            setMsg("");
          }}
          onEnter={() => void entrar()}
          placeholder="Ex.: CZW66W"
          className="!text-base placeholder:font-sans placeholder:text-sm"
        />
        <Button type="submit" variant="duolingo" disabled={buscando || normalizarCodigo(codigo).length < 4} className="h-full shrink-0 px-4">
          {buscando ? "…" : "Entrar"}
        </Button>
      </div>
      {sala && (
        <input
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          placeholder="Senha da sala"
          autoComplete="off"
          className="w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 font-mono text-sm tracking-wider"
        />
      )}
      {msg ? (
        <p className={`text-xs ${sala ? "text-accent" : "text-red-400"}`}>{msg}</p>
      ) : (
        <p className="text-[11px] text-muted">Serve para dinâmica, campeonato e sala personalizada — o jogo descobre sozinho.</p>
      )}
    </form>
  );
}

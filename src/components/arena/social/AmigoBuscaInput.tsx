"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { UserPlus } from "@/lib/icons/game";
import { springBounce } from "@/lib/motion/presets";
import { Button } from "@/components/ui/Button";
import {
  erroFormatoCodigoAmigo,
  formatCodigoAmigoInput,
  isValidCodigoAmigo,
  normalizeCodigoAmigo,
  sugestaoCodigoAmigo,
} from "@/lib/validators/codigo-amigo";

interface AmigoBuscaInputProps {
  onSolicitar: (codigo: string) => Promise<{ success: boolean; display_name?: string; error?: string }>;
  loading?: boolean;
}

export function AmigoBuscaInput({ onSolicitar, loading }: AmigoBuscaInputProps) {
  const [codigo, setCodigo] = useState("");
  const [msg, setMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!codigo.trim() || submitting) return;

    const normalizado = normalizeCodigoAmigo(codigo);
    const erroFormato = erroFormatoCodigoAmigo(codigo);
    if (erroFormato) {
      setMsg(erroFormato);
      return;
    }

    setSubmitting(true);
    setMsg("");
    const res = await onSolicitar(normalizado);
    setSubmitting(false);
    if (res.success) {
      setMsg(
        res.display_name
          ? `Solicitação enviada para ${res.display_name}!`
          : "Solicitação enviada!"
      );
      setCodigo("");
    } else {
      const sugestao = sugestaoCodigoAmigo(codigo);
      setMsg(
        `${res.error ?? "Não foi possível adicionar."} Formato correto: ${sugestao}`
      );
    }
  }

  function handleChange(value: string) {
    setCodigo(formatCodigoAmigoInput(value));
    if (msg && !msg.includes("enviada")) setMsg("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label className="text-sm font-medium">Adicionar amigo pelo ID</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={codigo}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="ID do amigo (ex.: INFO-0001)"
          className="flex-1 rounded-xl border border-surface-border bg-surface-elevated px-4 py-2.5 text-sm font-mono tracking-wider uppercase focus:border-accent focus:outline-none"
          maxLength={13}
          inputMode="text"
          autoComplete="off"
          spellCheck={false}
          aria-label="ID do amigo"
        />
        <motion.div whileTap={{ scale: 0.92 }} transition={springBounce}>
          <Button
            type="submit"
            variant="duolingo"
            disabled={!codigo.trim() || submitting || loading}
            className="h-full px-4"
          >
            <UserPlus size={18} />
          </Button>
        </motion.div>
      </div>
      {!msg && codigo.length > 0 && !isValidCodigoAmigo(codigo) && (
        <p className="text-xs text-muted">
          Formato: <span className="font-mono text-foreground">{sugestaoCodigoAmigo(codigo)}</span>
        </p>
      )}
      {msg && (
        <p className={`text-xs ${msg.includes("enviada") ? "text-green-400" : "text-red-400"}`}>
          {msg}
        </p>
      )}
    </form>
  );
}

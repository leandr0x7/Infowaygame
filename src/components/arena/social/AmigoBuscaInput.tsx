"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import { springBounce } from "@/lib/motion/presets";
import { Button } from "@/components/ui/Button";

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
    setSubmitting(true);
    setMsg("");
    const res = await onSolicitar(codigo.trim().toUpperCase());
    setSubmitting(false);
    if (res.success) {
      setMsg(
        res.display_name
          ? `Solicitação enviada para ${res.display_name}!`
          : "Solicitação enviada!"
      );
      setCodigo("");
    } else {
      setMsg(res.error ?? "Não foi possível adicionar.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <label className="text-sm font-medium">Adicionar amigo pelo código</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase())}
          placeholder="INFO-XXXX"
          className="flex-1 rounded-xl border border-surface-border bg-surface-elevated px-4 py-2.5 text-sm font-mono tracking-wider uppercase focus:border-accent focus:outline-none"
          maxLength={9}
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
      {msg && (
        <p className={`text-xs ${msg.includes("enviada") ? "text-green-400" : "text-red-400"}`}>
          {msg}
        </p>
      )}
    </form>
  );
}

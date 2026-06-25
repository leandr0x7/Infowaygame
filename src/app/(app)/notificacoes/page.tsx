"use client";

import { motion } from "framer-motion";
import { BellOff, CheckCheck } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { Card } from "@/components/ui/Card";
import type { Notificacao } from "@/types/database";

function tempoRelativo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.floor(h / 24);
  return `${d} d`;
}

function NotifRow({
  n,
  onClick,
}: {
  n: Notificacao;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left transition-colors ${
        n.lida
          ? "border-surface-border bg-surface-elevated/40"
          : "border-accent/40 bg-accent/10"
      }`}
    >
      <span className="text-2xl leading-none">{n.icone ?? "🔔"}</span>
      <div className="flex-1 min-w-0">
        <p className="font-semibold leading-snug">{n.titulo}</p>
        <p className="text-sm text-muted">{n.mensagem}</p>
        <p className="text-[11px] text-muted mt-1">{tempoRelativo(n.created_at)}</p>
      </div>
      {!n.lida && (
        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent" />
      )}
    </motion.button>
  );
}

export default function NotificacoesPage() {
  const { items, loading, unread, marcarLida, marcarTodasLidas } =
    useNotifications();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Notificações</h1>
        {unread > 0 && (
          <button
            onClick={marcarTodasLidas}
            className="flex items-center gap-1 text-sm text-accent hover:underline"
          >
            <CheckCheck size={16} />
            Marcar todas
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-center text-muted py-8">Carregando...</p>
      ) : items.length === 0 ? (
        <Card className="text-center py-12">
          <BellOff size={40} className="mx-auto text-muted mb-3" />
          <p className="font-semibold mb-1">Nenhuma notificação ainda</p>
          <p className="text-sm text-muted">
            Pratique e suba no ranking para receber novidades aqui.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((n) => (
            <NotifRow key={n.id} n={n} onClick={() => marcarLida(n.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

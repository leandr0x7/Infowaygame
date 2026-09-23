function startOfLocalDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** YYYY-MM-DD no fuso local. */
export function dateKeyLocal(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Só a hora no balão (HH:mm). */
export function formatHoraMensagem(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Selo flutuante: Hoje, Ontem ou dd/MM/aaaa. */
export function rotuloDiaChat(iso: string, now = new Date()): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const diffDias = Math.round(
    (startOfLocalDay(now) - startOfLocalDay(d)) / 86_400_000
  );
  if (diffDias === 0) return "Hoje";
  if (diffDias === 1) return "Ontem";
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function agruparMensagensPorDia<T extends { created_at: string }>(
  mensagens: T[],
  now = new Date()
): { key: string; rotulo: string; mensagens: T[] }[] {
  const groups: { key: string; rotulo: string; mensagens: T[] }[] = [];
  for (const m of mensagens) {
    const key = dateKeyLocal(m.created_at);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.mensagens.push(m);
    } else {
      groups.push({
        key: key || m.created_at,
        rotulo: rotuloDiaChat(m.created_at, now),
        mensagens: [m],
      });
    }
  }
  return groups;
}

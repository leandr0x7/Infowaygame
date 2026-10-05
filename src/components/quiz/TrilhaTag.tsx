"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Cor oficial (aproximada) de cada programa/matéria. */
const TRILHA_TAG: Record<string, { nome: string; bg: string; fg: string }> = {
  ipd: { nome: "IPD", bg: "#0ea5e9", fg: "#ffffff" },
  windows: { nome: "Windows", bg: "#0078d4", fg: "#ffffff" },
  seguranca_informacao: { nome: "Segurança", bg: "#dc2626", fg: "#ffffff" },
  word: { nome: "Word", bg: "#2b579a", fg: "#ffffff" },
  excel: { nome: "Excel", bg: "#217346", fg: "#ffffff" },
  powerpoint: { nome: "PowerPoint", bg: "#d24726", fg: "#ffffff" },
  workspace: { nome: "Google Workspace", bg: "#ffffff", fg: "#1a73e8" },
  informatica_avancada: { nome: "Informática Concurso", bg: "#7c3aed", fg: "#ffffff" },
  "informatica-basica": { nome: "Informática Básica", bg: "#475569", fg: "#ffffff" },
};

// Payloads da Arena não trazem a matéria: busca uma vez por questão e guarda.
const cache = new Map<string, string | null>();

export function TrilhaTag({ questaoId, trilhaSlug }: { questaoId: string; trilhaSlug?: string | null }) {
  const [slug, setSlug] = useState<string | null>(trilhaSlug ?? cache.get(questaoId) ?? null);

  useEffect(() => {
    if (trilhaSlug) return setSlug(trilhaSlug);
    if (cache.has(questaoId)) return setSlug(cache.get(questaoId) ?? null);
    let vivo = true;
    void createClient()
      .from("questoes")
      .select("trilha_slug")
      .eq("id", questaoId)
      .maybeSingle()
      .then(({ data }) => {
        const s = (data?.trilha_slug as string | null) ?? null;
        cache.set(questaoId, s);
        if (vivo) setSlug(s);
      });
    return () => {
      vivo = false;
    };
  }, [questaoId, trilhaSlug]);

  const tag = slug ? TRILHA_TAG[slug] : null;
  if (!tag) return null;
  return (
    <span
      className="inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wide shadow-sm ring-1 ring-black/10"
      style={{ backgroundColor: tag.bg, color: tag.fg }}
    >
      {tag.nome}
    </span>
  );
}

"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCurso } from "@/hooks/useCurso";
import { trilhasDueloDisponiveis, type TrilhaDueloOption, type TrilhaDueloSlug } from "@/types/arena-duelo";

const INFO = trilhasDueloDisponiveis();
const cache: Record<string, TrilhaDueloOption[]> = {};

/**
 * Matérias da Arena (Duelo, Sala, Revanche) do curso do aluno.
 * Informática usa a lista fixa de sempre; os outros cursos usam as trilhas do banco daquele curso.
 */
export function useTrilhasArena() {
  const { slug, curso, loading: cursoLoading } = useCurso();
  const info = curso.areasInformatica;
  const [trilhas, setTrilhas] = useState<TrilhaDueloOption[]>(info ? INFO : (cache[slug] ?? []));
  const [loading, setLoading] = useState(!info && !cache[slug]);

  useEffect(() => {
    if (cursoLoading) return;
    if (info) {
      setTrilhas(INFO);
      setLoading(false);
      return;
    }
    if (cache[slug]) {
      setTrilhas(cache[slug]);
      setLoading(false);
      return;
    }
    let vivo = true;
    void createClient()
      .from("trilhas")
      .select("slug, nome")
      .eq("ativo", true)
      .eq("curso_slug", slug) // professor/adm enxerga todas pela RLS
      .order("ordem")
      .then(({ data }) => {
        const lista = ((data as { slug: string; nome: string }[] | null) ?? []).map((t) => ({
          slug: t.slug as TrilhaDueloSlug,
          nome: t.nome,
          icone: curso.emoji,
        }));
        cache[slug] = lista;
        if (vivo) {
          setTrilhas(lista);
          setLoading(false);
        }
      });
    return () => {
      vivo = false;
    };
  }, [slug, info, cursoLoading, curso.emoji]);

  return { trilhas, loading: loading || cursoLoading };
}

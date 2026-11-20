"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { CURSO_PADRAO, cursoConfig, type CursoSlug } from "@/lib/cursos";
import { escolherCurso } from "@/lib/curso-escolhido";

let cache: CursoSlug | null = null;
let cacheUid: string | null = null;
let inflight: Promise<CursoSlug> | null = null;
const ouvintes = new Set<(s: CursoSlug) => void>();

async function carregar(): Promise<CursoSlug> {
  const supabase = createClient();
  const uid = (await supabase.auth.getSession()).data.session?.user.id ?? null;
  if (cache && cacheUid === uid) return cache;
  inflight ??= (async () => {
    let slug: CursoSlug = CURSO_PADRAO;
    if (uid) {
      const { data } = await supabase.from("profiles").select("curso_slug").eq("id", uid).maybeSingle();
      slug = cursoConfig((data as { curso_slug?: string } | null)?.curso_slug).slug;
      escolherCurso(slug); // guarda no aparelho: na próxima abertura o tema já vem certo
    }
    cache = slug;
    cacheUid = uid;
    inflight = null;
    return slug;
  })();
  return inflight;
}

/** Aplica a cor do curso no app inteiro (CSS usa [data-curso]). */
function aplicarTema(slug: CursoSlug) {
  if (typeof document !== "undefined") document.documentElement.dataset.curso = slug;
}

/** Troca o curso em memória (painel → "ver como este curso") sem recarregar. */
export function definirCursoLocal(slug: CursoSlug) {
  cache = slug;
  aplicarTema(slug);
  ouvintes.forEach((f) => f(slug));
}

/** Curso do usuário logado + configuração visual. Informática enquanto carrega. */
export function useCurso() {
  const [slug, setSlug] = useState<CursoSlug>(cache ?? CURSO_PADRAO);
  const [loading, setLoading] = useState(cache === null);

  useEffect(() => {
    ouvintes.add(setSlug);
    carregar()
      .then((s) => {
        setSlug(s);
        aplicarTema(s);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => {
      ouvintes.delete(setSlug);
    };
  }, []);

  return { slug, curso: cursoConfig(slug), loading };
}

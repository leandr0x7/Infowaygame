"use client";

import { useEffect, useState } from "react";
import { CURSO_PADRAO, cursoConfig, type CursoSlug } from "@/lib/cursos";

/** Curso escolhido na entrada/cadastro (antes do login). Depois do login vale o curso da conta. */
const CHAVE = "infoplay-curso";
const EVENTO = "infoplay-curso";

export function lerCursoEscolhido(): CursoSlug {
  try {
    return cursoConfig(localStorage.getItem(CHAVE)).slug;
  } catch {
    return CURSO_PADRAO;
  }
}

export function aplicarTemaCurso(slug: CursoSlug) {
  if (typeof document !== "undefined") document.documentElement.dataset.curso = slug;
}

export function escolherCurso(slug: CursoSlug) {
  try {
    localStorage.setItem(CHAVE, slug);
  } catch {
    /* sem armazenamento: vale só nesta tela */
  }
  aplicarTemaCurso(slug);
  window.dispatchEvent(new CustomEvent(EVENTO, { detail: slug }));
}

/** Curso escolhido antes do login, sincronizado entre o seletor do topo e o cadastro. */
export function useCursoEscolhido(): [CursoSlug, (s: CursoSlug) => void] {
  const [slug, setSlug] = useState<CursoSlug>(CURSO_PADRAO);
  useEffect(() => {
    const inicial = lerCursoEscolhido();
    setSlug(inicial);
    aplicarTemaCurso(inicial);
    const ouvir = (e: Event) => setSlug((e as CustomEvent<CursoSlug>).detail);
    window.addEventListener(EVENTO, ouvir);
    return () => window.removeEventListener(EVENTO, ouvir);
  }, []);
  return [slug, escolherCurso];
}

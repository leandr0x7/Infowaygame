import { ProfanityEngine } from "profanity-guard";

/** Motor único — PT-BR + EN, estilo jogos (censura com *, não bloqueio). */
const chatFilter = new ProfanityEngine({
  language: "all",
  whitelist: [
    // Falsos positivos comuns em contexto escolar / informática
    "sexta",
    "sexto",
    "sexagesimal",
    "classico",
    "classica",
  ],
  addWords: [
    // Complemento manual — termos que o dicionário genérico pode não cobrir
    "vtnc",
    "vsf",
    "pqp",
    "fdp",
    "krl",
    "caralh",
  ],
});

/**
 * Substitui palavras ofensivas por asteriscos (mesmo tamanho da palavra).
 * Detecta variações com números/símbolos (ex.: p0rra, f*da).
 */
export function censurarTextoChat(texto: string): string {
  const trimmed = texto.trim();
  if (!trimmed) return trimmed;
  return chatFilter.censor(trimmed, "*");
}

/** Indica se o texto original contém termo ofensivo (antes ou depois da censura). */
export function textoChatTemPalavraProibida(texto: string): boolean {
  const trimmed = texto.trim();
  if (!trimmed) return false;
  return chatFilter.check(trimmed);
}

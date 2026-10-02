/** Sorteado uma vez por carregamento da página: a ordem muda entre sessões, não entre renders. */
const SESSION_SALT = Math.floor(Math.random() * 0x7fffffff).toString(36);

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Embaralha de forma determinística pela `id` de cada item (+ sal da sessão).
 * Mesmas alternativas → mesma ordem, mesmo que o array seja recriado
 * (ex.: atualização em tempo real do duelo) ou o card remonte.
 */
export function shuffleAlternativas<T extends { id: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => hash(SESSION_SALT + a.id) - hash(SESSION_SALT + b.id));
}

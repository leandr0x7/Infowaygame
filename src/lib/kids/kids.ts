export type KidsTema = "computador" | "internet" | "seguranca" | "programacao" | "tecnologia";

export interface KidsAlternativa {
  texto: string;
  correta: boolean;
}

export interface KidsQuestao {
  id: string;
  tema: KidsTema;
  emoji: string;
  enunciado: string;
  alternativas: KidsAlternativa[];
  explicacao: string;
}

/** `icone` = slug do ícone de trilha que o app já usa (TrilhaIcone). */
export const KIDS_TEMAS: { id: KidsTema; nome: string; icone: string; desc: string }[] = [
  { id: "computador", nome: "Computador", icone: "aprendendo-pc", desc: "Teclado, mouse e companhia" },
  { id: "internet", nome: "Internet", icone: "workspace", desc: "Sites, apps e Wi-Fi" },
  { id: "seguranca", nome: "Segurança", icone: "seguranca_informacao", desc: "Navegar com cuidado" },
  { id: "programacao", nome: "Robôs e código", icone: "ipd", desc: "Como as máquinas pensam" },
  { id: "tecnologia", nome: "Tecnologia", icone: "windows", desc: "Do celular ao foguete" },
];

export const PERGUNTAS_POR_RODADA = 8;

export function embaralhar<T>(lista: T[]): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Estrelas da rodada: 9+ acertos = 3, 6+ = 2, senão 1. */
export function estrelasKids(acertos: number, total: number): 1 | 2 | 3 {
  const p = total > 0 ? acertos / total : 0;
  return p >= 0.9 ? 3 : p >= 0.6 ? 2 : 1;
}

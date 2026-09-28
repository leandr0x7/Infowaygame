import type { TipoNotificacao } from "@/types/database";

/** Sino vermelho e lista principal: só o que pede ação ou é social. */
export const NOTIF_IMPORTANTES: readonly TipoNotificacao[] = [
  "ultrapassagem",
  "mensagem",
  "conquista",
  "pedido_amizade",
  "desafio_duelo",
  "sistema",
  "convite_clan",
];

/** PA, moedas, subida de ranking — não poluem o sino nem a lista principal. */
export const NOTIF_PONTOS: readonly TipoNotificacao[] = [
  "conquista_moedas",
  "subiu_ranking",
];

export function isNotificacaoImportante(tipo: TipoNotificacao): boolean {
  return (NOTIF_IMPORTANTES as readonly string[]).includes(tipo);
}

export function isNotificacaoPontos(tipo: TipoNotificacao): boolean {
  return (NOTIF_PONTOS as readonly string[]).includes(tipo);
}

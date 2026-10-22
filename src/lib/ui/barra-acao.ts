/**
 * Barra de ação das telas de pergunta (Próxima / feedback) em desktop e TV (md+): fica fixa no rodapé da
 * tela, então o botão nunca fica escondido embaixo de uma pergunta longa ou de várias alternativas.
 * No celular (abaixo de md) as classes não fazem nada.
 */
const BASE = "space-y-3 md:sticky md:z-20 md:rounded-3xl md:bg-background/95 md:pb-2 md:backdrop-blur";

/** Telas com o menu de baixo visível (Treino, trilhas). */
export const BARRA_ACAO = `${BASE} md:bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom,0px)+0.5rem)]`;

/** Partidas em tela cheia (Competição, Duelo, Sala personalizada): sem menu de baixo. */
export const BARRA_ACAO_FOCO = `${BASE} md:bottom-2`;

/** Explicação comprida do feedback rola dentro da barra em vez de empurrar o botão. */
export const BARRA_FEEDBACK = "md:max-h-[22svh] md:overflow-y-auto";

/** Anel de foco bem visível no botão (teclado e controle da TV). */
export const FOCO_BOTAO = "focus-visible:ring-4 focus-visible:ring-white/70";

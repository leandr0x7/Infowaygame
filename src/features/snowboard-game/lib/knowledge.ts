/**
 * Catálogo do que aparece na pista. Cada item pertence a UMA categoria
 * (sem ambiguidade na hora de pontuar) e traz a dica que o aluno vê
 * quando acerta/erra e na Coleção.
 */

export type Categoria =
  | "entrada"
  | "saida"
  | "entrada_saida"
  | "armazenamento"
  | "navegador"
  | "sistema"
  | "aplicativo"
  | "buscador";

export const CATEGORIA_LABEL: Record<Categoria, string> = {
  entrada: "Periférico de entrada",
  saida: "Periférico de saída",
  entrada_saida: "Entrada e saída",
  armazenamento: "Armazenamento",
  navegador: "Navegador",
  sistema: "Sistema operacional",
  aplicativo: "Aplicativo",
  buscador: "Site de busca",
};

/** Como a missão chama o alvo: "Pegue só ___". */
export const CATEGORIA_ALVO: Record<Categoria, string> = {
  entrada: "periféricos de ENTRADA",
  saida: "periféricos de SAÍDA",
  entrada_saida: "periféricos de ENTRADA E SAÍDA",
  armazenamento: "dispositivos de ARMAZENAMENTO",
  navegador: "NAVEGADORES",
  sistema: "SISTEMAS OPERACIONAIS",
  aplicativo: "APLICATIVOS",
  buscador: "SITES DE BUSCA",
};

/** Uma frase do que a categoria é — aparece no banner de cada fase. */
export const CATEGORIA_EXPLICA: Record<Categoria, string> = {
  entrada: "Mandam informação PARA o computador.",
  saida: "Mostram ou entregam o que vem DO computador.",
  entrada_saida: "Fazem as duas coisas: recebem e mostram.",
  armazenamento: "Guardam arquivos para usar depois.",
  navegador: "Programas que abrem os sites da internet.",
  sistema: "O programa principal que faz o aparelho funcionar.",
  aplicativo: "Programas para uma tarefa: texto, planilha, conversa…",
  buscador: "Site que procura outros sites.",
};

export const CATEGORIA_COR: Record<Categoria, string> = {
  entrada: "#22c55e",
  saida: "#f97316",
  entrada_saida: "#a855f7",
  armazenamento: "#eab308",
  navegador: "#0ea5e9",
  sistema: "#6366f1",
  aplicativo: "#ec4899",
  buscador: "#14b8a6",
};

/** Modelos 3D procedurais (lib/peripheralMeshes). Software usa placa com nome. */
export type HardwareMesh =
  | "keyboard"
  | "mouse"
  | "webcam"
  | "microphone"
  | "scanner"
  | "joystick"
  | "monitor"
  | "printer"
  | "speaker"
  | "projector"
  | "headphones"
  | "headset"
  | "multifunctional"
  | "tablet"
  | "pendrive"
  | "harddrive"
  | "sdcard";

export type Item = {
  id: string;
  nome: string;
  cat: Categoria;
  dica: string;
  mesh?: HardwareMesh;
};

export const ITENS: Item[] = [
  // Entrada: mandam informação PARA o computador
  { id: "teclado", nome: "Teclado", cat: "entrada", mesh: "keyboard", dica: "Teclado é de entrada: você digita e o computador recebe." },
  { id: "mouse", nome: "Mouse", cat: "entrada", mesh: "mouse", dica: "Mouse é de entrada: seus movimentos e cliques vão para o computador." },
  { id: "webcam", nome: "Webcam", cat: "entrada", mesh: "webcam", dica: "Webcam é de entrada: captura sua imagem e envia ao computador." },
  { id: "microfone", nome: "Microfone", cat: "entrada", mesh: "microphone", dica: "Microfone é de entrada: capta sua voz para o computador." },
  { id: "scanner", nome: "Scanner", cat: "entrada", mesh: "scanner", dica: "Scanner é de entrada: transforma papel em imagem digital." },
  { id: "joystick", nome: "Controle de jogo", cat: "entrada", mesh: "joystick", dica: "Controle (joystick) é de entrada: seus comandos vão para o jogo." },
  // Saída: mostram informação DO computador
  { id: "monitor", nome: "Monitor", cat: "saida", mesh: "monitor", dica: "Monitor é de saída: mostra a imagem que o computador gera." },
  { id: "impressora", nome: "Impressora", cat: "saida", mesh: "printer", dica: "Impressora é de saída: passa o documento do computador para o papel." },
  { id: "caixa-som", nome: "Caixa de som", cat: "saida", mesh: "speaker", dica: "Caixa de som é de saída: toca o som que vem do computador." },
  { id: "projetor", nome: "Projetor", cat: "saida", mesh: "projector", dica: "Projetor é de saída: projeta a tela do computador na parede." },
  { id: "fone", nome: "Fone de ouvido", cat: "saida", mesh: "headphones", dica: "Fone (sem microfone) é de saída: só toca o som." },
  // Entrada e saída: fazem as duas coisas
  { id: "headset", nome: "Headset", cat: "entrada_saida", mesh: "headset", dica: "Headset é de entrada e saída: o fone toca o som e o microfone capta a voz." },
  { id: "multifuncional", nome: "Multifuncional", cat: "entrada_saida", mesh: "multifunctional", dica: "Multifuncional é de entrada e saída: digitaliza (entrada) e imprime (saída)." },
  { id: "touchscreen", nome: "Tela touch", cat: "entrada_saida", mesh: "tablet", dica: "Tela touch é de entrada e saída: mostra a imagem e recebe o toque." },
  // Armazenamento: guardam arquivos
  { id: "pendrive", nome: "Pen drive", cat: "armazenamento", mesh: "pendrive", dica: "Pen drive é armazenamento: guarda arquivos para levar com você." },
  { id: "hd", nome: "HD externo", cat: "armazenamento", mesh: "harddrive", dica: "HD externo é armazenamento: guarda muitos arquivos fora do computador." },
  { id: "cartao-sd", nome: "Cartão de memória", cat: "armazenamento", mesh: "sdcard", dica: "Cartão de memória é armazenamento: usado em celulares e câmeras." },
  // Software
  { id: "chrome", nome: "Chrome", cat: "navegador", dica: "Chrome é um navegador: o programa que abre os sites." },
  { id: "firefox", nome: "Firefox", cat: "navegador", dica: "Firefox é um navegador: abre páginas da internet." },
  { id: "edge", nome: "Edge", cat: "navegador", dica: "Edge é o navegador da Microsoft que vem no Windows." },
  { id: "safari", nome: "Safari", cat: "navegador", dica: "Safari é o navegador dos aparelhos da Apple." },
  { id: "opera", nome: "Opera", cat: "navegador", dica: "Opera é um navegador de internet." },
  { id: "windows", nome: "Windows", cat: "sistema", dica: "Windows é um sistema operacional, não um navegador." },
  { id: "linux", nome: "Linux", cat: "sistema", dica: "Linux é um sistema operacional livre." },
  { id: "android", nome: "Android", cat: "sistema", dica: "Android é o sistema operacional de muitos celulares." },
  { id: "macos", nome: "macOS", cat: "sistema", dica: "macOS é o sistema operacional dos computadores da Apple." },
  { id: "word", nome: "Word", cat: "aplicativo", dica: "Word é um aplicativo de textos, não um navegador." },
  { id: "excel", nome: "Excel", cat: "aplicativo", dica: "Excel é um aplicativo de planilhas." },
  { id: "powerpoint", nome: "PowerPoint", cat: "aplicativo", dica: "PowerPoint é um aplicativo de apresentações." },
  { id: "whatsapp", nome: "WhatsApp", cat: "aplicativo", dica: "WhatsApp é um aplicativo de mensagens." },
  { id: "google", nome: "Google", cat: "buscador", dica: "Google é um site de busca. Para abrir o Google você usa um navegador!" },
];

export const ITEM_BY_ID = Object.fromEntries(ITENS.map((i) => [i.id, i])) as Record<string, Item>;

/** Categorias que confundem com cada alvo (o que aparece como armadilha). */
export const DISTRATORES: Record<Categoria, Categoria[]> = {
  entrada: ["saida"],
  saida: ["entrada"],
  entrada_saida: ["entrada", "saida"],
  armazenamento: ["entrada", "saida"],
  navegador: ["buscador", "sistema", "aplicativo"],
  sistema: ["navegador", "aplicativo"],
  aplicativo: ["navegador", "sistema"],
  buscador: ["navegador"],
};

export function itensDa(cat: Categoria) {
  return ITENS.filter((i) => i.cat === cat);
}

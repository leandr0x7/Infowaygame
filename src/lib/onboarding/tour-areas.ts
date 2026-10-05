export type TourAreaId =
  | "aprender"
  | "aprender_trilhas"
  | "aprender_computador"
  | "arena"
  | "arena_competicao"
  | "arena_treino"
  | "arena_duelo"
  | "ranking"
  | "atividades"
  | "atividades_material"
  | "atividades_lista"
  | "amigos"
  | "perfil"
  | "loja"
  | "notificacoes";

export interface TourStep {
  title: string;
  body: string;
}

export interface TourArea {
  id: TourAreaId;
  /** Título do guia (área) */
  nome: string;
  steps: TourStep[];
}

/** Segundos até liberar “Pular tutorial”. */
export const TOUR_SKIP_LOCK_SEC = 0;

export const TOUR_AREAS: Record<TourAreaId, TourArea> = {
  aprender: {
    id: "aprender",
    nome: "Aprender",
    steps: [{ title: "O que é e para que serve", body: "Onde você estuda o curso: trilhas essenciais (Word, Excel, Windows…) e o Computador Online. Complete as lições em ordem para ganhar XP e subir de nível." }],
  },
  aprender_computador: {
    id: "aprender_computador",
    nome: "Computador Online",
    steps: [{ title: "O que é e para que serve", body: "Simulador para praticar Windows, teclado e Word direto no celular. Seus documentos ficam salvos na conta e podem ser baixados em PDF ou Word." }],
  },
  aprender_trilhas: {
    id: "aprender_trilhas",
    nome: "Trilhas essenciais",
    steps: [{ title: "O que é e para que serve", body: "Cada trilha é uma matéria. Avance módulo por módulo: ao terminar uma lição, a próxima destrava. A trilha avançada abre ao concluir as 7 essenciais." }],
  },
  arena: {
    id: "arena",
    nome: "Arena",
    steps: [{ title: "O que é e para que serve", body: "Modo competitivo: Ranqueada (vale ranking e patente), Treino (sem pressão) e Duelo (contra amigos ou dinâmica do professor)." }],
  },
  arena_competicao: {
    id: "arena_competicao",
    nome: "Ranqueada",
    steps: [{ title: "O que é e para que serve", body: "Rodadas de 8 perguntas cronometradas que somam PA na temporada e definem sua patente e posição no ranking. Acerte rápido, mas com atenção: erro tira pontos." }],
  },
  arena_treino: {
    id: "arena_treino",
    nome: "Treino",
    steps: [{ title: "O que é e para que serve", body: "Pratique as perguntas da Arena sem afetar o ranking. Bom para revisar antes da Ranqueada ou de um duelo." }],
  },
  arena_duelo: {
    id: "arena_duelo",
    nome: "Duelo",
    steps: [{ title: "O que é e para que serve", body: "Desafie amigos com as mesmas perguntas do assunto que escolherem, com ou sem aposta de PA. Também dá para entrar com o código de uma dinâmica do professor." }],
  },
  ranking: {
    id: "ranking",
    nome: "Ranking da Arena",
    steps: [{ title: "O que é e para que serve", body: "Mostra quem está na frente na temporada: PA, posição e patente, na turma e no global. Só a Ranqueada soma PA." }],
  },
  atividades: {
    id: "atividades",
    nome: "Estudos / Atividades",
    steps: [{ title: "O que é e para que serve", body: "Lado “sala de aula”: materiais e tarefas liberados pelo seu professor." }],
  },
  atividades_material: {
    id: "atividades_material",
    nome: "Material digital",
    steps: [{ title: "O que é e para que serve", body: "Apostilas e conteúdos que o professor liberou para consulta e estudo." }],
  },
  atividades_lista: {
    id: "atividades_lista",
    nome: "Lista de atividades",
    steps: [{ title: "O que é e para que serve", body: "Tarefas pedidas pelo professor, com prazo. Abra, responda e envie." }],
  },
  amigos: {
    id: "amigos",
    nome: "Amigos",
    steps: [{ title: "O que é e para que serve", body: "Adicione colegas, veja quem está online, converse e desafie para duelos." }],
  },
  perfil: {
    id: "perfil",
    nome: "Perfil",
    steps: [{ title: "O que é e para que serve", body: "Seu cartão no InfoPlay: avatar, XP, ofensiva, patente e conquistas. Outros alunos podem vê-lo." }],
  },
  loja: {
    id: "loja",
    nome: "Loja",
    steps: [{ title: "O que é e para que serve", body: "Troque suas moedas por itens e recompensas." }],
  },
  notificacoes: {
    id: "notificacoes",
    nome: "Notificações",
    steps: [{ title: "O que é e para que serve", body: "Avisos de amizade, desafios de duelo, conquistas e ranking. Toque em cada um para agir." }],
  },
};

/**
 * Resolve a área do tutorial a partir da URL atual.
 * Rotas mais específicas primeiro. Retorna null se não houver tour.
 */
export function resolveTourAreaId(
  pathname: string,
  hash = ""
): TourAreaId | null {
  const path = pathname.replace(/\/$/, "") || "/";
  const h = hash.replace(/^#/, "");

  if (path === "/pratica" && h === "ranking") return "ranking";
  if (path.startsWith("/pratica/competicao")) return "arena_competicao";
  if (path.startsWith("/pratica/treino")) return "arena_treino";
  if (path.startsWith("/pratica/duelo") || path.startsWith("/pratica/dinamica") || path.startsWith("/pratica/campeonato")) return "arena_duelo";
  if (path === "/pratica") return "arena";

  if (path.startsWith("/aprender/computador")) return "aprender_computador";
  if (path.startsWith("/aprender/trilhas")) return "aprender_trilhas";
  if (path === "/aprender") return "aprender";

  if (path.startsWith("/atividades/material")) return "atividades_material";
  if (path.startsWith("/atividades/lista")) return "atividades_lista";
  if (path === "/atividades" || path.startsWith("/atividades/")) {
    if (path === "/atividades") return "atividades";
  }

  if (path === "/amigos") return "amigos";
  if (path === "/perfil") return "perfil";
  if (path === "/loja") return "loja";
  if (path === "/notificacoes") return "notificacoes";

  return null;
}

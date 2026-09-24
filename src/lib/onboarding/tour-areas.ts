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
export const TOUR_SKIP_LOCK_SEC = 15;

export const TOUR_AREAS: Record<TourAreaId, TourArea> = {
  aprender: {
    id: "aprender",
    nome: "Aprender",
    steps: [
      {
        title: "Para que serve?",
        body: "Aqui você estuda o conteúdo do curso: trilhas essenciais e o Computador Online (simulador no celular). É o caminho principal para ganhar XP e progresso.",
      },
      {
        title: "Como usar",
        body: "Escolha Trilhas essenciais para seguir as 7 matérias (Word, Excel, Windows…). Complete as lições na ordem — o nível sobe do básico ao avançado.",
      },
      {
        title: "Dica",
        body: "Volte todo dia: a ofensiva (foguinho) e as notificações lembram você de estudar. No Computador Online pratique Windows, teclado e Word.",
      },
    ],
  },
  aprender_computador: {
    id: "aprender_computador",
    nome: "Computador Online",
    steps: [
      {
        title: "Para que serve?",
        body: "Há duas áreas: Atividades com computador (práticas guiadas de Windows, teclado e Word) e o Word Online, para criar seus próprios documentos.",
      },
      {
        title: "Como usar",
        body: "Nas atividades, escolha um assunto e complete as sessões. No Word Online, crie um documento e edite: o texto fica salvo na conta. Em Arquivo → Salvar, escolha PDF (primeira opção) ou Word (.doc) para baixar no celular. Com o teclado aberto, as ferramentas somem para sobrar espaço na folha.",
      },
      {
        title: "Fora da Arena",
        body: "Essas práticas não entram na Competição nem no Duelo. O progresso fica só no Computador Online.",
      },
    ],
  },
  aprender_trilhas: {
    id: "aprender_trilhas",
    nome: "Trilhas essenciais",
    steps: [
      {
        title: "Para que serve?",
        body: "Cada trilha é um assunto (IPD, Windows, Segurança, Word, Excel, PowerPoint, Workspace). Você escolhe por onde começar.",
      },
      {
        title: "Como usar",
        body: "Abra uma trilha, avance módulo por módulo e toque nas lições liberadas. Ao terminar uma lição, a próxima destrava.",
      },
      {
        title: "Informática Avançada",
        body: "A trilha avançada só aparece depois de concluir 100% das 7 essenciais. Até lá, foque nas trilhas da Fase 1.",
      },
    ],
  },
  arena: {
    id: "arena",
    nome: "Arena",
    steps: [
      {
        title: "Para que serve?",
        body: "A Arena é o modo competitivo e social: Competição mensal, Treino livre e Duelo com amigos. Também mostra o ranking da temporada.",
      },
      {
        title: "Os três modos",
        body: "Competição: conta no ranking (3 rodadas/dia; as que não jogar acumulam). Treino: pratica sem pressão. Duelo: desafio 1x1 com amigos.",
      },
      {
        title: "Patentes e ranking",
        body: "Na Competição você sobe de patente com PA (pontos de arena). Role até Ranking para ver sua posição e a dos colegas.",
      },
    ],
  },
  arena_competicao: {
    id: "arena_competicao",
    nome: "Competição",
    steps: [
      {
        title: "Para que serve?",
        body: "Partidas cronometradas que somam PA na temporada. É o modo que define patente e posição no ranking global.",
      },
      {
        title: "Como jogar",
        body: "São 8 perguntas por rodada (misto das trilhas essenciais + uma de redes). Acerte rápido, mas leia com atenção — erro tira pontos.",
      },
      {
        title: "Limites",
        body: "3 rodadas por dia. Se ficar um dia sem jogar, no outro são 6; cinco dias ou mais, 15 ou mais. Quem entra todo dia continua com 3. Não feche a página no meio: abandono pode penalizar.",
      },
    ],
  },
  arena_treino: {
    id: "arena_treino",
    nome: "Treino",
    steps: [
      {
        title: "Para que serve?",
        body: "Pratique perguntas da Arena sem afetar o ranking mensal. Ideal para revisar antes da Competição ou do Duelo.",
      },
      {
        title: "Como usar",
        body: "Escolha o nível (básico, intermediário ou avançado) e jogue no seu ritmo. Use para errar sem medo e aprender com a explicação.",
      },
    ],
  },
  arena_duelo: {
    id: "arena_duelo",
    nome: "Duelo",
    steps: [
      {
        title: "Para que serve?",
        body: "Desafie um amigo em 8 perguntas do mesmo assunto. Sem aposta é só diversão; se apostarem PA, o vencedor leva os pontos do amigo (até 100 PA por dia).",
      },
      {
        title: "Como jogar",
        body: "Na lista de amigos, escolha assunto, nível e se quer apostar PA. Toque em Desafiar e aguarde o aceite. Vocês jogam as mesmas perguntas.",
      },
      {
        title: "Dicas",
        body: "Velocidade também conta nos pontos do duelo. Dá para criar sala personalizada com códigos e times. Mantenha a aba aberta no lobby.",
      },
    ],
  },
  ranking: {
    id: "ranking",
    nome: "Ranking da Arena",
    steps: [
      {
        title: "Para que serve?",
        body: "Mostra quem está na frente na temporada ativa: pontos (PA), posição e patente. Compare-se com a turma e com o global.",
      },
      {
        title: "Como subir",
        body: "Só a Competição soma PA no ranking. Jogue as 3 rodadas do dia com consistência — ofensiva e amizades também ajudam a manter o ritmo.",
      },
    ],
  },
  atividades: {
    id: "atividades",
    nome: "Estudos / Atividades",
    steps: [
      {
        title: "Para que serve?",
        body: "Espaço das tarefas da turma: listas do professor e material de apoio. Não mistura com a Arena — aqui é o lado “sala de aula”.",
      },
      {
        title: "Como usar",
        body: "Abra Material digital para conteúdos e Lista de atividades para tarefas com prazo. Conclua o que o professor liberar.",
      },
    ],
  },
  atividades_material: {
    id: "atividades_material",
    nome: "Material digital",
    steps: [
      {
        title: "Para que serve?",
        body: "Aqui ficam materiais e apostilas liberados para a turma — consulta e estudo fora do quiz das trilhas.",
      },
      {
        title: "Como usar",
        body: "Navegue pelos itens disponíveis e abra o que precisar revisar. Se estiver vazio, o professor ainda não publicou nada.",
      },
    ],
  },
  atividades_lista: {
    id: "atividades_lista",
    nome: "Lista de atividades",
    steps: [
      {
        title: "Para que serve?",
        body: "Tarefas pedidas pelo professor. Completar aqui conta na atividade — é separado das trilhas.",
      },
      {
        title: "Como usar",
        body: "Veja o que está pendente, abra a atividade e responda. Depois de enviar uma aula, a próxima pode levar alguns dias para liberar.",
      },
    ],
  },
  amigos: {
    id: "amigos",
    nome: "Amigos",
    steps: [
      {
        title: "Para que serve?",
        body: "Rede social do InfoPlay: adicionar colegas, ver quem está online e combinar duelos. Também há mensagens entre amigos.",
      },
      {
        title: "Como usar",
        body: "Peça amizade pelo código/perfil, aceite convites nas notificações e use Desafiar na Arena. Mantenha o perfil atualizado para ser encontrado.",
      },
    ],
  },
  perfil: {
    id: "perfil",
    nome: "Perfil",
    steps: [
      {
        title: "Para que serve?",
        body: "Seu cartão no InfoPlay: nome, avatar, XP, ofensiva, patente e conquistas. Outros alunos podem ver seu perfil público.",
      },
      {
        title: "Como usar",
        body: "Troque o avatar, confira estatísticas e acesse suporte se precisar. Seu username e código de amigo ajudam nas amizades e duelos.",
      },
    ],
  },
  loja: {
    id: "loja",
    nome: "Loja",
    steps: [
      {
        title: "Para que serve?",
        body: "Gaste moedas em itens cosméticos e recompensas. As moedas vêm do progresso e de eventos do app.",
      },
      {
        title: "Como usar",
        body: "Quando a loja estiver liberada, escolha um item e confirme a compra. Se estiver bloqueada, aguarde a liberação da escola.",
      },
    ],
  },
  notificacoes: {
    id: "notificacoes",
    nome: "Notificações",
    steps: [
      {
        title: "Para que serve?",
        body: "Central de avisos: amizades, desafios de duelo, conquistas e ultrapassagens no ranking.",
      },
      {
        title: "Como usar",
        body: "Abra cada aviso para aceitar/recusar ou ir à área certa. Limpe o que já resolveu para não perder novidades.",
      },
    ],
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
  if (path.startsWith("/pratica/duelo")) return "arena_duelo";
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

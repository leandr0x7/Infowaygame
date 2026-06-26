export type SugestaoCategoria =
  | "animacoes"
  | "avatares"
  | "competicao"
  | "assuntos"
  | "social"
  | "geral";

export interface FaqItem {
  pergunta: string;
  resposta: string;
}

export interface AjudaRapida {
  titulo: string;
  descricao: string;
  icone: string;
  href?: string;
}

export interface IdeiaSistema {
  id: string;
  categoria: SugestaoCategoria;
  titulo: string;
  descricao: string;
  status: "ideia" | "em_analise" | "planejado";
}

export const CATEGORIA_LABEL: Record<SugestaoCategoria, string> = {
  animacoes: "Animações",
  avatares: "Avatares",
  competicao: "Competições",
  assuntos: "Assuntos novos",
  social: "Social",
  geral: "Geral",
};

export const CATEGORIA_ICONE: Record<SugestaoCategoria, string> = {
  animacoes: "✨",
  avatares: "🎭",
  competicao: "🏆",
  assuntos: "📚",
  social: "👥",
  geral: "💡",
};

export const AJUDA_RAPIDA: AjudaRapida[] = [
  {
    titulo: "Aprender & trilhas",
    descricao: "Lições bloqueadas, foguinho e progresso nas trilhas.",
    icone: "📖",
    href: "#faq-aprender",
  },
  {
    titulo: "Arena & ranking",
    descricao: "Rodadas competitivas, PA mensal e patentes.",
    icone: "⚔️",
    href: "#faq-arena",
  },
  {
    titulo: "Amigos & duelo",
    descricao: "Código INFO, pedidos de amizade e desafios PvP.",
    icone: "🤝",
    href: "#faq-social",
  },
  {
    titulo: "Conta & turma",
    descricao: "Cadastro, professor, dia e horário da aula.",
    icone: "🎓",
    href: "#faq-conta",
  },
];

export const FAQ_ITENS: FaqItem[] = [
  {
    pergunta: "Por que minhas lições estão bloqueadas?",
    resposta:
      "Complete a lição anterior na mesma trilha para desbloquear a próxima. Ao se cadastrar, a primeira lição de cada trilha já fica disponível. Se nada aparecer, saia e entre de novo em Aprender.",
  },
  {
    pergunta: "Como funciona o foguinho (ofensiva)?",
    resposta:
      "Estude pelo menos uma lição por dia em Aprender para manter o foguinho aceso. Se pular um dia, a sequência reinicia. O contador aparece no topo da área Aprender.",
  },
  {
    pergunta: "O que são Pontos de Arena (PA)?",
    resposta:
      "PA é a pontuação da competição mensal na Arena. Só contam rodadas competitivas (até 5 por dia). O duelo entre amigos não altera o ranking mensal.",
  },
  {
    pergunta: "Como adicionar um amigo?",
    resposta:
      "No seu perfil, copie o código INFO-XXXX e compartilhe. Na Arena, aba Duelo, use «Adicionar amigo» com o código do colega. Ele receberá uma notificação para aceitar.",
  },
  {
    pergunta: "Global ou Minha turma no ranking?",
    resposta:
      "Global mostra todos os alunos. Minha turma filtra quem tem o mesmo professor, dia e horário que você no cadastro.",
  },
  {
    pergunta: "Esqueci minha senha ou não consigo entrar",
    resposta:
      "Na tela de login, use «Esqueci minha senha». Se o problema continuar, fale com seu professor ou envie uma mensagem pelo formulário abaixo.",
  },
];

export const IDEIAS_SISTEMA: IdeiaSistema[] = [
  {
    id: "anim-confetti-patente",
    categoria: "animacoes",
    titulo: "Confetti ao subir de patente",
    descricao: "Celebração visual quando você avança de Bronze para Prata, Ouro, etc.",
    status: "planejado",
  },
  {
    id: "anim-transicao-licao",
    categoria: "animacoes",
    titulo: "Transições entre lições",
    descricao: "Animações suaves ao concluir uma lição e passar para a próxima no caminho.",
    status: "em_analise",
  },
  {
    id: "anim-foguinho-pulso",
    categoria: "animacoes",
    titulo: "Foguinho pulsante ao estudar",
    descricao: "Chama animada no card de ofensiva quando você completa o estudo do dia.",
    status: "ideia",
  },
  {
    id: "anim-feedback-quiz",
    categoria: "animacoes",
    titulo: "Feedback tátil no quiz",
    descricao: "Micro-animações ao acertar (verde) e errar (shake leve), sem poluir a tela.",
    status: "ideia",
  },
  {
    id: "avatar-temas-sazonais",
    categoria: "avatares",
    titulo: "Avatares sazonais",
    descricao: "Pacotes temáticos: volta às aulas, Halloween, festas de fim de ano.",
    status: "em_analise",
  },
  {
    id: "avatar-acessorios",
    categoria: "avatares",
    titulo: "Acessórios Infoway",
    descricao: "Óculos, headset, crachá e itens desbloqueáveis por conquistas.",
    status: "ideia",
  },
  {
    id: "avatar-professores",
    categoria: "avatares",
    titulo: "Pack dos professores",
    descricao: "Estilos de avatar inspirados nos professores da escola (com autorização).",
    status: "ideia",
  },
  {
    id: "avatar-cores-perfil",
    categoria: "avatares",
    titulo: "Cores do perfil",
    descricao: "Escolher cor de destaque no card do perfil e no ranking.",
    status: "planejado",
  },
  {
    id: "comp-torneio-fds",
    categoria: "competicao",
    titulo: "Torneio de fim de semana",
    descricao: "Competição curta no sábado com ranking separado e recompensa simbólica.",
    status: "em_analise",
  },
  {
    id: "comp-dupla-turma",
    categoria: "competicao",
    titulo: "Duelo em dupla por turma",
    descricao: "Dois alunos da mesma turma somam PA em um desafio cooperativo semanal.",
    status: "ideia",
  },
  {
    id: "comp-liga-escola",
    categoria: "competicao",
    titulo: "Liga entre turmas",
    descricao: "Ranking agregado por professor/horário — qual turma lidera o mês?",
    status: "ideia",
  },
  {
    id: "comp-boss-professor",
    categoria: "competicao",
    titulo: "Boss battle com o professor",
    descricao: "Evento mensal: turma inteira responde questões contra um «chefe» temático.",
    status: "ideia",
  },
  {
    id: "assunto-photoshop",
    categoria: "assuntos",
    titulo: "Photoshop básico",
    descricao: "Camadas, recorte, filtros e exportação para trabalhos escolares.",
    status: "em_analise",
  },
  {
    id: "assunto-scratch",
    categoria: "assuntos",
    titulo: "Programação com Scratch",
    descricao: "Lógica, loops e projetos guiados para iniciantes.",
    status: "planejado",
  },
  {
    id: "assunto-redes",
    categoria: "assuntos",
    titulo: "Redes sociais com segurança",
    descricao: "Privacidade, cyberbullying e pegadinhas digitais.",
    status: "ideia",
  },
  {
    id: "assunto-canva",
    categoria: "assuntos",
    titulo: "Canva & design",
    descricao: "Posts, apresentações e identidade visual para projetos.",
    status: "ideia",
  },
  {
    id: "assunto-excel-avancado",
    categoria: "assuntos",
    titulo: "Excel avançado",
    descricao: "PROCV, gráficos dinâmicos e tabelas para relatórios.",
    status: "em_analise",
  },
  {
    id: "social-chat-turma",
    categoria: "social",
    titulo: "Chat moderado da turma",
    descricao: "Canal só da turma para dúvidas rápidas (com moderação do professor).",
    status: "ideia",
  },
  {
    id: "social-medalhas",
    categoria: "social",
    titulo: "Medalhas colecionáveis",
    descricao: "Conquistas raras exibidas no perfil público — «Mestre do Excel», etc.",
    status: "planejado",
  },
  {
    id: "geral-revisao-espacada",
    categoria: "geral",
    titulo: "Revisão inteligente",
    descricao: "O sistema sugere lições para revisar antes de você esquecer o conteúdo.",
    status: "em_analise",
  },
];

export const STATUS_LABEL: Record<IdeiaSistema["status"], string> = {
  ideia: "Ideia",
  em_analise: "Em análise",
  planejado: "Planejado",
};

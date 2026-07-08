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

export const AJUDA_RAPIDA: AjudaRapida[] = [
  {
    titulo: "Aprender & trilhas",
    descricao: "Lições bloqueadas, foguinho e progresso nas trilhas.",
    icone: "📖",
    href: "#faq-aprender",
  },
  {
    titulo: "Arena & ranking",
    descricao: "Rodadas competitivas, pontos da temporada e patentes.",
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
    pergunta: "Como funcionam os pontos da Competição?",
    resposta:
      "Na Competição você joga rodadas de 8 perguntas cronometradas e soma pontos na temporada. Acertar rápido vale mais; errar não dá pontos naquela questão; deixar o tempo acabar tira pontos. Você pode jogar até 3 rodadas por dia, mas só a melhor de cada dia conta no ranking. Sair no meio da rodada custa 75 pontos e gasta uma das 3 tentativas. Se ficar 5 dias ou mais sem competir, você perde 50 pontos por dia. Duelos entre amigos não alteram o ranking.",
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
      "Na tela de login, use «Esqueci minha senha». Se o problema continuar, fale com seu professor ou envie uma mensagem pelo formulário no topo desta página.",
  },
];

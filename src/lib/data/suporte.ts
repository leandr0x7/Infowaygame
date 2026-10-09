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
    pergunta: "Como funcionam os pontos da Ranqueada?",
    resposta:
      "Na Ranqueada você joga rodadas de 8 perguntas cronometradas. Cada questão vale pontos conforme a dificuldade. Gabaritar 8/8 dá +3 de bônus. Sair no meio da rodada custa 25 pontos. Se ficar 5 dias ou mais sem competir, você perde 15 pontos por dia (mínimo 0 PA). Duelo sem aposta não mexe no ranking; com aposta, o vencedor recebe o PA do amigo.",
  },
  {
    pergunta: "Posso apostar PA no duelo?",
    resposta:
      "Sim, é opcional. No desafio, depois do assunto e do nível, escolha um valor ou «Sem aposta». O valor é o mesmo para os dois. Quem ganhar leva esses PA do amigo no ranking da temporada. Cada conta pode apostar até 600 PA no dia (soma das partidas aceitas). Não dá para apostar mais do que você ou o amigo tem. Empate ou cancelamento não transfere pontos. Clã, Ranqueada e sala com código não usam aposta.",
  },
  {
    pergunta: "Como adicionar um amigo?",
    resposta:
      "No seu perfil, copie o ID (formato INFO-0001) e compartilhe. Na página Amigos (ou em «+ Adicionar», ao lado de «Seus amigos» no Duelo), digite o ID do colega. Ele receberá uma notificação para aceitar.",
  },
  {
    pergunta: "Como entrar numa dinâmica ou num campeonato?",
    resposta:
      "Na Arena, aba Duelo, digite o ID que o professor passou em «Entrar com o ID da sala». O jogo descobre sozinho se é dinâmica, campeonato ou sala personalizada e leva você para lá.",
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

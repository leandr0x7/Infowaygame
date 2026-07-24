/**
 * Gera migration SQL: 45 questões Rayane × 3 formas pedagógicas
 * (multipla_escolha → complete_lacuna → ordenacao_blocos).
 */
const fs = require("fs");
const path = require("path");

const usable = JSON.parse(
  fs.readFileSync(path.join(__dirname, "_rayane_usable.json"), "utf8")
);

const extract = fs.readFileSync(
  path.join(__dirname, "rayane-extracted.txt"),
  "utf8"
);

/** quiz_id por destino */
const QUIZ = {
  word_conhecendo: "a4a4a4a4-0000-4000-8000-000000000021",
  word_fontes: "a4a4a4a4-0000-4000-8000-000000000022",
  word_pagina: "a4a4a4a4-0000-4000-8000-000000000023",
  word_colunas: "a4a4a4a4-0000-4000-8000-000000000024",
  word_tabelas: "a4a4a4a4-0000-4000-8000-000000000025",
  word_modelos: "a4a4a4a4-0000-4000-8000-000000000026",
  word_desafio: "a4a4a4a4-0000-4000-8000-000000000027",
  ipd_oquee: "a4a4a4a4-0000-4000-8000-000000000001",
  ipd_perifericos: "a4a4a4a4-0000-4000-8000-000000000005",
  excel_interface: "a4a4a4a4-0000-4000-8000-000000000028",
  workspace_drive: "a4a4a4a4-0000-4000-8000-000000000041",
  seg_desafio: "a4a4a4a4-0000-4000-8000-000000000020",
};

/** Gabaritos Form 1 (índice 0-based nas opções parseadas, ou 'V'/'F') */
const ANSWERS = {
  2: 2, // C Bombe
  3: "V",
  4: "V",
  5: "V",
  6: "V",
  8: 1, // B Docs/Planilhas/Apresentações
  10: "V",
  11: 2, // C Limpar Toda a Formatação + borracha
  12: 2, // C Design
  13: 0, // A guias corretas
  17: 2, // C Ctrl+B
  18: 2, // C Ctrl+B
  19: 1, // B novo parágrafo
  20: 1, // B à direita
  21: 1, // B linhas e colunas
  22: 1, // B criar novo
  23: 0, // A destacar
  24: 0, // A nova página
  25: 1, // B localizar/substituir texto
  26: 1, // B registra modificações
  27: 0, // A área de transferência
  28: 0, // A imagem sobre texto
  29: 0, // A restringir acesso
  30: 1, // B cabeçalho diferente
  31: 0, // A atualizar campo
  33: 0, // A inspecionar
  34: 0, // A autor/título
  35: 0, // A ignorar tudo
  37: 0, // A referências cruzadas
  38: 1, // B painel navegação
  39: 1, // B parágrafo
  40: 0, // A tab/recuo
  41: 2, // C kerning
  42: 1, // B vincular ao anterior
  43: 0, // A aceitar alteração
  44: 2, // C comparar
  45: "V",
  46: "V",
  47: 3, // D .docx
  48: 0, // A ortografia
  49: 1, // B modo protegido
  50: 0, // A atualizar campo
  57: 1, // B integridade
  58: 0, // A disponibilidade
  79: "V",
};

/** Destino trilha/lição + metadados pedagógicos das 3 formas */
const META = {
  2: {
    quiz: QUIZ.ipd_oquee,
    slug: "ipd",
    dif: "intermediario",
    ico: "🧠",
    expl: "Alan Turing construiu a Bombe (máquina de Turing) para quebrar códigos na 2ª Guerra.",
    lacuna: {
      enunciado: "A máquina construída por Alan Turing na 2ª Guerra chama-se _____.",
      gabarito: "Bombe",
      distractors: ["Macintosh", "Ábaco", "ENIAC"],
      expl: "Bombe (máquina de Turing) foi usada na criptanálise.",
    },
    blocos: {
      enunciado: "Ordene: personagem → época → máquina:",
      steps: ["Alan Turing", "Segunda Guerra Mundial", "Máquina Bombe"],
      expl: "Turing → 2ª Guerra → Bombe.",
    },
  },
  3: {
    quiz: QUIZ.excel_interface,
    slug: "excel",
    dif: "basico",
    ico: "📊",
    expl: "Verdadeiro. A primeira versão do Excel foi lançada para Macintosh (Apple).",
    lacuna: {
      enunciado: "A primeira versão do Excel foi lançada para o computador _____.",
      gabarito: "Macintosh",
      distractors: ["IBM PC", "Commodore", "Amiga"],
      expl: "Excel 1.0 estreou no Macintosh da Apple.",
    },
    blocos: {
      enunciado: "Ordene a origem histórica do Excel:",
      steps: ["Apple Macintosh", "Primeira versão do Excel", "Depois chegou ao Windows"],
      expl: "Mac primeiro, depois Windows.",
    },
  },
  4: {
    quiz: QUIZ.ipd_oquee,
    slug: "ipd",
    dif: "basico",
    ico: "👩‍💻",
    expl: "Verdadeiro. Ada Lovelace é reconhecida como a primeira programadora da história.",
    lacuna: {
      enunciado: "_____ Lovelace é considerada a primeira pessoa a programar na história.",
      gabarito: "Ada",
      distractors: ["Alan", "Grace", "Marie"],
      expl: "Ada Lovelace escreveu notas para a Máquina Analítica.",
    },
    blocos: {
      enunciado: "Ordene o reconhecimento histórico:",
      steps: ["Ada Lovelace", "Notas sobre a Máquina Analítica", "Primeira programadora"],
      expl: "Ada → notas → título histórico.",
    },
  },
  5: {
    quiz: QUIZ.ipd_oquee,
    slug: "ipd",
    dif: "intermediario",
    ico: "💻",
    expl: "Verdadeiro. Linguagens de alto nível se aproximam do humano; baixo nível, da máquina.",
    lacuna: {
      enunciado: "Linguagens de _____ nível (ex.: Python) se aproximam da linguagem humana.",
      gabarito: "alto",
      distractors: ["baixo", "médio", "binário"],
      expl: "Alto nível ≈ humano; baixo nível ≈ máquina/binário.",
    },
    blocos: {
      enunciado: "Ordene do mais próximo ao humano ao mais próximo da máquina:",
      steps: ["Python / Java", "Assembly", "Linguagem binária"],
      expl: "Alto nível → Assembly → binário.",
    },
  },
  6: {
    quiz: QUIZ.word_conhecendo,
    slug: "word",
    dif: "basico",
    ico: "📝",
    expl: "Verdadeiro. LibreOffice Writer, Calc e Impress são alternativas gratuitas ao Office.",
    lacuna: {
      enunciado: "No LibreOffice, o equivalente ao Word chama-se LibreOffice _____.",
      gabarito: "Writer",
      distractors: ["Calc", "Impress", "Draw"],
      expl: "Writer = texto; Calc = planilha; Impress = apresentação.",
    },
    blocos: {
      enunciado: "Ordene os pares Microsoft → LibreOffice:",
      steps: ["Word → Writer", "Excel → Calc", "PowerPoint → Impress"],
      expl: "Correspondência Office ↔ LibreOffice.",
    },
  },
  8: {
    quiz: QUIZ.workspace_drive,
    slug: "workspace",
    dif: "basico",
    ico: "☁️",
    expl: "Google Docs, Planilhas e Apresentações equivalem a Word, Excel e PowerPoint.",
    lacuna: {
      enunciado: "O equivalente Google ao Microsoft Word é o Google _____.",
      gabarito: "Docs",
      distractors: ["Drive", "Keep", "Meet"],
      expl: "Docs = texto; Planilhas = Excel; Apresentações = PowerPoint.",
    },
    blocos: {
      enunciado: "Ordene Microsoft → Google:",
      steps: ["Word → Google Docs", "Excel → Google Planilhas", "PowerPoint → Google Apresentações"],
      expl: "Tríade Office ↔ Workspace.",
    },
  },
  10: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "basico",
    ico: "🔤",
    expl: "Verdadeiro. Maiúsculas/minúsculas altera texto já digitado sem redigitar.",
    lacuna: {
      enunciado: "A ferramenta _____ e minúsculas altera textos já inseridos no Word.",
      gabarito: "Maiúsculas",
      distractors: ["Fontes", "Estilos", "Margens"],
      expl: "Maiúsculas e minúsculas muda o case do texto selecionado.",
    },
    blocos: {
      enunciado: "Ordene os passos para mudar o case de um texto:",
      steps: ["Selecionar o texto", "Abrir Maiúsculas e minúsculas", "Escolher o formato desejado"],
      expl: "Selecionar → ferramenta → aplicar.",
    },
  },
  11: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "intermediario",
    ico: "🧹",
    expl: "Limpar Toda a Formatação é representada pela letra A com uma borracha.",
    lacuna: {
      enunciado: "A ferramenta Limpar Toda a _____ remove estilos do texto no Word.",
      gabarito: "Formatação",
      distractors: ["Página", "Tabela", "Imagem"],
      expl: "Remove negrito, cores, estilos etc., mantendo o texto.",
    },
    blocos: {
      enunciado: "Ordene para limpar a formatação de um trecho:",
      steps: ["Selecionar o texto formatado", "Clicar em Limpar Toda a Formatação", "Texto fica sem estilos extras"],
      expl: "Selecionar → limpar → texto limpo.",
    },
  },
  12: {
    quiz: QUIZ.word_pagina,
    slug: "word",
    dif: "basico",
    ico: "🎨",
    expl: "A cor da página fica na guia Design.",
    lacuna: {
      enunciado: "Para mudar a cor da página no Word, use a guia _____.",
      gabarito: "Design",
      distractors: ["Inserir", "Referências", "Exibir"],
      expl: "Design → Cor da Página.",
    },
    blocos: {
      enunciado: "Ordene os passos para colorir a página:",
      steps: ["Abrir a guia Design", "Escolher Cor da Página", "Selecionar a cor"],
      expl: "Design → Cor da Página → cor.",
    },
  },
  13: {
    quiz: QUIZ.word_pagina,
    slug: "word",
    dif: "basico",
    ico: "📑",
    expl: "Página Inicial, Inserir e Design são guias reais da Faixa de Opções do Word.",
    lacuna: {
      enunciado: "A guia _____ Inicial concentra fontes, alinhamento e estilos básicos.",
      gabarito: "Página",
      distractors: ["Layout", "Arquivo", "Revisão"],
      expl: "Página Inicial é a guia principal de formatação de texto.",
    },
    blocos: {
      enunciado: "Ordene três guias típicas do Word (da esquerda):",
      steps: ["Página Inicial", "Inserir", "Design"],
      expl: "Sequência comum na Faixa de Opções.",
    },
  },
  17: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "basico",
    ico: "🅱️",
    expl: "Ctrl + B aplica negrito (Bold).",
    lacuna: {
      enunciado: "O atalho Ctrl + _____ deixa o texto em negrito.",
      gabarito: "B",
      distractors: ["I", "U", "N"],
      expl: "B de Bold (negrito).",
    },
    blocos: {
      enunciado: "Ordene as teclas do atalho de negrito:",
      steps: ["Ctrl", "B", "Texto fica em negrito"],
      expl: "Ctrl + B.",
    },
  },
  18: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "basico",
    ico: "⌨️",
    expl: "Na maioria dos editores, Ctrl + B também é negrito.",
    lacuna: {
      enunciado: "Em editores de texto, o atalho padrão de negrito é Ctrl + _____.",
      gabarito: "B",
      distractors: ["I", "U", "P"],
      expl: "Padrão quase universal: Ctrl + B.",
    },
    blocos: {
      enunciado: "Ordene: ação → atalho → resultado:",
      steps: ["Selecionar o texto", "Pressionar Ctrl + B", "Texto em negrito"],
      expl: "Selecionar → Ctrl+B → negrito.",
    },
  },
  19: {
    quiz: QUIZ.ipd_perifericos,
    slug: "ipd",
    dif: "basico",
    ico: "⌨️",
    expl: "Enter cria um novo parágrafo (quebra de parágrafo).",
    lacuna: {
      enunciado: "A tecla _____ cria principalmente um novo parágrafo.",
      gabarito: "Enter",
      distractors: ["Tab", "Delete", "Esc"],
      expl: "Enter = novo parágrafo; Backspace/Delete = apagar.",
    },
    blocos: {
      enunciado: "Ordene o efeito da tecla Enter no texto:",
      steps: ["Cursor no fim do parágrafo", "Pressionar Enter", "Novo parágrafo começa"],
      expl: "Cursor → Enter → novo parágrafo.",
    },
  },
  20: {
    quiz: QUIZ.ipd_perifericos,
    slug: "ipd",
    dif: "basico",
    ico: "⌫",
    expl: "Delete exclui o caractere à direita do cursor; Backspace, à esquerda.",
    lacuna: {
      enunciado: "A tecla Delete exclui o caractere à _____ do cursor.",
      gabarito: "direita",
      distractors: ["esquerda", "acima", "abaixo"],
      expl: "Delete = direita; Backspace = esquerda.",
    },
    blocos: {
      enunciado: "Ordene: tecla → lado → efeito:",
      steps: ["Tecla Delete", "Caractere à direita", "Caractere é removido"],
      expl: "Delete remove à direita do cursor.",
    },
  },
  21: {
    quiz: QUIZ.word_tabelas,
    slug: "word",
    dif: "basico",
    ico: "▦",
    expl: "Tabelas são formadas por linhas e colunas (células na interseção).",
    lacuna: {
      enunciado: "Uma tabela no Word é formada por linhas e _____.",
      gabarito: "colunas",
      distractors: ["slides", "fontes", "margens"],
      expl: "Linhas × colunas = células.",
    },
    blocos: {
      enunciado: "Ordene a estrutura de uma tabela:",
      steps: ["Linhas", "Colunas", "Células na interseção"],
      expl: "Linhas + colunas → células.",
    },
  },
  22: {
    quiz: QUIZ.word_conhecendo,
    slug: "word",
    dif: "basico",
    ico: "📄",
    expl: "Novo documento cria um arquivo em branco para começar a digitar.",
    lacuna: {
      enunciado: "A opção Novo _____ serve para criar um arquivo em branco no Word.",
      gabarito: "documento",
      distractors: ["slide", "planilha", "e-mail"],
      expl: "Arquivo → Novo → Documento em branco.",
    },
    blocos: {
      enunciado: "Ordene os passos para criar um documento novo:",
      steps: ["Abrir o Word", "Escolher Novo documento", "Começar a digitar"],
      expl: "Abrir → Novo → digitar.",
    },
  },
  23: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "basico",
    ico: "🖍️",
    expl: "Realce do Texto aplica uma cor de marcação (marca-texto).",
    lacuna: {
      enunciado: "O recurso Realce do Texto aplica uma cor de _____ no trecho.",
      gabarito: "marcação",
      distractors: ["página", "borda", "tabela"],
      expl: "Funciona como marca-texto digital.",
    },
    blocos: {
      enunciado: "Ordene para realçar um trecho:",
      steps: ["Selecionar o texto", "Clicar em Realce do Texto", "Escolher a cor"],
      expl: "Selecionar → Realce → cor.",
    },
  },
  24: {
    quiz: QUIZ.word_pagina,
    slug: "word",
    dif: "intermediario",
    ico: "📃",
    expl: "Quebra de Página força o conteúdo seguinte a começar em nova página.",
    lacuna: {
      enunciado: "A Quebra de _____ inicia o conteúdo seguinte em uma nova folha.",
      gabarito: "Página",
      distractors: ["Seção", "Coluna", "Linha"],
      expl: "Inserir → Quebra de Página (Ctrl+Enter).",
    },
    blocos: {
      enunciado: "Ordene para inserir uma quebra de página:",
      steps: ["Posicionar o cursor", "Inserir Quebra de Página", "Conteúdo segue na página seguinte"],
      expl: "Cursor → quebra → nova página.",
    },
  },
  25: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "intermediario",
    ico: "🔍",
    expl: "Localizar e Substituir encontra um texto e troca por outro.",
    lacuna: {
      enunciado: "Localizar e _____ troca um texto específico por outro no documento.",
      gabarito: "Substituir",
      distractors: ["Imprimir", "Proteger", "Exportar"],
      expl: "Ctrl+U (Localizar) / Ctrl+R (Substituir) no Word em PT-BR.",
    },
    blocos: {
      enunciado: "Ordene o uso de Localizar e Substituir:",
      steps: ["Abrir Localizar e Substituir", "Digitar o texto atual", "Informar o novo texto e substituir"],
      expl: "Abrir → achar → trocar.",
    },
  },
  26: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "📝",
    expl: "Controlar Alterações registra edições para revisão posterior.",
    lacuna: {
      enunciado: "O recurso Controlar _____ registra modificações no documento.",
      gabarito: "Alterações",
      distractors: ["Imagens", "Fontes", "Margens"],
      expl: "Guia Revisão → Controlar Alterações.",
    },
    blocos: {
      enunciado: "Ordene o fluxo de revisão com Controlar Alterações:",
      steps: ["Ativar Controlar Alterações", "Editar o documento", "Aceitar ou rejeitar mudanças"],
      expl: "Ativar → editar → revisar.",
    },
  },
  27: {
    quiz: QUIZ.word_colunas,
    slug: "word",
    dif: "intermediario",
    ico: "📋",
    expl: "Área de Transferência guarda temporariamente itens copiados/recortados.",
    lacuna: {
      enunciado: "A Área de _____ armazena temporariamente o que foi copiado ou recortado.",
      gabarito: "Transferência",
      distractors: ["Impressão", "Navegação", "Revisão"],
      expl: "Ctrl+C / Ctrl+X → fica na Área de Transferência.",
    },
    blocos: {
      enunciado: "Ordene o ciclo da Área de Transferência:",
      steps: ["Copiar ou recortar", "Conteúdo vai para a Área de Transferência", "Colar no destino"],
      expl: "Copiar → clipboard → colar.",
    },
  },
  28: {
    quiz: QUIZ.word_colunas,
    slug: "word",
    dif: "intermediario",
    ico: "🖼️",
    expl: "Em frente ao texto posiciona a imagem sobre o texto.",
    lacuna: {
      enunciado: "A opção Em frente ao _____ coloca a imagem sobre o texto.",
      gabarito: "texto",
      distractors: ["slide", "gráfico", "rodapé"],
      expl: "Opções de Layout da imagem → Em frente ao texto.",
    },
    blocos: {
      enunciado: "Ordene para colocar imagem sobre o texto:",
      steps: ["Selecionar a imagem", "Abrir opções de layout", "Escolher Em frente ao texto"],
      expl: "Imagem → layout → em frente.",
    },
  },
  29: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "🔒",
    expl: "Senha pode restringir abertura ou edição do documento.",
    lacuna: {
      enunciado: "Proteger com _____ restringe acesso ou alterações no documento.",
      gabarito: "senha",
      distractors: ["zoom", "estilo", "sumário"],
      expl: "Arquivo → Informações → Proteger Documento.",
    },
    blocos: {
      enunciado: "Ordene para proteger o documento:",
      steps: ["Arquivo → Informações", "Proteger Documento", "Definir a senha"],
      expl: "Arquivo → proteger → senha.",
    },
  },
  30: {
    quiz: QUIZ.word_pagina,
    slug: "word",
    dif: "avancado",
    ico: "📰",
    expl: "Diferente na primeira página permite cabeçalho/rodapé distintos na capa.",
    lacuna: {
      enunciado: "A opção Diferente na _____ página permite cabeçalho distinto na capa.",
      gabarito: "primeira",
      distractors: ["última", "ímpares", "pares"],
      expl: "Cabeçalho e Rodapé → Diferente na primeira página.",
    },
    blocos: {
      enunciado: "Ordene para cabeçalho diferente na capa:",
      steps: ["Abrir Cabeçalho e Rodapé", "Marcar Diferente na primeira página", "Editar o cabeçalho da capa"],
      expl: "Abrir → marcar → editar capa.",
    },
  },
  31: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "📚",
    expl: "Após mudanças, é preciso atualizar o campo do sumário automático.",
    lacuna: {
      enunciado: "Para refrescar o sumário automático, é preciso _____ o campo.",
      gabarito: "atualizar",
      distractors: ["excluir", "imprimir", "proteger"],
      expl: "Clique direito no sumário → Atualizar campo.",
    },
    blocos: {
      enunciado: "Ordene para atualizar o sumário:",
      steps: ["Alterar títulos no documento", "Clicar no sumário", "Atualizar o campo"],
      expl: "Editar → clicar → atualizar.",
    },
  },
  33: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "🔎",
    expl: "Inspecionar Documento acha metadados e informações ocultas.",
    lacuna: {
      enunciado: "Inspecionar _____ ajuda a achar informações ocultas no arquivo.",
      gabarito: "Documento",
      distractors: ["Hardware", "Windows", "Navegador"],
      expl: "Arquivo → Informações → Verificar Problemas → Inspecionar.",
    },
    blocos: {
      enunciado: "Ordene a inspeção do documento:",
      steps: ["Arquivo → Informações", "Inspecionar Documento", "Remover dados indesejados"],
      expl: "Informações → inspecionar → limpar.",
    },
  },
  34: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "intermediario",
    ico: "🏷️",
    expl: "Propriedades incluem autor, título e outros metadados.",
    lacuna: {
      enunciado: "As propriedades do documento podem mostrar autor e _____ do arquivo.",
      gabarito: "título",
      distractors: ["processador", "placa de vídeo", "antivírus"],
      expl: "Metadados: autor, título, assuntos etc.",
    },
    blocos: {
      enunciado: "Ordene exemplos de propriedades do documento:",
      steps: ["Autor", "Título", "Outros metadados"],
      expl: "Autor + título + metadados.",
    },
  },
  35: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "intermediario",
    ico: "✓",
    expl: "Ignorar Tudo pula todas as ocorrências daquela palavra na revisão.",
    lacuna: {
      enunciado: "Ignorar _____ na ortografia ignora todas as ocorrências da palavra.",
      gabarito: "Tudo",
      distractors: ["Uma", "Página", "Arquivo"],
      expl: "Ignorar = uma vez; Ignorar Tudo = todas nesta revisão.",
    },
    blocos: {
      enunciado: "Ordene o uso de Ignorar Tudo:",
      steps: ["Ortografia marca a palavra", "Escolher Ignorar Tudo", "Demais ocorrências são puladas"],
      expl: "Marca → Ignorar Tudo → segue.",
    },
  },
  37: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "🔗",
    expl: "Referências Cruzadas apontam para títulos, figuras e tabelas do próprio doc.",
    lacuna: {
      enunciado: "Referências _____ ligam a títulos, figuras ou tabelas do documento.",
      gabarito: "Cruzadas",
      distractors: ["Externas", "Ocultas", "Temporárias"],
      expl: "Inserir → Referência Cruzada.",
    },
    blocos: {
      enunciado: "Ordene para criar uma referência cruzada:",
      steps: ["Posicionar o cursor", "Inserir Referência Cruzada", "Escolher o elemento alvo"],
      expl: "Cursor → inserir → escolher alvo.",
    },
  },
  38: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "intermediario",
    ico: "🧭",
    expl: "Painel de Navegação permite saltar por títulos, páginas ou busca.",
    lacuna: {
      enunciado: "O Painel de _____ permite navegar por títulos e páginas no Word.",
      gabarito: "Navegação",
      distractors: ["Transferência", "Revisão", "Impressão"],
      expl: "Ctrl+F ou Exibir → Painel de Navegação.",
    },
    blocos: {
      enunciado: "Ordene o uso do Painel de Navegação:",
      steps: ["Abrir o Painel de Navegação", "Clicar em um título", "O Word salta para o trecho"],
      expl: "Abrir → clicar título → ir ao trecho.",
    },
  },
  39: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "intermediario",
    ico: "¶",
    expl: "O símbolo ¶ é a marca de parágrafo.",
    lacuna: {
      enunciado: "Com marcas de formatação ativas, o símbolo ¶ representa uma marca de _____.",
      gabarito: "parágrafo",
      distractors: ["página", "imagem", "comentário"],
      expl: "¶ = fim/marca de parágrafo.",
    },
    blocos: {
      enunciado: "Ordene para ver a marca ¶:",
      steps: ["Ativar Mostrar/Ocultar ¶", "Ver símbolos de formatação", "Identificar a marca de parágrafo"],
      expl: "Mostrar ¶ → ver → identificar.",
    },
  },
  40: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "basico",
    ico: "⇥",
    expl: "Tab no início do parágrafo aplica recuo ou tabulação.",
    lacuna: {
      enunciado: "A tecla _____ no início do parágrafo pode aplicar recuo de primeira linha.",
      gabarito: "Tab",
      distractors: ["Esc", "Alt", "Caps Lock"],
      expl: "Tab = tabulação/recuo; melhor ainda usar régua/estilo.",
    },
    blocos: {
      enunciado: "Ordene o efeito do Tab no parágrafo:",
      steps: ["Cursor no início do parágrafo", "Pressionar Tab", "Recuo ou tabulação aplicada"],
      expl: "Início → Tab → recuo.",
    },
  },
  41: {
    quiz: QUIZ.word_fontes,
    slug: "word",
    dif: "avancado",
    ico: "🔠",
    expl: "Kerning ajusta o espaçamento entre pares específicos de caracteres.",
    lacuna: {
      enunciado: "Kerning no Word ajusta o _____ entre pares de caracteres.",
      gabarito: "espaçamento",
      distractors: ["zoom", "sumário", "cabeçalho"],
      expl: "Tipografia: aproxima/afasta pares como AV, To.",
    },
    blocos: {
      enunciado: "Ordene o conceito de kerning:",
      steps: ["Selecionar o texto", "Abrir opções de fonte avançadas", "Ajustar o kerning"],
      expl: "Selecionar → fonte avançada → kerning.",
    },
  },
  42: {
    quiz: QUIZ.word_pagina,
    slug: "word",
    dif: "avancado",
    ico: "📎",
    expl: "Vincular ao Anterior mantém o cabeçalho ligado ao da seção anterior.",
    lacuna: {
      enunciado: "Vincular ao _____ no cabeçalho liga a seção atual à seção anterior.",
      gabarito: "Anterior",
      distractors: ["Próximo", "Sumário", "Rodapé"],
      expl: "Desative para cabeçalhos diferentes por seção.",
    },
    blocos: {
      enunciado: "Ordene o significado de Vincular ao Anterior:",
      steps: ["Documento com várias seções", "Cabeçalho da seção atual", "Mantém ligação com a seção anterior"],
      expl: "Seções → cabeçalho → vínculo.",
    },
  },
  43: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "✅",
    expl: "Aceitar incorpora a mudança e remove o status de alteração pendente.",
    lacuna: {
      enunciado: "Aceitar uma alteração _____ a mudança ao documento final.",
      gabarito: "incorpora",
      distractors: ["exclui", "esconde", "imprime"],
      expl: "Revisão → Aceitar (ou rejeitar).",
    },
    blocos: {
      enunciado: "Ordene ao aceitar uma alteração:",
      steps: ["Ver a marcação da alteração", "Clicar em Aceitar", "Mudança deixa de ser pendente"],
      expl: "Ver → Aceitar → incorporada.",
    },
  },
  44: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "↔️",
    expl: "Comparar Documentos mostra diferenças entre duas versões.",
    lacuna: {
      enunciado: "Comparar Documentos identifica _____ entre duas versões do arquivo.",
      gabarito: "diferenças",
      distractors: ["vírus", "fontes do sistema", "drivers"],
      expl: "Revisão → Comparar.",
    },
    blocos: {
      enunciado: "Ordene para comparar dois documentos:",
      steps: ["Abrir Comparar Documentos", "Escolher original e revisado", "Analisar as diferenças"],
      expl: "Abrir → escolher → analisar.",
    },
  },
  45: {
    quiz: QUIZ.word_conhecendo,
    slug: "word",
    dif: "basico",
    ico: "🏢",
    expl: "Verdadeiro. O Word é usado em escritórios, escolas, hospitais etc.",
    lacuna: {
      enunciado: "O Microsoft _____ é amplamente usado para criar e editar documentos de texto.",
      gabarito: "Word",
      distractors: ["Excel", "PowerPoint", "Access"],
      expl: "Word = editor de texto do Office.",
    },
    blocos: {
      enunciado: "Ordene ambientes típicos de uso do Word:",
      steps: ["Escolas e universidades", "Escritórios e empresas", "Órgãos públicos e hospitais"],
      expl: "Uso transversal em vários setores.",
    },
  },
  46: {
    quiz: QUIZ.word_conhecendo,
    slug: "word",
    dif: "basico",
    ico: "⭐",
    expl: "Verdadeiro. O Word é o editor de texto mais popular em PCs.",
    lacuna: {
      enunciado: "O Word é o software mais popular de edição de _____ em PCs.",
      gabarito: "texto",
      distractors: ["vídeo", "áudio", "planilha"],
      expl: "Editor de texto para computadores pessoais.",
    },
    blocos: {
      enunciado: "Ordene a ideia central sobre o Word:",
      steps: ["Software de edição de texto", "Popular em PCs", "Usado no dia a dia"],
      expl: "Editor → popular → cotidiano.",
    },
  },
  47: {
    quiz: QUIZ.word_conhecendo,
    slug: "word",
    dif: "basico",
    ico: "💾",
    expl: "A extensão padrão atual é .docx.",
    lacuna: {
      enunciado: "A extensão padrão dos documentos atuais do Word é _____.",
      gabarito: ".docx",
      distractors: [".xlsx", ".pptx", ".jpg"],
      expl: ".doc era o legado; .docx é o padrão atual.",
    },
    blocos: {
      enunciado: "Ordene: programa → tipo → extensão:",
      steps: ["Microsoft Word", "Documento de texto", "Extensão .docx"],
      expl: "Word → documento → .docx.",
    },
  },
  48: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "basico",
    ico: "🔤",
    expl: "Verificação ortográfica ajuda a identificar possíveis erros de escrita.",
    lacuna: {
      enunciado: "A verificação _____ ajuda a identificar possíveis erros de escrita.",
      gabarito: "ortográfica",
      distractors: ["gráfica", "numérica", "binária"],
      expl: "Sublinha em vermelho/azul possíveis problemas.",
    },
    blocos: {
      enunciado: "Ordene o fluxo da verificação ortográfica:",
      steps: ["Word marca a palavra suspeita", "Revisar sugestões", "Corrigir ou ignorar"],
      expl: "Marca → revisar → decidir.",
    },
  },
  49: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "🛡️",
    expl: "Modo de Exibição Protegido aumenta segurança ao abrir arquivos duvidosos.",
    lacuna: {
      enunciado: "O Modo de Exibição _____ reduz riscos ao abrir arquivos de locais não confiáveis.",
      gabarito: "Protegido",
      distractors: ["Paisagem", "Leitura", "Rascunho"],
      expl: "Arquivo abre com edição limitada até confiar.",
    },
    blocos: {
      enunciado: "Ordene o papel do Modo Protegido:",
      steps: ["Abrir arquivo de origem duvidosa", "Word usa Modo Protegido", "Habilitar edição só se confiar"],
      expl: "Abrir → proteger → liberar se seguro.",
    },
  },
  50: {
    quiz: QUIZ.word_modelos,
    slug: "word",
    dif: "avancado",
    ico: "🔄",
    expl: "Atualizar Campo refresca informações dinâmicas (sumário, datas, refs).",
    lacuna: {
      enunciado: "Atualizar _____ refresca informações dinâmicas do documento.",
      gabarito: "Campo",
      distractors: ["Windows", "Office", "Driver"],
      expl: "F9 ou clique direito → Atualizar campo.",
    },
    blocos: {
      enunciado: "Ordene para atualizar um campo:",
      steps: ["Selecionar o campo", "Escolher Atualizar Campo", "Valores dinâmicos são recalculados"],
      expl: "Selecionar → atualizar → novo valor.",
    },
  },
  57: {
    quiz: QUIZ.seg_desafio,
    slug: "seguranca_informacao",
    dif: "intermediario",
    ico: "🔏",
    expl: "Integridade garante que os dados não sejam alterados indevidamente.",
    lacuna: {
      enunciado: "O princípio da _____ busca garantir que os dados não sejam alterados indevidamente.",
      gabarito: "integridade",
      distractors: ["disponibilidade", "publicidade", "velocidade"],
      expl: "CIA: Confidencialidade, Integridade, Disponibilidade.",
    },
    blocos: {
      enunciado: "Ordene o sentido da integridade:",
      steps: ["Dados existentes", "Sem alteração indevida", "Confiabilidade da informação"],
      expl: "Dados → intactos → confiáveis.",
    },
  },
  58: {
    quiz: QUIZ.seg_desafio,
    slug: "seguranca_informacao",
    dif: "intermediario",
    ico: "📡",
    expl: "Disponibilidade: informação/serviço acessível quando o autorizado precisa.",
    lacuna: {
      enunciado: "Disponibilidade significa que informações e serviços devem estar _____ quando necessários.",
      gabarito: "acessíveis",
      distractors: ["públicos", "apagados", "ocultos"],
      expl: "Autorizados acessam no momento certo.",
    },
    blocos: {
      enunciado: "Ordene o princípio da disponibilidade:",
      steps: ["Usuário autorizado", "Precisa do serviço", "Acesso disponível no momento certo"],
      expl: "Autorizado → necessidade → acesso.",
    },
  },
  79: {
    quiz: QUIZ.ipd_oquee,
    slug: "ipd",
    dif: "basico",
    ico: "🖥️",
    expl: "Verdadeiro. O IBM PC 5150 foi lançado em 12/08/1981.",
    lacuna: {
      enunciado: "O primeiro PC da IBM foi o IBM PC _____, de 1981.",
      gabarito: "5150",
      distractors: ["386", "486", "XT"],
      expl: "IBM PC 5150 — marco dos PCs modernos.",
    },
    blocos: {
      enunciado: "Ordene o marco histórico da IBM:",
      steps: ["IBM", "PC 5150", "Lançamento em 1981"],
      expl: "IBM → 5150 → 1981.",
    },
  },
};

function esc(s) {
  return String(s).replace(/'/g, "''");
}

/** Parse opções do extract por número */
function parseOptions() {
  const flat = extract.replace(/--- PAGE \d+ ---/g, " ").replace(/\s+/g, " ");
  const map = {};
  const re =
    /(\d+)\s*[–\-]\s*(.*?)\s+A\)\s+(.*?)\s+B\)\s+(.*?)(?:\s+C\)\s+(.*?)(?:\s+D\)\s+(.*?))?)?(?=\s+\d+\s*[–\-]|$)/g;
  let m;
  while ((m = re.exec(flat))) {
    const n = Number(m[1]);
    const opts = [m[3], m[4], m[5], m[6]].filter(
      (x) => x != null && String(x).trim() !== ""
    );
    map[n] = opts.map((o) =>
      o
        .replace(/\s+/g, " ")
        .replace(/\s+\d+\s*[–\-].*$/, "")
        .trim()
    );
  }
  return map;
}

function uuidQuestao(n, form) {
  // form 1=ME, 2=lacuna, 3=blocos
  const seq = 200000 + n * 10 + form;
  return `e8e8e8e8-0000-4000-8000-${String(seq).padStart(12, "0")}`;
}

function uuidAlt(questaoUuid, ordem) {
  // derive from questao last digits + ordem
  const base = parseInt(questaoUuid.slice(-8), 10);
  const seq = base * 10 + ordem + 1;
  return `eaeaeaea-0000-4000-8000-${String(seq).padStart(12, "0")}`;
}

function buildMeOptions(n, parsedOpts) {
  const ans = ANSWERS[n];
  if (ans === "V" || ans === "F") {
    return {
      tipo: "multipla_escolha",
      options: [
        { texto: "Verdadeiro", correta: ans === "V", ordem: 0 },
        { texto: "Falso", correta: ans === "F", ordem: 1 },
      ],
    };
  }
  const opts = parsedOpts[n];
  if (!opts || opts.length < 2) {
    throw new Error(`Opções faltando para Q${n}`);
  }
  return {
    tipo: "multipla_escolha",
    options: opts.map((texto, i) => ({
      texto,
      correta: i === ans,
      ordem: i,
    })),
  };
}

function main() {
  const parsed = parseOptions();
  const missing = usable.filter((q) => !(q.n in META) || !(q.n in ANSWERS));
  if (missing.length) {
    console.error(
      "META/ANSWERS faltando:",
      missing.map((q) => q.n)
    );
    process.exit(1);
  }

  // ordem por quiz
  const ordemPorQuiz = {};
  // começar em 10 para não colidir com seeds existentes (max ~8)
  for (const id of Object.values(QUIZ)) ordemPorQuiz[id] = 10;

  const questoesRows = [];
  const altRows = [];
  const stats = {
    byCat: {},
    bySlug: {},
    byTipo: { multipla_escolha: 0, complete_lacuna: 0, ordenacao_blocos: 0 },
    byQuiz: {},
    wordNs: [],
    otherNs: [],
  };

  for (const q of usable) {
    const meta = META[q.n];
    stats.byCat[q.cat] = (stats.byCat[q.cat] || 0) + 1;
    stats.bySlug[meta.slug] = (stats.bySlug[meta.slug] || 0) + 1;
    if (meta.slug === "word") stats.wordNs.push(q.n);
    else stats.otherNs.push({ n: q.n, cat: q.cat, slug: meta.slug });

    const me = buildMeOptions(q.n, parsed);
    const idMe = uuidQuestao(q.n, 1);
    const idLac = uuidQuestao(q.n, 2);
    const idBlk = uuidQuestao(q.n, 3);

    const ordMe = ordemPorQuiz[meta.quiz]++;
    const ordLac = ordemPorQuiz[meta.quiz]++;
    const ordBlk = ordemPorQuiz[meta.quiz]++;

    stats.byQuiz[meta.quiz] = (stats.byQuiz[meta.quiz] || 0) + 3;
    stats.byTipo.multipla_escolha++;
    stats.byTipo.complete_lacuna++;
    stats.byTipo.ordenacao_blocos++;

    questoesRows.push(
      `  ('${idMe}', '${meta.quiz}', '${meta.slug}', '${esc(q.enunciado)}', '${me.tipo}', ${ordMe}, '${esc(meta.expl)}', '${meta.ico}', '${meta.dif}')`
    );
    for (const o of me.options) {
      altRows.push(
        `  ('${idMe}'::uuid, '${esc(o.texto)}', ${o.correta}, ${o.ordem})`
      );
    }

    // lacuna
    const L = meta.lacuna;
    questoesRows.push(
      `  ('${idLac}', '${meta.quiz}', '${meta.slug}', '${esc(L.enunciado)}', 'complete_lacuna', ${ordLac}, '${esc(L.expl)}', '${meta.ico}', '${meta.dif}')`
    );
    const lacOpts = [
      { texto: L.gabarito, correta: true, ordem: 0 },
      ...L.distractors.map((t, i) => ({
        texto: t,
        correta: false,
        ordem: i + 1,
      })),
    ];
    for (const o of lacOpts) {
      altRows.push(
        `  ('${idLac}'::uuid, '${esc(o.texto)}', ${o.correta}, ${o.ordem})`
      );
    }

    // blocos
    const B = meta.blocos;
    questoesRows.push(
      `  ('${idBlk}', '${meta.quiz}', '${meta.slug}', '${esc(B.enunciado)}', 'ordenacao_blocos', ${ordBlk}, '${esc(B.expl)}', '${meta.ico}', '${meta.dif}')`
    );
    B.steps.forEach((texto, i) => {
      altRows.push(
        `  ('${idBlk}'::uuid, '${esc(texto)}', true, ${i + 1})`
      );
    });
  }

  const sql = `-- Seed Rayane (45 questões × 3 formas pedagógicas)
-- Fonte: QUESTÕES para o jogo rayane.pdf (IA/IoT excluídos)
-- Idempotente: ON CONFLICT DO NOTHING / NOT EXISTS

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade)
VALUES
${questoesRows.join(",\n")}
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
${altRows.join(",\n")}
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a
  WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);
`;

  const outSql = path.join(
    __dirname,
    "..",
    "supabase",
    "migrations",
    "20260723_seed_rayane_45x3_trilhas.sql"
  );
  fs.writeFileSync(outSql, sql, "utf8");

  const report = {
    usable: usable.length,
    totalRows: questoesRows.length,
    byTipo: stats.byTipo,
    byCat: stats.byCat,
    bySlug: stats.bySlug,
    wordQuestionConcepts: stats.wordNs.length,
    wordRows: stats.wordNs.length * 3,
    other: stats.otherNs,
    byQuiz: stats.byQuiz,
    migration: outSql,
  };
  fs.writeFileSync(
    path.join(__dirname, "_rayane_seed_report.json"),
    JSON.stringify(report, null, 2)
  );
  console.log(JSON.stringify(report, null, 2));
  console.log("Wrote", outSql, "bytes", sql.length);
}

main();

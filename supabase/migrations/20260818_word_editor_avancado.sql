-- Editor Word avançado: sessão com texto longo (fonte, cor, cabeçalho, borda).
-- pratica_windows continua fora da Arena.

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao, ativo)
VALUES (
  'f3f3f3f3-0000-4000-8000-000000000305',
  'a2a2a2a2-0000-4000-8000-000000000009',
  'Prática Simulador — Word S5',
  'lesson',
  94,
  '📄',
  false
)
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao,
  ativo = false;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
VALUES (
  'f4f4f4f4-0000-4000-8000-000000000305',
  'f3f3f3f3-0000-4000-8000-000000000305',
  35,
  10
)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

INSERT INTO questoes (
  id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao,
  ilustracao, dificuldade, configuracao_pratica
) VALUES
(
  'e8e8e8e8-0000-4000-8000-000000000501',
  'f4f4f4f4-0000-4000-8000-000000000305',
  'word',
  'O texto do TCC já está na página. Selecione o título (clique e arraste) e deixe-o em negrito, tamanho 18, centralizado e azul.',
  'pratica_windows', 0,
  'No Word, o título se destaca com negrito, tamanho maior, alinhamento central e cor. Selecione só o título antes de formatar.',
  '📄', 'intermediario',
  '{
    "mode": "word",
    "scenarioId": "word_tcc_titulo",
    "mission": "Formate o título do trabalho",
    "hint": "Clique e arraste sobre A informática no cotidiano escolar. Depois: N, tamanho 18, centralizar e o quadrado azul.",
    "documentTitle": "TCC — Informática",
    "paragraphs": [
      { "text": "A informática no cotidiano escolar", "fontSize": 16, "align": "left" },
      { "text": "A informática, união de informação e automática, passou a fazer parte da rotina de professores e alunos. Organizar arquivos, redigir trabalhos e apresentar slides deixou de ser tarefa extra e virou competência básica do estudante.", "fontSize": 12 },
      { "text": "No Microsoft Word, a formatação não é enfeite: negrito, tamanho da fonte e alinhamento ajudam o leitor a encontrar título, citação e parágrafo normal. As normas ABNT pedem clareza, margens e hierarquia visual no documento.", "fontSize": 12 },
      { "text": "Um trabalho acadêmico costuma ter capa, resumo, desenvolvimento e referências. O título deve destacar-se; as citações, em alguns casos, usam recuo ou itálico; o rodapé identifica a página para a banca.", "fontSize": 12 },
      { "text": "Antes de entregar o arquivo, revise cabeçalho, rodapé, cor do texto e borda da página. Um documento bem formatado demonstra cuidado e facilita a leitura.", "fontSize": 12 }
    ],
    "victory": {
      "mustContain": [
        { "text": "A informática no cotidiano escolar", "bold": true, "fontSize": 18, "align": "center", "color": "#2b579a" }
      ]
    }
  }'::jsonb
),
(
  'e8e8e8e8-0000-4000-8000-000000000502',
  'f4f4f4f4-0000-4000-8000-000000000305',
  'word',
  'Todo trabalho precisa identificar a instituição e a página. Abra Inserir e preencha o cabeçalho com Colégio Infoway e o rodapé com Página 1.',
  'pratica_windows', 1,
  'Cabeçalho e rodapé repetem em todas as páginas do Word. Use a faixa Inserir e toque nas áreas pontilhadas no topo e na base da folha.',
  '📄', 'intermediario',
  '{
    "mode": "word",
    "scenarioId": "word_tcc_cabecalho",
    "mission": "Insira cabeçalho e rodapé",
    "hint": "Faixa Inserir → Cabeçalho (escreva Colégio Infoway) e Rodapé (escreva Página 1).",
    "documentTitle": "TCC — Informática",
    "paragraphs": [
      { "text": "A informática no cotidiano escolar", "fontSize": 18, "align": "center", "bold": true, "color": "#2b579a" },
      { "text": "A informática, união de informação e automática, passou a fazer parte da rotina de professores e alunos. Organizar arquivos, redigir trabalhos e apresentar slides deixou de ser tarefa extra e virou competência básica do estudante.", "fontSize": 12 },
      { "text": "No Microsoft Word, a formatação não é enfeite: negrito, tamanho da fonte e alinhamento ajudam o leitor a encontrar título, citação e parágrafo normal. As normas ABNT pedem clareza, margens e hierarquia visual no documento.", "fontSize": 12 },
      { "text": "Um trabalho acadêmico costuma ter capa, resumo, desenvolvimento e referências. O título deve destacar-se; as citações, em alguns casos, usam recuo ou itálico; o rodapé identifica a página para a banca.", "fontSize": 12 },
      { "text": "Antes de entregar o arquivo, revise cabeçalho, rodapé, cor do texto e borda da página. Um documento bem formatado demonstra cuidado e facilita a leitura.", "fontSize": 12 }
    ],
    "victory": {
      "headerIncludes": "Colégio Infoway",
      "footerIncludes": "Página 1"
    }
  }'::jsonb
),
(
  'e8e8e8e8-0000-4000-8000-000000000503',
  'f4f4f4f4-0000-4000-8000-000000000305',
  'word',
  'Na faixa Design, pinte a página de creme e aplique uma borda. Depois selecione só a sigla ABNT no texto e deixe em vermelho.',
  'pratica_windows', 2,
  'Design muda a folha (cor e borda). A cor da fonte na faixa Início vale só para o trecho selecionado — por isso arraste só a palavra ABNT.',
  '📄', 'avancado',
  '{
    "mode": "word",
    "scenarioId": "word_tcc_design",
    "mission": "Borda, cor da página e ABNT em vermelho",
    "hint": "Design: cor creme + Aplicar borda. Início: arraste ABNT e toque no vermelho.",
    "documentTitle": "TCC — Informática",
    "header": "Colégio Infoway",
    "footer": "Página 1",
    "paragraphs": [
      { "text": "A informática no cotidiano escolar", "fontSize": 18, "align": "center", "bold": true, "color": "#2b579a" },
      { "text": "A informática, união de informação e automática, passou a fazer parte da rotina de professores e alunos. Organizar arquivos, redigir trabalhos e apresentar slides deixou de ser tarefa extra e virou competência básica do estudante.", "fontSize": 12 },
      { "text": "No Microsoft Word, a formatação não é enfeite: negrito, tamanho da fonte e alinhamento ajudam o leitor a encontrar título, citação e parágrafo normal. As normas ABNT pedem clareza, margens e hierarquia visual no documento.", "fontSize": 12 },
      { "text": "Um trabalho acadêmico costuma ter capa, resumo, desenvolvimento e referências. O título deve destacar-se; as citações, em alguns casos, usam recuo ou itálico; o rodapé identifica a página para a banca.", "fontSize": 12 },
      { "text": "Antes de entregar o arquivo, revise cabeçalho, rodapé, cor do texto e borda da página. Um documento bem formatado demonstra cuidado e facilita a leitura.", "fontSize": 12 }
    ],
    "victory": {
      "page": { "backgroundColor": "#fff2cc", "border": true },
      "mustContain": [{ "text": "ABNT", "color": "#c00000" }]
    }
  }'::jsonb
)
ON CONFLICT (id) DO UPDATE SET
  enunciado = EXCLUDED.enunciado,
  tipo = EXCLUDED.tipo,
  ordem = EXCLUDED.ordem,
  explicacao = EXCLUDED.explicacao,
  ilustracao = EXCLUDED.ilustracao,
  dificuldade = EXCLUDED.dificuldade,
  configuracao_pratica = EXCLUDED.configuracao_pratica,
  trilha_slug = EXCLUDED.trilha_slug;

INSERT INTO modo_computador_sessoes (
  id, assunto_id, titulo, subtitulo, ordem, xp_base, ilustracao
) VALUES (
  'c3c3c3c3-0000-4000-8000-000000000305',
  'c1c1c1c1-0000-4000-8000-000000000004',
  'Documento longo',
  'Selecionar texto, fonte, cor, cabeçalho e borda',
  4,
  35,
  '📄'
)
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  xp_base = EXCLUDED.xp_base,
  ilustracao = EXCLUDED.ilustracao,
  ativo = true;

INSERT INTO modo_computador_questoes (sessao_id, questao_id, ordem) VALUES
  ('c3c3c3c3-0000-4000-8000-000000000305', 'e8e8e8e8-0000-4000-8000-000000000501', 0),
  ('c3c3c3c3-0000-4000-8000-000000000305', 'e8e8e8e8-0000-4000-8000-000000000502', 1),
  ('c3c3c3c3-0000-4000-8000-000000000305', 'e8e8e8e8-0000-4000-8000-000000000503', 2)
ON CONFLICT (sessao_id, questao_id) DO UPDATE SET
  ordem = EXCLUDED.ordem;

-- Simulador Word (mode: word) no Computador Online — sessão Faixa Início.
-- pratica_windows continua fora da Arena.

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao, ativo)
VALUES (
  'f3f3f3f3-0000-4000-8000-000000000304',
  'a2a2a2a2-0000-4000-8000-000000000009',
  'Prática Simulador — Word S4',
  'lesson',
  93,
  '📝',
  false
)
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  ordem = EXCLUDED.ordem,
  ilustracao = EXCLUDED.ilustracao,
  ativo = false;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min)
VALUES (
  'f4f4f4f4-0000-4000-8000-000000000304',
  'f3f3f3f3-0000-4000-8000-000000000304',
  30,
  8
)
ON CONFLICT (licao_id) DO UPDATE SET
  xp_base = EXCLUDED.xp_base,
  tempo_estimado_min = EXCLUDED.tempo_estimado_min;

INSERT INTO questoes (
  id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao,
  ilustracao, dificuldade, configuracao_pratica
) VALUES
(
  'e8e8e8e8-0000-4000-8000-000000000401',
  'f4f4f4f4-0000-4000-8000-000000000304',
  'word',
  'No editor, o título do trabalho ainda está sem ênfase. Toque no título e aplique negrito na faixa Início.',
  'pratica_windows', 0,
  'Negrito (N) destaca títulos. Na faixa Início, selecione o trecho e toque em N.',
  '📝', 'basico',
  '{
    "mode": "word",
    "scenarioId": "word_negrito_titulo",
    "mission": "Deixe o título em negrito",
    "hint": "Toque em Trabalho de Informática e depois no botão N",
    "documentTitle": "TCC — Informática",
    "paragraphs": [
      { "text": "Trabalho de Informática", "fontSize": 16, "align": "left" },
      { "text": "As normas ABNT definem margens, fonte e espaçamento do documento acadêmico.", "fontSize": 12 },
      { "text": "As referências bibliográficas ficam no final do trabalho.", "fontSize": 12 }
    ],
    "victory": { "paragraphIndex": 0, "bold": true }
  }'::jsonb
),
(
  'e8e8e8e8-0000-4000-8000-000000000402',
  'f4f4f4f4-0000-4000-8000-000000000304',
  'word',
  'Títulos de capa costumam ficar centralizados. Toque no título e use o alinhamento central na faixa Início.',
  'pratica_windows', 1,
  'Centralizar (grupo Parágrafo) posiciona o título no meio da página — padrão de capa e ABNT.',
  '📝', 'intermediario',
  '{
    "mode": "word",
    "scenarioId": "word_centralizar_titulo",
    "mission": "Centralize o título",
    "hint": "Toque no título e depois no ícone de centralizar",
    "documentTitle": "TCC — Informática",
    "paragraphs": [
      { "text": "Trabalho de Informática", "fontSize": 16, "align": "left", "bold": true },
      { "text": "As normas ABNT definem margens, fonte e espaçamento do documento acadêmico.", "fontSize": 12 },
      { "text": "As referências bibliográficas ficam no final do trabalho.", "fontSize": 12 }
    ],
    "victory": { "paragraphIndex": 0, "align": "center" }
  }'::jsonb
),
(
  'e8e8e8e8-0000-4000-8000-000000000403',
  'f4f4f4f4-0000-4000-8000-000000000304',
  'word',
  'O segundo parágrafo deve aparecer em itálico, como observação. Toque nele e aplique I na faixa Início.',
  'pratica_windows', 2,
  'Itálico (I) destaca trechos sem o peso do negrito — útil em observações e títulos de obras.',
  '📝', 'intermediario',
  '{
    "mode": "word",
    "scenarioId": "word_italico_paragrafo",
    "mission": "Aplique itálico no segundo parágrafo",
    "hint": "Toque no parágrafo das normas ABNT e depois no botão I",
    "documentTitle": "TCC — Informática",
    "paragraphs": [
      { "text": "Trabalho de Informática", "fontSize": 16, "align": "center", "bold": true },
      { "text": "As normas ABNT definem margens, fonte e espaçamento do documento acadêmico.", "fontSize": 12 },
      { "text": "As referências bibliográficas ficam no final do trabalho.", "fontSize": 12 }
    ],
    "victory": { "paragraphIndex": 1, "italic": true }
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
  'c3c3c3c3-0000-4000-8000-000000000304',
  'c1c1c1c1-0000-4000-8000-000000000004',
  'Faixa Início e página',
  'Negrito, alinhamento e itálico no editor de texto',
  3,
  30,
  '📝'
)
ON CONFLICT (id) DO UPDATE SET
  titulo = EXCLUDED.titulo,
  subtitulo = EXCLUDED.subtitulo,
  ordem = EXCLUDED.ordem,
  xp_base = EXCLUDED.xp_base,
  ilustracao = EXCLUDED.ilustracao,
  ativo = true;

INSERT INTO modo_computador_questoes (sessao_id, questao_id, ordem) VALUES
  ('c3c3c3c3-0000-4000-8000-000000000304', 'e8e8e8e8-0000-4000-8000-000000000401', 0),
  ('c3c3c3c3-0000-4000-8000-000000000304', 'e8e8e8e8-0000-4000-8000-000000000402', 1),
  ('c3c3c3c3-0000-4000-8000-000000000304', 'e8e8e8e8-0000-4000-8000-000000000403', 2)
ON CONFLICT (sessao_id, questao_id) DO UPDATE SET
  ordem = EXCLUDED.ordem;

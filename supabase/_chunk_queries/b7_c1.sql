-- ===================== TRILHA 7: GOOGLE WORKSPACE ===========================
-- Quiz 40 (Lição: Google Workspace e Google Keep)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000208', 'a4a4a4a4-0000-4000-8000-000000000040', 'O que é o Google Workspace?', 'multipla_escolha', 0, 'O Google Workspace é o conjunto de aplicativos do Google integrados na nuvem.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000209', 'a4a4a4a4-0000-4000-8000-000000000040', 'Os aplicativos do Google Workspace ficam integrados na nuvem e salvam automaticamente.', 'verdadeiro_falso', 1, 'Por estarem na nuvem, as alterações são salvas automaticamente.', '💾', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000210', 'a4a4a4a4-0000-4000-8000-000000000040', 'Para que serve o Google Keep?', 'multipla_escolha', 2, 'O Google Keep é focado na criação de anotações, lembretes e listas de tarefas.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000211', 'a4a4a4a4-0000-4000-8000-000000000040', 'Qual destes é um aplicativo do Google Workspace?', 'multipla_escolha', 3, 'Gmail, Drive, Meet e Agenda fazem parte do Google Workspace.', '📧', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000212', 'a4a4a4a4-0000-4000-8000-000000000040', 'No Google Keep é possível adicionar imagens e cores para personalizar as notas.', 'verdadeiro_falso', 4, 'O Keep permite personalizar notas com cores, imagens e temas.', '🎨', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'O conjunto de aplicativos do Google na nuvem', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Um tipo de computador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Um antivírus', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000208'::uuid, 'Uma rede social', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000209'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000209'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Criar anotações, lembretes e listas de tarefas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Fazer cálculos complexos', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Editar vídeos profissionais', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000210'::uuid, 'Jogar online', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Gmail', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Microsoft Word', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Adobe Photoshop', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000211'::uuid, 'Paint', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000212'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000212'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Seed: lição prática Windows 11 + 3 questões simulador
-- Idempotente — seguro para rodar várias vezes

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ilustracao) VALUES
  (
    'a3a3a3a3-0000-4000-8000-000000000044',
    'a2a2a2a2-0000-4000-8000-000000000003',
    'Prática: Menu e Desktop',
    'lesson',
    3,
    '🖱️'
  )
ON CONFLICT (id) DO NOTHING;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000044', 'a3a3a3a3-0000-4000-8000-000000000044', 30, 8)
ON CONFLICT (licao_id) DO NOTHING;

INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, configuracao_pratica, dificuldade) VALUES
  (
    'a6a6a6a6-0000-4000-8000-000000000001',
    'a4a4a4a4-0000-4000-8000-000000000044',
    'Prática: abra o Menu Iniciar do Windows 11',
    'pratica_windows',
    0,
    'O Menu Iniciar centralizado é uma das marcas do Windows 11. Use o botão Windows na barra de tarefas.',
    '{
      "scenarioId": "open_start_menu",
      "mission": "Abra o Menu Iniciar clicando no botão Windows",
      "hint": "Toque no ícone Windows no centro da barra de tarefas",
      "initialState": { "startMenuOpen": false },
      "victory": { "all": [{ "field": "startMenuOpen", "equals": true }] }
    }'::jsonb,
    'basico'
  ),
  (
    'a6a6a6a6-0000-4000-8000-000000000002',
    'a4a4a4a4-0000-4000-8000-000000000044',
    'Prática: crie uma pasta no Desktop',
    'pratica_windows',
    1,
    'Organizar arquivos em pastas é um hábito fundamental de informática. No Windows, use o clique longo na área de trabalho.',
    '{
      "scenarioId": "create_folder",
      "mission": "Crie uma nova pasta no Desktop",
      "hint": "Toque e segure em uma área vazia da área de trabalho, depois escolha Nova pasta",
      "initialState": { "folderCreated": false },
      "victory": { "all": [{ "field": "folderCreated", "equals": true }] }
    }'::jsonb,
    'intermediario'
  ),
  (
    'a6a6a6a6-0000-4000-8000-000000000003',
    'a4a4a4a4-0000-4000-8000-000000000044',
    'Prática: abra o Excel pelo Menu Iniciar',
    'pratica_windows',
    2,
    'O Microsoft Excel faz parte do pacote Office e pode ser aberto pelo Menu Iniciar, como qualquer aplicativo instalado.',
    '{
      "scenarioId": "open_excel",
      "mission": "Abra o Microsoft Excel pelo Menu Iniciar",
      "hint": "Abra o Menu Iniciar e toque no ícone do Excel",
      "initialState": { "excelOpened": false },
      "victory": { "all": [{ "field": "excelOpened", "equals": true }] }
    }'::jsonb,
    'avancado'
  )
ON CONFLICT (id) DO NOTHING;

-- Desbloqueia a lição prática para alunos que já têm progresso na trilha Windows 11
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT DISTINCT pl.profile_id, 'a3a3a3a3-0000-4000-8000-000000000044'::uuid, 'available'::licao_status
FROM progresso_licao pl
JOIN licoes l ON l.id = pl.licao_id
JOIN modulos m ON m.id = l.modulo_id
WHERE m.trilha_id = 'a1a1a1a1-0000-4000-8000-000000000002'
  AND pl.status IN ('available', 'completed')
ON CONFLICT (profile_id, licao_id) DO NOTHING;

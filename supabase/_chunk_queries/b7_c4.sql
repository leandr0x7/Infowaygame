-- Quiz 43 (BOSS: Desafio Final Workspace)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000223', 'a4a4a4a4-0000-4000-8000-000000000043', 'Qual aplicativo do Google usamos para localizar um endereço/mapa?', 'multipla_escolha', 0, 'O Google Maps é usado para localizar endereços e mapas.', '🗺️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000224', 'a4a4a4a4-0000-4000-8000-000000000043', 'Todos os aplicativos do Workspace funcionam integrados na nuvem.', 'verdadeiro_falso', 1, 'A integração na nuvem é a principal característica do Workspace.', '☁️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000225', 'a4a4a4a4-0000-4000-8000-000000000043', 'Para criar uma reunião online com a turma, qual ferramenta é a ideal?', 'multipla_escolha', 2, 'O Google Meet é a ferramenta para videochamadas e reuniões online.', '🎥', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000226', 'a4a4a4a4-0000-4000-8000-000000000043', 'O Google Docs, o Apresentações e o Drive precisam de internet para funcionar plenamente.', 'verdadeiro_falso', 3, 'Por serem serviços na nuvem, dependem da conexão com a internet.', '🌐', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000227', 'a4a4a4a4-0000-4000-8000-000000000043', 'Qual a melhor forma de fazer um trabalho em grupo no Drive?', 'multipla_escolha', 4, 'Compartilhar a pasta/arquivo como editor permite que vários colegas colaborem.', '👥', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000228', 'a4a4a4a4-0000-4000-8000-000000000043', 'O Google Keep é o aplicativo indicado para criar listas de tarefas e lembretes.', 'verdadeiro_falso', 5, 'O Keep é focado em anotações, listas e lembretes.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000229', 'a4a4a4a4-0000-4000-8000-000000000043', 'Para acessar os aplicativos do Google, clicamos em qual elemento ao lado do perfil?', 'multipla_escolha', 6, 'Clicamos no ícone de "pontinhos" (menu de apps) ao lado do perfil Google.', '⠿', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Maps', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Meet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Keep', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000223'::uuid, 'Google Docs', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000224'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000224'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Meet', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Docs', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Keep', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000225'::uuid, 'Google Drive', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000226'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000226'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Compartilhar a pasta como editor com os colegas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Enviar tudo por carta', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Imprimir e entregar à mão', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000227'::uuid, 'Manter o arquivo só no seu PC', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000228'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000228'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No ícone de pontinhos (menu de apps)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No botão de desligar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'Na tecla Delete', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000229'::uuid, 'No botão de imprimir', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

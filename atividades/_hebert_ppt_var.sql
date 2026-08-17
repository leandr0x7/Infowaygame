-- Variantes Hebert PowerPoint
-- Origem b7b7…; variantes b5b5… / alts b4b4…
-- semanas_apos 2≈14d; 3≈21d

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
  ('b5b5b5b5-0000-4000-8000-000000000001', 'b7b7b7b7-0000-4000-8000-000000000002', 'resposta_digitada', 'Qual tecla inicia a apresentação do PowerPoint desde o início?', 'F5.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000002', 'b7b7b7b7-0000-4000-8000-000000000003', 'complete_lacuna', 'Para duplicar um objeto selecionado no PowerPoint, usa-se ______.', 'Ctrl+D.', 2, 1, '{"gabarito":"Ctrl+D"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000003', 'b7b7b7b7-0000-4000-8000-000000000004', 'resposta_digitada', 'Qual atalho insere um novo slide no PowerPoint?', 'Ctrl+M.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000004', 'b7b7b7b7-0000-4000-8000-000000000011', 'verdadeiro_falso', 'No PowerPoint, transição é a passagem entre slides e animação age sobre objetos do slide.', 'Verdadeiro.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000005', 'b7b7b7b7-0000-4000-8000-000000000012', 'resposta_digitada', 'Qual modo mostra miniaturas de vários slides para reordenar?', 'Classificação de Slides.', 3, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000006', 'b7b7b7b7-0000-4000-8000-000000000021', 'complete_lacuna', 'Diagramas hierárquicos e processos no slide usam principalmente o recurso ______.', 'SmartArt.', 2, 1, '{"gabarito":"SmartArt"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000007', 'b7b7b7b7-0000-4000-8000-000000000031', 'complete_lacuna', 'A ordem dos efeitos de animação é controlada no ______ de Animação.', 'Painel.', 2, 1, '{"gabarito":"Painel"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000008', 'b7b7b7b7-0000-4000-8000-000000000033', 'verdadeiro_falso', 'A opção "Com o anterior" executa o efeito ao mesmo tempo que o efeito anterior.', 'Verdadeiro.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000009', 'b7b7b7b7-0000-4000-8000-000000000034', 'complete_lacuna', 'A opção "Após o anterior" inicia o efeito ______ o anterior terminar.', 'depois / após.', 3, 1, '{"gabarito":"depois"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000010', 'b7b7b7b7-0000-4000-8000-000000000041', 'resposta_digitada', 'Qual recurso padroniza layouts e elementos em vários slides?', 'Mestre de Slides.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000011', 'b7b7b7b7-0000-4000-8000-000000000046', 'complete_lacuna', 'Para listar e selecionar objetos sobrepostos, use o ______ de Seleção.', 'Painel.', 2, 1, '{"gabarito":"Painel"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000012', 'b7b7b7b7-0000-4000-8000-000000000040', 'resposta_digitada', 'Qual tecla encerra o modo de apresentação de slides?', 'Esc.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000013', 'b7b7b7b7-0000-4000-8000-000000000061', 'complete_lacuna', 'Para exibir só um subconjunto de slides sem apagar os outros, cria-se uma Apresentação ______.', 'Personalizada.', 2, 1, '{"gabarito":"Personalizada"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000014', 'b7b7b7b7-0000-4000-8000-000000000064', 'verdadeiro_falso', 'Ocultar Slide remove o slide do arquivo permanentemente.', 'Falso: só impede a exibição normal.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000015', 'b7b7b7b7-0000-4000-8000-000000000068', 'resposta_digitada', 'Qual recurso agrupa slides em blocos (ex.: Introdução, Desenvolvimento)?', 'Seções.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000016', 'b7b7b7b7-0000-4000-8000-000000000073', 'complete_lacuna', 'Para reduzir o tamanho de vídeos/áudios no arquivo, usa-se Compactar ______.', 'Mídia.', 2, 1, '{"gabarito":"Mídia"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000017', 'b7b7b7b7-0000-4000-8000-000000000078', 'resposta_digitada', 'Qual é a extensão padrão moderna de uma apresentação PowerPoint editável?', '.pptx', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000018', 'b7b7b7b7-0000-4000-8000-000000000079', 'complete_lacuna', 'A extensão ______ abre direto em modo de apresentação.', '.ppsx', 3, 1, '{"gabarito":".ppsx"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000019', 'b7b7b7b7-0000-4000-8000-000000000081', 'complete_lacuna', 'Apresentações com macros usam tipicamente a extensão ______.', '.pptm', 2, 1, '{"gabarito":".pptm"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000020', 'b7b7b7b7-0000-4000-8000-000000000084', 'resposta_digitada', 'Qual atalho desfaz a última ação?', 'Ctrl+Z.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000021', 'b7b7b7b7-0000-4000-8000-000000000086', 'complete_lacuna', 'O atalho para salvar a apresentação é ______.', 'Ctrl+S.', 2, 1, '{"gabarito":"Ctrl+S"}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000022', 'b7b7b7b7-0000-4000-8000-000000000089', 'resposta_digitada', 'Qual atalho aplica itálico ao texto selecionado?', 'Ctrl+I.', 2, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000023', 'b7b7b7b7-0000-4000-8000-000000000006', 'resposta_digitada', 'Como se chama o conjunto de cores, fontes e efeitos padronizados do PowerPoint?', 'Tema.', 3, 1, '{}'::jsonb),
  ('b5b5b5b5-0000-4000-8000-000000000024', 'b7b7b7b7-0000-4000-8000-000000000100', 'verdadeiro_falso', 'Mestre de Slides, Seções e recursos de navegação ajudam a padronizar e organizar apresentações grandes.', 'Verdadeiro.', 3, 1, '{}'::jsonb)
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

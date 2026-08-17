-- Variantes Hebert Workspace
-- Origem c9c9…; variantes e5e5… / alts e4e4…
-- semanas_apos 2≈14d; 3≈21d

INSERT INTO questao_variantes (id, questao_origem_id, formato, enunciado, explicacao, semanas_apos, ordem_variante, configuracao_variante) VALUES
  ('e5e5e5e5-0000-4000-8000-000000000001', 'c9c9c9c9-0000-4000-8000-000000000002', 'resposta_digitada', 'Qual serviço do Google Workspace gerencia e-mails?', 'Gmail.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000002', 'c9c9c9c9-0000-4000-8000-000000000006', 'multipla_escolha', 'O Google Drive pode armazenar arquivos que não foram criados no Docs/Sheets/Slides?', 'Sim: PDF, imagens, Office etc.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000003', 'c9c9c9c9-0000-4000-8000-000000000004', 'resposta_digitada', 'Qual app do Google cria planilhas eletrônicas?', 'Google Sheets.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000004', 'c9c9c9c9-0000-4000-8000-000000000005', 'complete_lacuna', 'Videoconferência no Workspace usa principalmente o Google ______.', 'Meet.', 2, 1, '{"gabarito":"Meet"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000005', 'c9c9c9c9-0000-4000-8000-000000000008', 'resposta_digitada', 'Qual app do Google cria apresentações de slides?', 'Google Slides.', 3, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000006', 'c9c9c9c9-0000-4000-8000-000000000011', 'complete_lacuna', 'Quem só pode ver o arquivo, sem editar, tem permissão de ______.', 'Leitor/Visualizador.', 2, 1, '{"gabarito":"visualizador"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000007', 'c9c9c9c9-0000-4000-8000-000000000013', 'resposta_digitada', 'Qual permissão permite alterar o conteúdo de um arquivo no Drive?', 'Editor.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000008', 'c9c9c9c9-0000-4000-8000-000000000016', 'resposta_digitada', 'No Drive, o que usamos para agrupar e organizar arquivos?', 'Pastas.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000009', 'c9c9c9c9-0000-4000-8000-000000000017', 'verdadeiro_falso', 'Mover um arquivo de pasta no Drive apaga o arquivo original e cria outro novo.', 'Falso: o arquivo é o mesmo, só muda de pasta.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000010', 'c9c9c9c9-0000-4000-8000-000000000021', 'resposta_digitada', 'Como se chama a pasta das mensagens recebidas no Gmail?', 'Caixa de entrada.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000011', 'c9c9c9c9-0000-4000-8000-000000000024', 'complete_lacuna', 'Arquivar uma mensagem a remove principalmente da ______.', 'Caixa de entrada.', 2, 1, '{"gabarito":"Caixa de entrada"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000012', 'c9c9c9c9-0000-4000-8000-000000000026', 'complete_lacuna', 'E-mails ainda não enviados ficam em ______.', 'Rascunhos.', 2, 1, '{"gabarito":"Rascunhos"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000013', 'c9c9c9c9-0000-4000-8000-000000000027', 'resposta_digitada', 'Qual campo oculta o e-mail do destinatário dos outros?', 'Cco ou Bcc.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000014', 'c9c9c9c9-0000-4000-8000-000000000028', 'complete_lacuna', 'Agenda e compromissos no Workspace usam o Google ______.', 'Calendar.', 2, 1, '{"gabarito":"Calendar"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000015', 'c9c9c9c9-0000-4000-8000-000000000031', 'verdadeiro_falso', 'Um evento do Calendar pode incluir um link de reunião do Google Meet.', 'Verdadeiro.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000016', 'c9c9c9c9-0000-4000-8000-000000000032', 'resposta_digitada', 'Qual app do Google cria formulários e questionários?', 'Google Forms.', 3, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000017', 'c9c9c9c9-0000-4000-8000-000000000034', 'complete_lacuna', 'Para analisar respostas do Forms em tabela, usa-se o Google ______.', 'Sheets.', 2, 1, '{"gabarito":"Sheets"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000018', 'c9c9c9c9-0000-4000-8000-000000000037', 'complete_lacuna', 'A administração centralizada da organização fica no Google ______ Console.', 'Admin.', 2, 1, '{"gabarito":"Admin"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000019', 'c9c9c9c9-0000-4000-8000-000000000012', 'verdadeiro_falso', 'Ter permissão de editor garante automaticamente o mesmo controle de compartilhamento do proprietário.', 'Falso.', 3, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000020', 'c9c9c9c9-0000-4000-8000-000000000040', 'complete_lacuna', 'Mesmo na nuvem, ainda é necessário controlar ______ de acesso aos arquivos.', 'Permissões.', 2, 1, '{"gabarito":"permissões"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000021', 'c9c9c9c9-0000-4000-8000-000000000014', 'resposta_digitada', 'Arquivo interno: com quem devemos compartilhar?', 'Só com autorizados.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000022', 'c9c9c9c9-0000-4000-8000-000000000023', 'verdadeiro_falso', 'No Gmail é possível anexar arquivos a uma mensagem (respeitando limites).', 'Verdadeiro.', 2, 1, '{}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000023', 'c9c9c9c9-0000-4000-8000-000000000003', 'complete_lacuna', 'Documento de texto colaborativo no Workspace: Google ______.', 'Docs.', 3, 1, '{"gabarito":"Docs"}'::jsonb),
  ('e5e5e5e5-0000-4000-8000-000000000024', 'c9c9c9c9-0000-4000-8000-000000000020', 'verdadeiro_falso', 'O mesmo arquivo no Drive pode ter um usuário como editor e outro só como visualizador.', 'Verdadeiro.', 3, 1, '{}'::jsonb)
ON CONFLICT (questao_origem_id, ordem_variante) DO NOTHING;

-- Quiz 14 (BOSS: Desafio Final Windows 11)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000068', 'a4a4a4a4-0000-4000-8000-000000000014', 'Em que ano o Windows 11 foi lançado?', 'multipla_escolha', 0, 'O Windows 11 foi lançado em 2021.', '📅', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000069', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual atalho RECORTA o item selecionado?', 'multipla_escolha', 1, 'Ctrl + X recorta (move) o item selecionado.', '✂️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000070', 'a4a4a4a4-0000-4000-8000-000000000014', 'O atalho Windows + D exibe a Área de Trabalho minimizando as janelas.', 'verdadeiro_falso', 2, 'Windows + D mostra a área de trabalho rapidamente.', '🖥️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000071', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual a melhor forma de armazenar arquivos para acessá-los de qualquer dispositivo?', 'multipla_escolha', 3, 'A nuvem permite acesso de qualquer lugar com internet.', '☁️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000072', 'a4a4a4a4-0000-4000-8000-000000000014', 'EXE, DLL e SYS são exemplos de arquivos do sistema.', 'verdadeiro_falso', 4, 'Esses formatos fazem parte do funcionamento do sistema operacional.', '🛠️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000073', 'a4a4a4a4-0000-4000-8000-000000000014', 'Qual atalho serve para RENOMEAR um arquivo selecionado?', 'multipla_escolha', 5, 'A tecla F2 renomeia o item selecionado.', '✏️', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000074', 'a4a4a4a4-0000-4000-8000-000000000014', 'Apenas a conta de Administrador pode excluir outras contas de usuário.', 'verdadeiro_falso', 6, 'Somente o Administrador tem permissão para gerenciar e excluir contas.', '🔐', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2021', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2015', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2001', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000068'::uuid, '2010', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + X', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + C', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + V', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000069'::uuid, 'Ctrl + A', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000070'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000070'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Na nuvem (Google Drive, OneDrive)', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas em um caderno', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas no Bloco de Notas', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000071'::uuid, 'Apenas imprimindo tudo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000072'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000072'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'F2', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'F5', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'Ctrl + R', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000073'::uuid, 'Alt + Tab', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000074'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000074'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

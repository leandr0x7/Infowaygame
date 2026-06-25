-- ========================= TRILHA 4: WORD ===================================
-- Quiz 21 (Lição: Conhecendo o Word)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000107', 'a4a4a4a4-0000-4000-8000-000000000021', 'Para que serve o Microsoft Word?', 'multipla_escolha', 0, 'O Word é um editor de texto usado para criar, formatar e aprimorar documentos.', '📝', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000108', 'a4a4a4a4-0000-4000-8000-000000000021', 'No Word, as ferramentas ficam agrupadas em GUIAS (como Página Inicial e Inserir).', 'verdadeiro_falso', 1, 'As guias organizam os comandos por função no Word.', '🗂️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000109', 'a4a4a4a4-0000-4000-8000-000000000021', 'Qual destes é uma alternativa GRATUITA ao Microsoft Word?', 'multipla_escolha', 2, 'O LibreOffice Writer e o Google Docs são alternativas gratuitas ao Word.', '🆓', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000110', 'a4a4a4a4-0000-4000-8000-000000000021', 'Formatar um texto significa apenas digitar palavras.', 'verdadeiro_falso', 3, 'Formatar é mudar a aparência: fonte, cor, tamanho, alinhamento, etc.', '🎨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000111', 'a4a4a4a4-0000-4000-8000-000000000021', 'Qual atalho serve para SALVAR um documento no Word?', 'multipla_escolha', 4, 'Ctrl + B (ou F12) salva o documento no Word em português.', '💾', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Criar e formatar documentos de texto', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Fazer cálculos em planilhas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Editar vídeos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000107'::uuid, 'Navegar na internet', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000108'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000108'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'LibreOffice Writer', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'Adobe Photoshop', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'Windows 11', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000109'::uuid, 'Microsoft Excel', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000110'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000110'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + B', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + P', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + C', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000111'::uuid, 'Ctrl + W', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

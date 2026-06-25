-- Quiz 26 (Lição: Modelos, Currículo e Trabalho Acadêmico)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000132', 'a4a4a4a4-0000-4000-8000-000000000026', 'O que são os MODELOS de documento do Word?', 'multipla_escolha', 0, 'Modelos são documentos pré-formatados (cartas, currículos, etc.) prontos para editar.', '📄', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000133', 'a4a4a4a4-0000-4000-8000-000000000026', 'É possível criar um currículo no Word usando um modelo pronto.', 'verdadeiro_falso', 1, 'O Word oferece modelos de currículo prontos para personalizar.', '📋', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000134', 'a4a4a4a4-0000-4000-8000-000000000026', 'Quais são as duas fontes recomendadas pelas normas da ABNT para trabalhos acadêmicos?', 'multipla_escolha', 2, 'A ABNT recomenda as fontes Arial ou Times New Roman, tamanho 12.', '🎓', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000135', 'a4a4a4a4-0000-4000-8000-000000000026', 'Em qual guia encontramos a opção de criar um Sumário automático?', 'multipla_escolha', 3, 'O Sumário fica na guia Referências.', '📑', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000136', 'a4a4a4a4-0000-4000-8000-000000000026', 'Em um currículo, é correto mentir sobre habilidades e experiências.', 'verdadeiro_falso', 4, 'Nunca minta no currículo; isso pode ser descoberto na entrevista.', '🚫', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Documentos pré-formatados prontos para editar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Um tipo de vírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Peças do computador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000132'::uuid, 'Modelos de impressora', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000133'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000133'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Arial e Times New Roman', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Comic Sans e Impact', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Algerian e Tahoma', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000134'::uuid, 'Courier New e Georgia', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Referências', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Inserir', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Design', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000135'::uuid, 'Layout', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000136'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000136'::uuid, 'Falso', true, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

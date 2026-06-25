-- Quiz 16 (Lição: Cuidados com a IA e Deepfakes)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000080', 'a4a4a4a4-0000-4000-8000-000000000016', 'O que é um deepfake?', 'multipla_escolha', 0, 'Deepfake é um vídeo ou imagem falsa criada por IA que imita uma pessoa real.', '🎭', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000081', 'a4a4a4a4-0000-4000-8000-000000000016', 'Deepfakes podem ser usados para enganar pessoas e espalhar notícias falsas.', 'verdadeiro_falso', 1, 'Deepfakes são uma ameaça por permitir golpes e desinformação convincentes.', '🚨', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000082', 'a4a4a4a4-0000-4000-8000-000000000016', 'Ao ver um vídeo suspeito de uma celebridade pedindo dinheiro, o que devemos fazer?', 'multipla_escolha', 2, 'Devemos desconfiar e checar em fontes oficiais, pois pode ser um deepfake.', '🔍', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000083', 'a4a4a4a4-0000-4000-8000-000000000016', 'A IA só traz benefícios e nunca pode ser usada para o mal.', 'verdadeiro_falso', 3, 'A IA pode ser usada para o bem ou para golpes; por isso precisamos ter cuidado.', '⚖️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000084', 'a4a4a4a4-0000-4000-8000-000000000016', 'Qual destas é uma desvantagem do uso indevido da IA?', 'multipla_escolha', 4, 'A criação de deepfakes e notícias falsas é um risco do uso indevido da IA.', '⚠️', 'avancado')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Vídeo ou imagem falsa criada por IA imitando uma pessoa', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Um tipo de antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Uma rede social nova', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000080'::uuid, 'Um modelo de celular', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000081'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000081'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Desconfiar e checar em fontes oficiais', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Enviar dinheiro imediatamente', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Compartilhar com todos os amigos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000082'::uuid, 'Clicar em todos os links do vídeo', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000083'::uuid, 'Verdadeiro', false, 0),
  ('a5a5a5a5-0000-4000-8000-000000000083'::uuid, 'Falso', true, 1),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Criação de deepfakes e notícias falsas', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Ajudar em pesquisas escolares', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Traduzir textos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000084'::uuid, 'Organizar a agenda', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

-- Duas questões do Word entregavam a resposta no enunciado "(ex.: ...)" e só
-- aceitavam essa única resposta digitada. Viram múltipla escolha (mantém 5 por lição).

-- "Cite um exemplo de propriedade do documento (ex.: autor)."
UPDATE questoes SET tipo = 'multipla_escolha',
  enunciado = 'Qual destes é um exemplo de propriedade do documento no Word?'
WHERE id = 'e8e8e8e8-0000-4000-8000-000000200343';
UPDATE alternativas SET texto = 'Autor', ordem = 0
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200343' AND correta;
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT gen_random_uuid(), 'e8e8e8e8-0000-4000-8000-000000200343', t, false, o
FROM (VALUES ('Marca do monitor', 1), ('Velocidade da internet', 2), ('Modelo do teclado', 3)) v(t, o)
WHERE NOT EXISTS (SELECT 1 FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200343' AND texto = v.t);

-- "Cite um tipo de ambiente em que o Word é muito usado (ex.: escritório)."
UPDATE questoes SET tipo = 'multipla_escolha',
  enunciado = 'Em qual destes ambientes o Word é mais usado?'
WHERE id = 'e8e8e8e8-0000-4000-8000-000000200453';
UPDATE alternativas SET texto = 'Escritório', ordem = 0
WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200453' AND correta;
INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT gen_random_uuid(), 'e8e8e8e8-0000-4000-8000-000000200453', t, false, o
FROM (VALUES ('Fábrica de montagem de carros', 1), ('Estúdio de edição de vídeo', 2), ('Plataforma de jogos online', 3)) v(t, o)
WHERE NOT EXISTS (SELECT 1 FROM alternativas WHERE questao_id = 'e8e8e8e8-0000-4000-8000-000000200453' AND texto = v.t);

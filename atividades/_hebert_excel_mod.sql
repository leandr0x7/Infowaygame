INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('a2a2a2a2-0000-4000-8000-000000000680', 'a1a1a1a1-0000-4000-8000-000000000005', '5. Excel na prática (Hebert)', 'Fórmulas, SE/E/OU, referências $, CONT.SE/SOMASE e erros', 4, '📊')
ON CONFLICT (id) DO NOTHING;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES
  ('a3a3a3a3-0000-4000-8000-000000000685', 'a2a2a2a2-0000-4000-8000-000000000680', 'Células, arquivos e seleção', 'lesson', 0, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000686', 'a2a2a2a2-0000-4000-8000-000000000680', 'Edição e formatação de células', 'lesson', 1, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000687', 'a2a2a2a2-0000-4000-8000-000000000680', 'Mesclar, mínimo e precedência', 'lesson', 2, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000688', 'a2a2a2a2-0000-4000-8000-000000000680', 'Intervalos, SOMA e lógica OU/E', 'lesson', 3, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000689', 'a2a2a2a2-0000-4000-8000-000000000680', 'SE, MÍNIMO e CONT.SE', 'lesson', 4, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000690', 'a2a2a2a2-0000-4000-8000-000000000680', 'CONT.SE, SOMASE e outras planilhas', 'lesson', 5, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000691', 'a2a2a2a2-0000-4000-8000-000000000680', 'Referências relativas e absolutas', 'lesson', 6, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000692', 'a2a2a2a2-0000-4000-8000-000000000680', 'Cópias mistas e SE aninhado', 'lesson', 7, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000693', 'a2a2a2a2-0000-4000-8000-000000000680', 'E, OU e SOMASE na prática', 'lesson', 8, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000694', 'a2a2a2a2-0000-4000-8000-000000000680', 'Texto, ARRED e valor vs exibição', 'lesson', 9, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000695', 'a2a2a2a2-0000-4000-8000-000000000680', 'Filtro, classificação e Tabela', 'lesson', 10, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000696', 'a2a2a2a2-0000-4000-8000-000000000680', 'Exclusões e taxa absoluta', 'lesson', 11, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000697', 'a2a2a2a2-0000-4000-8000-000000000680', 'SE composto e célula vazia', 'lesson', 12, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000698', 'a2a2a2a2-0000-4000-8000-000000000680', 'Tipos de referência e erros', 'lesson', 13, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000699', 'a2a2a2a2-0000-4000-8000-000000000680', 'SOMASES, CONT.SES e MÉDIASE', 'lesson', 14, true, '📊')
ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000685', 'a3a3a3a3-0000-4000-8000-000000000685', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000686', 'a3a3a3a3-0000-4000-8000-000000000686', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000687', 'a3a3a3a3-0000-4000-8000-000000000687', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000688', 'a3a3a3a3-0000-4000-8000-000000000688', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000689', 'a3a3a3a3-0000-4000-8000-000000000689', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000690', 'a3a3a3a3-0000-4000-8000-000000000690', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000691', 'a3a3a3a3-0000-4000-8000-000000000691', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000692', 'a3a3a3a3-0000-4000-8000-000000000692', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000693', 'a3a3a3a3-0000-4000-8000-000000000693', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000694', 'a3a3a3a3-0000-4000-8000-000000000694', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000695', 'a3a3a3a3-0000-4000-8000-000000000695', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000696', 'a3a3a3a3-0000-4000-8000-000000000696', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000697', 'a3a3a3a3-0000-4000-8000-000000000697', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000698', 'a3a3a3a3-0000-4000-8000-000000000698', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000699', 'a3a3a3a3-0000-4000-8000-000000000699', 20, 6)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;

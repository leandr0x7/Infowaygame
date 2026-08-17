-- Seed Hebert: QUESTÕES GOOGLE WORKSPACE.pdf → trilha workspace
-- 8 lições × 5 = 40
-- Idempotente.

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('a2a2a2a2-0000-4000-8000-000000000700', 'a1a1a1a1-0000-4000-8000-000000000007', '4. Workspace na prática (Hebert)', 'Drive/permissões, Gmail, Calendar, Forms→Sheets e Admin', 3, '☁️')
ON CONFLICT (id) DO NOTHING;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES
  ('a3a3a3a3-0000-4000-8000-000000000730', 'a2a2a2a2-0000-4000-8000-000000000700', 'Mapa dos apps do Workspace', 'lesson', 0, true, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000731', 'a2a2a2a2-0000-4000-8000-000000000700', 'Drive, Slides e colaboração', 'lesson', 1, true, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000732', 'a2a2a2a2-0000-4000-8000-000000000700', 'Permissões no Drive', 'lesson', 2, true, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000733', 'a2a2a2a2-0000-4000-8000-000000000700', 'Pastas, busca e compartilhamento', 'lesson', 3, true, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000734', 'a2a2a2a2-0000-4000-8000-000000000700', 'Gmail: caixa, responder e anexos', 'lesson', 4, true, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000735', 'a2a2a2a2-0000-4000-8000-000000000700', 'Rascunhos, Cco e Calendar', 'lesson', 5, true, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000736', 'a2a2a2a2-0000-4000-8000-000000000700', 'Meet, Forms e Sheets', 'lesson', 6, true, '☁️'),
  ('a3a3a3a3-0000-4000-8000-000000000737', 'a2a2a2a2-0000-4000-8000-000000000700', 'Admin e segurança na nuvem', 'lesson', 7, true, '☁️')
ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000730', 'a3a3a3a3-0000-4000-8000-000000000730', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000731', 'a3a3a3a3-0000-4000-8000-000000000731', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000732', 'a3a3a3a3-0000-4000-8000-000000000732', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000733', 'a3a3a3a3-0000-4000-8000-000000000733', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000734', 'a3a3a3a3-0000-4000-8000-000000000734', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000735', 'a3a3a3a3-0000-4000-8000-000000000735', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000736', 'a3a3a3a3-0000-4000-8000-000000000736', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000737', 'a3a3a3a3-0000-4000-8000-000000000737', 20, 6)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;

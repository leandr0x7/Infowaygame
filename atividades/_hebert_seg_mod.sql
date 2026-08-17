-- Seed Hebert: QUESTÕES IPD.pdf → trilha seguranca_informacao
-- Conteúdo = segurança digital (não IPD/Windows)
-- 15 lições × 5 = 75 questões; MC 4 opções; ordenação/lacuna/VF conforme KEY
-- Idempotente.

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('a2a2a2a2-0000-4000-8000-000000000640', 'a1a1a1a1-0000-4000-8000-000000000003', '4. Segurança digital (Hebert)', 'CIA, senhas, phishing, malware, MFA e resposta a incidentes', 3, '🔒')
ON CONFLICT (id) DO NOTHING;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES
  ('a3a3a3a3-0000-4000-8000-000000000650', 'a2a2a2a2-0000-4000-8000-000000000640', 'Fundamentos e ameaças iniciais', 'lesson', 0, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000651', 'a2a2a2a2-0000-4000-8000-000000000640', 'Senhas, phishing e malware', 'lesson', 1, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000652', 'a2a2a2a2-0000-4000-8000-000000000640', 'Multifator, firewall e atualizações', 'lesson', 2, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000653', 'a2a2a2a2-0000-4000-8000-000000000640', 'Integridade, backup e engenharia social', 'lesson', 3, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000654', 'a2a2a2a2-0000-4000-8000-000000000640', 'Credenciais, e-mail e HTTPS', 'lesson', 4, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000655', 'a2a2a2a2-0000-4000-8000-000000000640', 'Canais seguros e menor privilégio', 'lesson', 5, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000656', 'a2a2a2a2-0000-4000-8000-000000000640', 'Disponibilidade, engenharia e mídias', 'lesson', 6, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000657', 'a2a2a2a2-0000-4000-8000-000000000640', 'Integridade, autenticação e autorização', 'lesson', 7, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000658', 'a2a2a2a2-0000-4000-8000-000000000640', 'Criptografia e cópias de segurança', 'lesson', 8, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000659', 'a2a2a2a2-0000-4000-8000-000000000640', 'Incidentes e alertas do navegador', 'lesson', 9, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000660', 'a2a2a2a2-0000-4000-8000-000000000640', 'Camadas de defesa e MFA', 'lesson', 10, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000661', 'a2a2a2a2-0000-4000-8000-000000000640', 'Phishing avançado e privilégios', 'lesson', 11, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000662', 'a2a2a2a2-0000-4000-8000-000000000640', 'Resiliência e defesa em profundidade', 'lesson', 12, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000663', 'a2a2a2a2-0000-4000-8000-000000000640', 'CIA, resposta e softwares', 'lesson', 13, true, '🔒'),
  ('a3a3a3a3-0000-4000-8000-000000000664', 'a2a2a2a2-0000-4000-8000-000000000640', 'UAC, mitos e MFA no dia a dia', 'lesson', 14, true, '🔒')
ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000650', 'a3a3a3a3-0000-4000-8000-000000000650', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000651', 'a3a3a3a3-0000-4000-8000-000000000651', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000652', 'a3a3a3a3-0000-4000-8000-000000000652', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000653', 'a3a3a3a3-0000-4000-8000-000000000653', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000654', 'a3a3a3a3-0000-4000-8000-000000000654', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000655', 'a3a3a3a3-0000-4000-8000-000000000655', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000656', 'a3a3a3a3-0000-4000-8000-000000000656', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000657', 'a3a3a3a3-0000-4000-8000-000000000657', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000658', 'a3a3a3a3-0000-4000-8000-000000000658', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000659', 'a3a3a3a3-0000-4000-8000-000000000659', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000660', 'a3a3a3a3-0000-4000-8000-000000000660', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000661', 'a3a3a3a3-0000-4000-8000-000000000661', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000662', 'a3a3a3a3-0000-4000-8000-000000000662', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000663', 'a3a3a3a3-0000-4000-8000-000000000663', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000664', 'a3a3a3a3-0000-4000-8000-000000000664', 20, 6)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;

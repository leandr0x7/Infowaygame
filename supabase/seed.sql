-- Seed: trilha demo + turma + código convite
-- Seguro para rodar mais de uma vez (ignora duplicatas)

INSERT INTO ligas (slug, nome, ordem) VALUES
  ('pedra', 'Pedra', 0),
  ('bronze', 'Bronze', 1),
  ('prata', 'Prata', 2),
  ('ouro', 'Ouro', 3),
  ('platina', 'Platina', 4),
  ('diamante', 'Diamante', 5)
ON CONFLICT (slug) DO NOTHING;

-- Turmas de Informática 2026 (aluno escolhe no cadastro; código INFO2026 é universal).
INSERT INTO turmas (id, nome, ano_letivo, curso, turno, dia_semana, professor_nome) VALUES
  ('a0000000-0000-4000-8000-000000000001', 'Informática — Seg/Noite (Prof. Leandro)', '2026', 'Informática', 'noite', 'Seg', 'Leandro'),
  ('a0000000-0000-4000-8000-000000000002', 'Informática — Ter/Manhã (Prof. Leandro)', '2026', 'Informática', 'manha', 'Ter', 'Leandro'),
  ('a0000000-0000-4000-8000-000000000003', 'Informática — Qua/Tarde (Prof. Leandro)', '2026', 'Informática', 'tarde', 'Qua', 'Leandro'),
  ('a0000000-0000-4000-8000-000000000004', 'Informática — Qui/Noite (Prof. Luis)', '2026', 'Informática', 'noite', 'Qui', 'Luis')
ON CONFLICT (id) DO NOTHING;

UPDATE turmas SET
  nome = 'Informática — Seg/Noite (Prof. Leandro)',
  curso = 'Informática',
  turno = 'noite',
  dia_semana = 'Seg',
  professor_nome = 'Leandro'
WHERE id = 'a0000000-0000-4000-8000-000000000001';

UPDATE turmas SET
  nome = 'Informática — Ter/Manhã (Prof. Leandro)',
  curso = 'Informática',
  turno = 'manha',
  dia_semana = 'Ter',
  professor_nome = 'Leandro'
WHERE id = 'a0000000-0000-4000-8000-000000000002';

UPDATE turmas SET
  nome = 'Informática — Qua/Tarde (Prof. Leandro)',
  curso = 'Informática',
  turno = 'tarde',
  dia_semana = 'Qua',
  professor_nome = 'Leandro'
WHERE id = 'a0000000-0000-4000-8000-000000000003';

UPDATE turmas SET
  nome = 'Informática — Qui/Noite (Prof. Luis)',
  curso = 'Informática',
  turno = 'noite',
  dia_semana = 'Qui',
  professor_nome = 'Luis'
WHERE id = 'a0000000-0000-4000-8000-000000000004';

-- Código universal INFO2026 — válido para todos; turma escolhida no formulário.
INSERT INTO invite_codes (turma_id, code, max_uses, universal) VALUES
  (NULL, 'INFO2026', 1000, true)
ON CONFLICT (code) DO UPDATE SET
  turma_id = NULL,
  max_uses = GREATEST(invite_codes.max_uses, 1000),
  universal = true,
  ativo = true;

-- Código universal de professor (cadastro em /cadastro?role=teacher)
INSERT INTO invite_codes (turma_id, code, max_uses, universal, audience) VALUES
  (NULL, 'PROF2026', 100, true, 'teacher')
ON CONFLICT (code) DO UPDATE SET
  turma_id = NULL,
  universal = true,
  audience = 'teacher',
  max_uses = GREATEST(invite_codes.max_uses, 100),
  ativo = true;

INSERT INTO invite_codes (turma_id, code, max_uses, universal, audience) VALUES
  (NULL, '03prof', 200, true, 'teacher')
ON CONFLICT (code) DO UPDATE SET
  turma_id = NULL,
  universal = true,
  audience = 'teacher',
  max_uses = GREATEST(invite_codes.max_uses, 200),
  ativo = true;

INSERT INTO trilhas (id, slug, nome, descricao, icone, ordem) VALUES
  ('b0000000-0000-4000-8000-000000000001', 'informatica-basica', 'Informática Básica', 'Fundamentos de hardware, software e Windows', 'monitor', 0)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem) VALUES
  ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', '1. Introdução à Informática', 'Conceitos fundamentais', 0),
  ('c0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', '2. Windows e Produtividade', 'Sistema operacional e atalhos', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem) VALUES
  ('d0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001', 'O que é um computador?', 'lesson', 0),
  ('d0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000001', 'Hardware vs Software', 'lesson', 1),
  ('d0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000001', 'Revisão: Fundamentos', 'review', 2),
  ('d0000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000002', 'Área de Trabalho do Windows', 'lesson', 0),
  ('d0000000-0000-4000-8000-000000000005', 'c0000000-0000-4000-8000-000000000002', 'Atalhos de Teclado', 'lesson', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('e0000000-0000-4000-8000-000000000001', 'd0000000-0000-4000-8000-000000000001', 20, 5),
  ('e0000000-0000-4000-8000-000000000002', 'd0000000-0000-4000-8000-000000000002', 20, 5),
  ('e0000000-0000-4000-8000-000000000003', 'd0000000-0000-4000-8000-000000000003', 25, 7),
  ('e0000000-0000-4000-8000-000000000004', 'd0000000-0000-4000-8000-000000000004', 20, 5),
  ('e0000000-0000-4000-8000-000000000005', 'd0000000-0000-4000-8000-000000000005', 20, 5)
ON CONFLICT (licao_id) DO NOTHING;

-- Quiz 1
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao) VALUES
  ('f0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'Qual componente é considerado o "cérebro" do computador?', 'multipla_escolha', 0, 'A CPU (Central Processing Unit) processa instruções e cálculos.'),
  ('f0000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-000000000001', 'A memória RAM armazena dados permanentemente mesmo sem energia.', 'verdadeiro_falso', 1, 'A RAM é volátil — perde os dados quando desligamos o computador.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('f0000000-0000-4000-8000-000000000001'::uuid, 'CPU (Processador)', true, 0),
  ('f0000000-0000-4000-8000-000000000001'::uuid, 'Monitor', false, 1),
  ('f0000000-0000-4000-8000-000000000001'::uuid, 'Teclado', false, 2),
  ('f0000000-0000-4000-8000-000000000001'::uuid, 'Mouse', false, 3),
  ('f0000000-0000-4000-8000-000000000002'::uuid, 'Verdadeiro', false, 0),
  ('f0000000-0000-4000-8000-000000000002'::uuid, 'Falso', true, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- Quiz 2
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao) VALUES
  ('f0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000002', 'O Windows 11 é um exemplo de:', 'multipla_escolha', 0, 'Sistemas operacionais são software — programas que gerenciam o hardware.'),
  ('f0000000-0000-4000-8000-000000000004', 'e0000000-0000-4000-8000-000000000002', 'O SSD é um dispositivo de armazenamento físico.', 'verdadeiro_falso', 1, 'SSD é hardware — componente físico do computador.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('f0000000-0000-4000-8000-000000000003'::uuid, 'Hardware', false, 0),
  ('f0000000-0000-4000-8000-000000000003'::uuid, 'Software', true, 1),
  ('f0000000-0000-4000-8000-000000000003'::uuid, 'Periférico de entrada', false, 2),
  ('f0000000-0000-4000-8000-000000000003'::uuid, 'Firmware apenas', false, 3),
  ('f0000000-0000-4000-8000-000000000004'::uuid, 'Verdadeiro', true, 0),
  ('f0000000-0000-4000-8000-000000000004'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- Quiz 3
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem) VALUES
  ('f0000000-0000-4000-8000-000000000005', 'e0000000-0000-4000-8000-000000000003', 'Qual periférico é de ENTRADA de dados?', 'multipla_escolha', 0),
  ('f0000000-0000-4000-8000-000000000006', 'e0000000-0000-4000-8000-000000000003', 'O Microsoft Word é um software de produtividade.', 'verdadeiro_falso', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('f0000000-0000-4000-8000-000000000005'::uuid, 'Impressora', false, 0),
  ('f0000000-0000-4000-8000-000000000005'::uuid, 'Webcam', true, 1),
  ('f0000000-0000-4000-8000-000000000005'::uuid, 'Caixa de som', false, 2),
  ('f0000000-0000-4000-8000-000000000005'::uuid, 'Monitor', false, 3),
  ('f0000000-0000-4000-8000-000000000006'::uuid, 'Verdadeiro', true, 0),
  ('f0000000-0000-4000-8000-000000000006'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- Quiz 4
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem) VALUES
  ('f0000000-0000-4000-8000-000000000007', 'e0000000-0000-4000-8000-000000000004', 'Na Área de Trabalho do Windows, os ícones representam:', 'multipla_escolha', 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('f0000000-0000-4000-8000-000000000007'::uuid, 'Atalhos para programas, pastas ou arquivos', true, 0),
  ('f0000000-0000-4000-8000-000000000007'::uuid, 'Apenas hardware conectado', false, 1),
  ('f0000000-0000-4000-8000-000000000007'::uuid, 'Vírus do sistema', false, 2),
  ('f0000000-0000-4000-8000-000000000007'::uuid, 'Drivers da placa-mãe', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

-- Quiz 5
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem) VALUES
  ('f0000000-0000-4000-8000-000000000008', 'e0000000-0000-4000-8000-000000000005', 'Qual atalho copia o texto selecionado?', 'multipla_escolha', 0),
  ('f0000000-0000-4000-8000-000000000009', 'e0000000-0000-4000-8000-000000000005', 'Ctrl + V cola o conteúdo da área de transferência.', 'verdadeiro_falso', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('f0000000-0000-4000-8000-000000000008'::uuid, 'Ctrl + C', true, 0),
  ('f0000000-0000-4000-8000-000000000008'::uuid, 'Ctrl + X', false, 1),
  ('f0000000-0000-4000-8000-000000000008'::uuid, 'Ctrl + Z', false, 2),
  ('f0000000-0000-4000-8000-000000000008'::uuid, 'Alt + F4', false, 3),
  ('f0000000-0000-4000-8000-000000000009'::uuid, 'Verdadeiro', true, 0),
  ('f0000000-0000-4000-8000-000000000009'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (
  SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem
);

INSERT INTO badges (slug, nome, icone, criterio) VALUES
  ('primeira_licao', 'Primeira Lição', 'star', '{"tipo":"licoes","valor":1}'),
  ('streak_4', '4 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":4}'),
  ('xp_500', '500 XP', 'zap', '{"tipo":"xp","valor":500}')
ON CONFLICT (slug) DO NOTHING;

-- Verificação rápida (deve retornar valido = true)
-- SELECT * FROM validar_codigo_convite('INFO2026');

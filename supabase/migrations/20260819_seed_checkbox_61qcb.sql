-- Seed 61QCB: 61 multipla_selecao + ~19 variantes espaçadas
-- Fonte: perguntas checkbox 61QCB.pdf / atividades/_checkbox_61_parsed.json
-- Correções: SOMA gabarito 1+3+4; hiperlinks Word → trilha word
-- Idempotente. Lições com exatamente 5 questões (INFO_ARCH).
-- Depende de: 20260807_multipla_selecao.sql

BEGIN;

INSERT INTO modulos (id, trilha_id, titulo, subtitulo, ordem, ilustracao) VALUES
  ('a2a2a2a2-0000-4000-8000-000000000601', 'a1a1a1a1-0000-4000-8000-000000000001', '5. Seleção múltipla — fundamentos', 'Hardware, CPU, atalhos e revisão por checkbox', 4, '☑️'),
  ('a2a2a2a2-0000-4000-8000-000000000602', 'a1a1a1a1-0000-4000-8000-000000000002', '4. Seleção múltipla — Windows', 'Interface, arquivos, atalhos e revisão por checkbox', 3, '☑️'),
  ('a2a2a2a2-0000-4000-8000-000000000603', 'a1a1a1a1-0000-4000-8000-000000000004', '4. Seleção múltipla — Word', 'Formatação, layout, hiperlinks e revisão por checkbox', 3, '☑️'),
  ('a2a2a2a2-0000-4000-8000-000000000604', 'a1a1a1a1-0000-4000-8000-000000000005', '4. Seleção múltipla — Excel', 'Células, fórmulas, funções e revisão por checkbox', 3, '☑️')
ON CONFLICT (id) DO NOTHING;

INSERT INTO licoes (id, modulo_id, titulo, tipo, ordem, ativo, ilustracao) VALUES
  ('a3a3a3a3-0000-4000-8000-000000000610', 'a2a2a2a2-0000-4000-8000-000000000601', 'Hardware e periféricos', 'lesson', 0, true, '💻'),
  ('a3a3a3a3-0000-4000-8000-000000000611', 'a2a2a2a2-0000-4000-8000-000000000601', 'CPU, memória e atalhos', 'lesson', 1, true, '💻'),
  ('a3a3a3a3-0000-4000-8000-000000000612', 'a2a2a2a2-0000-4000-8000-000000000601', 'Processador e teclas', 'lesson', 2, true, '💻'),
  ('a3a3a3a3-0000-4000-8000-000000000613', 'a2a2a2a2-0000-4000-8000-000000000602', 'Interface e arquivos', 'lesson', 0, true, '🪟'),
  ('a3a3a3a3-0000-4000-8000-000000000614', 'a2a2a2a2-0000-4000-8000-000000000602', 'Sistema e atalhos', 'lesson', 1, true, '🪟'),
  ('a3a3a3a3-0000-4000-8000-000000000615', 'a2a2a2a2-0000-4000-8000-000000000602', 'Contas e produtividade', 'lesson', 2, true, '🪟'),
  ('a3a3a3a3-0000-4000-8000-000000000616', 'a2a2a2a2-0000-4000-8000-000000000603', 'Editor e formatação', 'lesson', 0, true, '📝'),
  ('a3a3a3a3-0000-4000-8000-000000000617', 'a2a2a2a2-0000-4000-8000-000000000603', 'Página e layout', 'lesson', 1, true, '📝'),
  ('a3a3a3a3-0000-4000-8000-000000000618', 'a2a2a2a2-0000-4000-8000-000000000603', 'Documentos e hiperlinks', 'lesson', 2, true, '📝'),
  ('a3a3a3a3-0000-4000-8000-000000000619', 'a2a2a2a2-0000-4000-8000-000000000603', 'Revisão Word (checkbox + reforço)', 'lesson', 3, true, '📝'),
  ('a3a3a3a3-0000-4000-8000-000000000620', 'a2a2a2a2-0000-4000-8000-000000000604', 'Células e fórmulas', 'lesson', 0, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000621', 'a2a2a2a2-0000-4000-8000-000000000604', 'SOMA e intervalos', 'lesson', 1, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000622', 'a2a2a2a2-0000-4000-8000-000000000604', 'Funções e formatação', 'lesson', 2, true, '📊'),
  ('a3a3a3a3-0000-4000-8000-000000000623', 'a2a2a2a2-0000-4000-8000-000000000601', 'Revisão rápida: termos e atalhos', 'lesson', 5, true, '💻'),
  ('a3a3a3a3-0000-4000-8000-000000000624', 'a2a2a2a2-0000-4000-8000-000000000602', 'Revisão: bloqueio e áreas virtuais', 'lesson', 5, true, '🪟'),
  ('a3a3a3a3-0000-4000-8000-000000000625', 'a2a2a2a2-0000-4000-8000-000000000604', 'Revisão: fórmulas, Mesclar e SE', 'lesson', 5, true, '📊')
ON CONFLICT (id) DO UPDATE SET modulo_id = EXCLUDED.modulo_id, titulo = EXCLUDED.titulo, ordem = EXCLUDED.ordem, ativo = true;

INSERT INTO quizzes (id, licao_id, xp_base, tempo_estimado_min) VALUES
  ('a4a4a4a4-0000-4000-8000-000000000610', 'a3a3a3a3-0000-4000-8000-000000000610', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000611', 'a3a3a3a3-0000-4000-8000-000000000611', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000612', 'a3a3a3a3-0000-4000-8000-000000000612', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000613', 'a3a3a3a3-0000-4000-8000-000000000613', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000614', 'a3a3a3a3-0000-4000-8000-000000000614', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000615', 'a3a3a3a3-0000-4000-8000-000000000615', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000616', 'a3a3a3a3-0000-4000-8000-000000000616', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000617', 'a3a3a3a3-0000-4000-8000-000000000617', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000618', 'a3a3a3a3-0000-4000-8000-000000000618', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000619', 'a3a3a3a3-0000-4000-8000-000000000619', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000620', 'a3a3a3a3-0000-4000-8000-000000000620', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000621', 'a3a3a3a3-0000-4000-8000-000000000621', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000622', 'a3a3a3a3-0000-4000-8000-000000000622', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000623', 'a3a3a3a3-0000-4000-8000-000000000623', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000624', 'a3a3a3a3-0000-4000-8000-000000000624', 20, 6),
  ('a4a4a4a4-0000-4000-8000-000000000625', 'a3a3a3a3-0000-4000-8000-000000000625', 20, 6)
ON CONFLICT (id) DO UPDATE SET licao_id = EXCLUDED.licao_id, xp_base = EXCLUDED.xp_base;

-- ===== 61 CHECKBOX =====
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000001', 'a4a4a4a4-0000-4000-8000-000000000610', 'ipd', 'Sobre hardware e software, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Hardware corresponde às partes físicas do computador. | Software corresponde aos programas e sistemas do computador.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000001'::uuid, 'c8c8c8c8-0000-4000-8000-000000000001'::uuid, 'Hardware corresponde às partes físicas do computador.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000002'::uuid, 'c8c8c8c8-0000-4000-8000-000000000001'::uuid, 'Hardware é formado pelos programas instalados no computador.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000003'::uuid, 'c8c8c8c8-0000-4000-8000-000000000001'::uuid, 'Software corresponde aos programas e sistemas do computador.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000004'::uuid, 'c8c8c8c8-0000-4000-8000-000000000001'::uuid, 'Software é o nome dado aos componentes físicos.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000002', 'a4a4a4a4-0000-4000-8000-000000000610', 'ipd', 'Quais dispositivos podem ser utilizados para selecionar itens na tela?', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: Mouse. | Touchpad.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000005'::uuid, 'c8c8c8c8-0000-4000-8000-000000000002'::uuid, 'Impressora.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000006'::uuid, 'c8c8c8c8-0000-4000-8000-000000000002'::uuid, 'Mouse.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000007'::uuid, 'c8c8c8c8-0000-4000-8000-000000000002'::uuid, 'Touchpad.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000008'::uuid, 'c8c8c8c8-0000-4000-8000-000000000002'::uuid, 'Estabilizador.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000003', 'a4a4a4a4-0000-4000-8000-000000000610', 'ipd', 'Sobre a organização do teclado, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: O teclado pode ser dividido em três partes principais. | Uma das partes é o teclado numérico.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000009'::uuid, 'c8c8c8c8-0000-4000-8000-000000000003'::uuid, 'O teclado pode ser dividido em cinco partes principais.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000010'::uuid, 'c8c8c8c8-0000-4000-8000-000000000003'::uuid, 'O teclado pode ser dividido em três partes principais.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000011'::uuid, 'c8c8c8c8-0000-4000-8000-000000000003'::uuid, 'Uma das partes é o teclado numérico.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000012'::uuid, 'c8c8c8c8-0000-4000-8000-000000000003'::uuid, 'O teclado possui apenas uma única seção.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000004', 'a4a4a4a4-0000-4000-8000-000000000610', 'ipd', 'Sobre os botões do mouse, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: O botão esquerdo é usado para selecionar itens. | O botão esquerdo também é usado para abrir arquivos com duplo clique.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000013'::uuid, 'c8c8c8c8-0000-4000-8000-000000000004'::uuid, 'O botão direito é o padrão para abrir arquivos.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000014'::uuid, 'c8c8c8c8-0000-4000-8000-000000000004'::uuid, 'O botão esquerdo é usado para selecionar itens.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000015'::uuid, 'c8c8c8c8-0000-4000-8000-000000000004'::uuid, 'O botão esquerdo também é usado para abrir arquivos com duplo clique.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000016'::uuid, 'c8c8c8c8-0000-4000-8000-000000000004'::uuid, 'O botão direito substitui completamente o esquerdo.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000005', 'a4a4a4a4-0000-4000-8000-000000000610', 'ipd', 'Sobre a placa-mãe, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: É a principal placa do computador. | Nela são conectados os principais componentes do computador.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000017'::uuid, 'c8c8c8c8-0000-4000-8000-000000000005'::uuid, 'É um periférico de entrada.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000018'::uuid, 'c8c8c8c8-0000-4000-8000-000000000005'::uuid, 'É responsável apenas pelo armazenamento de arquivos.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000019'::uuid, 'c8c8c8c8-0000-4000-8000-000000000005'::uuid, 'É a principal placa do computador.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000020'::uuid, 'c8c8c8c8-0000-4000-8000-000000000005'::uuid, 'Nela são conectados os principais componentes do computador.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000006', 'a4a4a4a4-0000-4000-8000-000000000611', 'ipd', 'Quais dos dispositivos abaixo são periféricos de entrada?', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Teclado. | Mouse.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000021'::uuid, 'c8c8c8c8-0000-4000-8000-000000000006'::uuid, 'Monitor.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000022'::uuid, 'c8c8c8c8-0000-4000-8000-000000000006'::uuid, 'Impressora.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000023'::uuid, 'c8c8c8c8-0000-4000-8000-000000000006'::uuid, 'Teclado.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000024'::uuid, 'c8c8c8c8-0000-4000-8000-000000000006'::uuid, 'Mouse.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000007', 'a4a4a4a4-0000-4000-8000-000000000611', 'ipd', 'Sobre a CPU, marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: CPU significa Central Processing Unit . | CPU é uma peça do hardware do computador.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000025'::uuid, 'c8c8c8c8-0000-4000-8000-000000000007'::uuid, 'CPU é um periférico de entrada.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000026'::uuid, 'c8c8c8c8-0000-4000-8000-000000000007'::uuid, 'CPU significa Central Processing Unit .', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000027'::uuid, 'c8c8c8c8-0000-4000-8000-000000000007'::uuid, 'CPU é um programa do sistema operacional.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000028'::uuid, 'c8c8c8c8-0000-4000-8000-000000000007'::uuid, 'CPU é uma peça do hardware do computador.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000008', 'a4a4a4a4-0000-4000-8000-000000000611', 'ipd', 'Sobre a tecla SHIFT, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: Permite acessar os caracteres superiores das teclas. | Permite digitar letras maiúsculas enquanto estiver pressionada.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000029'::uuid, 'c8c8c8c8-0000-4000-8000-000000000008'::uuid, 'Serve para desligar o computador rapidamente.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000030'::uuid, 'c8c8c8c8-0000-4000-8000-000000000008'::uuid, 'Permite acessar os caracteres superiores das teclas.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000031'::uuid, 'c8c8c8c8-0000-4000-8000-000000000008'::uuid, 'É utilizada para abrir o Explorador de Arquivos.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000032'::uuid, 'c8c8c8c8-0000-4000-8000-000000000008'::uuid, 'Permite digitar letras maiúsculas enquanto estiver pressionada.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000009', 'a4a4a4a4-0000-4000-8000-000000000611', 'ipd', 'Sobre os tipos de usuários em sistemas operacionais, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: Administrador. | Usuário comum.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000033'::uuid, 'c8c8c8c8-0000-4000-8000-000000000009'::uuid, 'Gamer.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000034'::uuid, 'c8c8c8c8-0000-4000-8000-000000000009'::uuid, 'Administrador.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000035'::uuid, 'c8c8c8c8-0000-4000-8000-000000000009'::uuid, 'Técnico.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000036'::uuid, 'c8c8c8c8-0000-4000-8000-000000000009'::uuid, 'Usuário comum.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000010', 'a4a4a4a4-0000-4000-8000-000000000611', 'ipd', 'Sobre os dispositivos de proteção elétrica, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: Ajudam a proteger o computador contra variações de energia. | Podem reduzir os riscos de danos causados pela rede elétrica.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000037'::uuid, 'c8c8c8c8-0000-4000-8000-000000000010'::uuid, 'Melhoram a qualidade da imagem do monitor.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000038'::uuid, 'c8c8c8c8-0000-4000-8000-000000000010'::uuid, 'Ajudam a proteger o computador contra variações de energia.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000039'::uuid, 'c8c8c8c8-0000-4000-8000-000000000010'::uuid, 'Aumentam a velocidade da internet.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000040'::uuid, 'c8c8c8c8-0000-4000-8000-000000000010'::uuid, 'Podem reduzir os riscos de danos causados pela rede elétrica.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000011', 'a4a4a4a4-0000-4000-8000-000000000612', 'ipd', 'Sobre o atalho Windows + E, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: É um atalho para acessar o Explorador de Arquivos. | Agiliza na hora de abrir o Explorador de Arquivos.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000041'::uuid, 'c8c8c8c8-0000-4000-8000-000000000011'::uuid, 'Fecha todos os programas abertos.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000042'::uuid, 'c8c8c8c8-0000-4000-8000-000000000011'::uuid, 'Abre o Gerenciador de Tarefas.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000043'::uuid, 'c8c8c8c8-0000-4000-8000-000000000011'::uuid, 'É um atalho para acessar o Explorador de Arquivos.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000044'::uuid, 'c8c8c8c8-0000-4000-8000-000000000011'::uuid, 'Agiliza na hora de abrir o Explorador de Arquivos.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000012', 'a4a4a4a4-0000-4000-8000-000000000612', 'ipd', 'Sobre o processador (CPU), marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: Coordena a execução das instruções dos programas. | Executa cálculos e processa dados.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000045'::uuid, 'c8c8c8c8-0000-4000-8000-000000000012'::uuid, 'Armazena arquivos permanentemente.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000046'::uuid, 'c8c8c8c8-0000-4000-8000-000000000012'::uuid, 'Coordena a execução das instruções dos programas.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000047'::uuid, 'c8c8c8c8-0000-4000-8000-000000000012'::uuid, 'Exibe imagens diretamente no monitor.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000048'::uuid, 'c8c8c8c8-0000-4000-8000-000000000012'::uuid, 'Executa cálculos e processa dados.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000013', 'a4a4a4a4-0000-4000-8000-000000000612', 'ipd', 'Sobre a memória cache, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: Armazena temporariamente dados acessados com frequência pelo processador. | É uma memória muito rápida.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000049'::uuid, 'c8c8c8c8-0000-4000-8000-000000000013'::uuid, 'Substitui completamente a memória RAM.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000050'::uuid, 'c8c8c8c8-0000-4000-8000-000000000013'::uuid, 'É utilizada apenas para armazenar fotos e vídeos.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000051'::uuid, 'c8c8c8c8-0000-4000-8000-000000000013'::uuid, 'Armazena temporariamente dados acessados com frequência pelo processador.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000052'::uuid, 'c8c8c8c8-0000-4000-8000-000000000013'::uuid, 'É uma memória muito rápida.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000014', 'a4a4a4a4-0000-4000-8000-000000000612', 'ipd', 'Sobre o atalho ALT + ENTER, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: Exibe as propriedades de um item selecionado. | Permite visualizar informações como tamanho, tipo e localização do arquivo.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000053'::uuid, 'c8c8c8c8-0000-4000-8000-000000000014'::uuid, 'Cria uma nova pasta.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000054'::uuid, 'c8c8c8c8-0000-4000-8000-000000000014'::uuid, 'Exibe as propriedades de um item selecionado.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000055'::uuid, 'c8c8c8c8-0000-4000-8000-000000000014'::uuid, 'Exclui permanentemente o item selecionado.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000056'::uuid, 'c8c8c8c8-0000-4000-8000-000000000014'::uuid, 'Permite visualizar informações como tamanho, tipo e localização do arquivo.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000015', 'a4a4a4a4-0000-4000-8000-000000000612', 'ipd', 'Sobre a tecla F2, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: É uma tecla de função do teclado. | É utilizada para renomear um arquivo ou pasta selecionado.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000057'::uuid, 'c8c8c8c8-0000-4000-8000-000000000015'::uuid, 'É utilizada para desligar o computador.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000058'::uuid, 'c8c8c8c8-0000-4000-8000-000000000015'::uuid, 'É uma tecla de função do teclado.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000059'::uuid, 'c8c8c8c8-0000-4000-8000-000000000015'::uuid, 'É utilizada para renomear um arquivo ou pasta selecionado.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000060'::uuid, 'c8c8c8c8-0000-4000-8000-000000000015'::uuid, 'Serve para abrir o menu Iniciar.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000016', 'a4a4a4a4-0000-4000-8000-000000000613', 'windows', 'Sobre o Menu Iniciar do Windows 11, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Pode ser reposicionado para a esquerda nas configurações do Windows. | É exibido centralizado na Barra de Tarefas por padrão.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000061'::uuid, 'c8c8c8c8-0000-4000-8000-000000000016'::uuid, 'Fica oculto por padrão e só aparece após reiniciar o computador.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000062'::uuid, 'c8c8c8c8-0000-4000-8000-000000000016'::uuid, 'Pode ser reposicionado para a esquerda nas configurações do Windows.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000063'::uuid, 'c8c8c8c8-0000-4000-8000-000000000016'::uuid, 'É exibido centralizado na Barra de Tarefas por padrão.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000064'::uuid, 'c8c8c8c8-0000-4000-8000-000000000016'::uuid, 'Só pode ser aberto com o mouse.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000017', 'a4a4a4a4-0000-4000-8000-000000000613', 'windows', 'Sobre o Microsoft Edge, marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: É utilizado para navegar na internet. | Já vem instalado no Windows.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000065'::uuid, 'c8c8c8c8-0000-4000-8000-000000000017'::uuid, 'É utilizado para navegar na internet.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000066'::uuid, 'c8c8c8c8-0000-4000-8000-000000000017'::uuid, 'É um editor de imagens desenvolvido pela Microsoft.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000067'::uuid, 'c8c8c8c8-0000-4000-8000-000000000017'::uuid, 'Gerencia os componentes internos do computador.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000068'::uuid, 'c8c8c8c8-0000-4000-8000-000000000017'::uuid, 'Já vem instalado no Windows.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000018', 'a4a4a4a4-0000-4000-8000-000000000613', 'windows', 'Sobre a exclusão de arquivos, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: A Lixeira armazena arquivos excluídos temporariamente. | É possível restaurar arquivos que ainda estão na Lixeira.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000069'::uuid, 'c8c8c8c8-0000-4000-8000-000000000018'::uuid, 'A Lixeira armazena arquivos excluídos temporariamente.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000070'::uuid, 'c8c8c8c8-0000-4000-8000-000000000018'::uuid, 'Todo arquivo apagado desaparece definitivamente.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000071'::uuid, 'c8c8c8c8-0000-4000-8000-000000000018'::uuid, 'É possível restaurar arquivos que ainda estão na Lixeira.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000072'::uuid, 'c8c8c8c8-0000-4000-8000-000000000018'::uuid, 'A Lixeira serve para guardar programas instalados.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000019', 'a4a4a4a4-0000-4000-8000-000000000613', 'windows', 'Sobre o Painel de Controle, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: Permite configurar usuários do sistema. | Permite desinstalar programas.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000073'::uuid, 'c8c8c8c8-0000-4000-8000-000000000019'::uuid, 'Permite configurar usuários do sistema.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000074'::uuid, 'c8c8c8c8-0000-4000-8000-000000000019'::uuid, 'Serve apenas para acessar a internet.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000075'::uuid, 'c8c8c8c8-0000-4000-8000-000000000019'::uuid, 'Permite desinstalar programas.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000076'::uuid, 'c8c8c8c8-0000-4000-8000-000000000019'::uuid, 'É utilizado exclusivamente para editar imagens.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000020', 'a4a4a4a4-0000-4000-8000-000000000613', 'windows', 'Sobre o Windows 11, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: Foi lançado oficialmente em 2021. | É um sistema operacional da Microsoft. | É utilizado para gerenciar os recursos do computador.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000077'::uuid, 'c8c8c8c8-0000-4000-8000-000000000020'::uuid, 'Foi lançado oficialmente em 2021.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000078'::uuid, 'c8c8c8c8-0000-4000-8000-000000000020'::uuid, 'É um sistema operacional da Microsoft.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000079'::uuid, 'c8c8c8c8-0000-4000-8000-000000000020'::uuid, 'Substituiu o Windows 7 diretamente em todos os computadores.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000080'::uuid, 'c8c8c8c8-0000-4000-8000-000000000020'::uuid, 'É utilizado para gerenciar os recursos do computador.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000021', 'a4a4a4a4-0000-4000-8000-000000000614', 'windows', 'Sobre o Gerenciador de Tarefas, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: O atalho Ctrl + Shift + Esc abre o Gerenciador de Tarefas. | É possível visualizar processos em execução.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000081'::uuid, 'c8c8c8c8-0000-4000-8000-000000000021'::uuid, 'O atalho Ctrl + Shift + Esc abre o Gerenciador de Tarefas.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000082'::uuid, 'c8c8c8c8-0000-4000-8000-000000000021'::uuid, 'É possível visualizar processos em execução.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000083'::uuid, 'c8c8c8c8-0000-4000-8000-000000000021'::uuid, 'É aberto apenas pelo Painel de Controle.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000084'::uuid, 'c8c8c8c8-0000-4000-8000-000000000021'::uuid, 'É utilizado para editar imagens.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000022', 'a4a4a4a4-0000-4000-8000-000000000614', 'windows', 'Sobre o atalho Win + L, marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: Bloqueia o computador. | Ajuda a proteger o computador quando o usuário se afasta.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000085'::uuid, 'c8c8c8c8-0000-4000-8000-000000000022'::uuid, 'Abre o Explorador de Arquivos.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000086'::uuid, 'c8c8c8c8-0000-4000-8000-000000000022'::uuid, 'Bloqueia o computador.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000087'::uuid, 'c8c8c8c8-0000-4000-8000-000000000022'::uuid, 'Ajuda a proteger o computador quando o usuário se afasta.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000088'::uuid, 'c8c8c8c8-0000-4000-8000-000000000022'::uuid, 'Desliga o computador imediatamente.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000023', 'a4a4a4a4-0000-4000-8000-000000000614', 'windows', 'Sobre a computação em nuvem, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: Permite acessar arquivos pela internet em diferentes dispositivos. | É utilizada por serviços como OneDrive.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000089'::uuid, 'c8c8c8c8-0000-4000-8000-000000000023'::uuid, 'Permite acessar arquivos pela internet em diferentes dispositivos.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000090'::uuid, 'c8c8c8c8-0000-4000-8000-000000000023'::uuid, 'Funciona apenas em computadores sem internet.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000091'::uuid, 'c8c8c8c8-0000-4000-8000-000000000023'::uuid, 'É utilizada por serviços como OneDrive.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000092'::uuid, 'c8c8c8c8-0000-4000-8000-000000000023'::uuid, 'Substitui completamente o HD do computador.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000024', 'a4a4a4a4-0000-4000-8000-000000000614', 'windows', 'Sobre arquivos .png e .jpeg, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: São formatos de imagem. | Podem armazenar fotografias.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000093'::uuid, 'c8c8c8c8-0000-4000-8000-000000000024'::uuid, 'São formatos de vídeo.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000094'::uuid, 'c8c8c8c8-0000-4000-8000-000000000024'::uuid, 'São formatos de imagem.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000095'::uuid, 'c8c8c8c8-0000-4000-8000-000000000024'::uuid, 'Podem armazenar fotografias.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000096'::uuid, 'c8c8c8c8-0000-4000-8000-000000000024'::uuid, 'São utilizados apenas para planilhas.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000025', 'a4a4a4a4-0000-4000-8000-000000000614', 'windows', 'Sobre os botões das janelas, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: O botão Minimizar envia a janela para a barra de tarefas. | O botão Maximizar amplia a janela.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000097'::uuid, 'c8c8c8c8-0000-4000-8000-000000000025'::uuid, 'O botão Fechar minimiza a janela.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000098'::uuid, 'c8c8c8c8-0000-4000-8000-000000000025'::uuid, 'O botão Restaurar exclui a janela.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000099'::uuid, 'c8c8c8c8-0000-4000-8000-000000000025'::uuid, 'O botão Minimizar envia a janela para a barra de tarefas.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000100'::uuid, 'c8c8c8c8-0000-4000-8000-000000000025'::uuid, 'O botão Maximizar amplia a janela.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000026', 'a4a4a4a4-0000-4000-8000-000000000615', 'windows', 'Sobre o atalho Ctrl + Z, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Desfaz a última ação realizada. | Funciona em diversos programas.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000101'::uuid, 'c8c8c8c8-0000-4000-8000-000000000026'::uuid, 'É utilizado para copiar arquivos.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000102'::uuid, 'c8c8c8c8-0000-4000-8000-000000000026'::uuid, 'Desfaz a última ação realizada.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000103'::uuid, 'c8c8c8c8-0000-4000-8000-000000000026'::uuid, 'Funciona em diversos programas.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000104'::uuid, 'c8c8c8c8-0000-4000-8000-000000000026'::uuid, 'Reinicia o computador.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000027', 'a4a4a4a4-0000-4000-8000-000000000615', 'windows', 'Sobre Software Livre, marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: Pode ser estudado e modificado pelos usuários, conforme sua licença. | Pode ser copiado e redistribuído conforme sua licença.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000105'::uuid, 'c8c8c8c8-0000-4000-8000-000000000027'::uuid, 'Pode ser estudado e modificado pelos usuários, conforme sua licença.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000106'::uuid, 'c8c8c8c8-0000-4000-8000-000000000027'::uuid, 'É obrigatório ser pago.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000107'::uuid, 'c8c8c8c8-0000-4000-8000-000000000027'::uuid, 'Pode ser copiado e redistribuído conforme sua licença.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000108'::uuid, 'c8c8c8c8-0000-4000-8000-000000000027'::uuid, 'Só funciona em sistemas Linux.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000028', 'a4a4a4a4-0000-4000-8000-000000000615', 'windows', 'Sobre áreas de trabalho virtuais, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: O atalho Win + Ctrl + D cria uma nova área de trabalho virtual. | Ajudam a organizar diferentes tarefas.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000109'::uuid, 'c8c8c8c8-0000-4000-8000-000000000028'::uuid, 'O atalho Win + Ctrl + D cria uma nova área de trabalho virtual.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000110'::uuid, 'c8c8c8c8-0000-4000-8000-000000000028'::uuid, 'Excluem automaticamente os programas abertos.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000111'::uuid, 'c8c8c8c8-0000-4000-8000-000000000028'::uuid, 'Ajudam a organizar diferentes tarefas.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000112'::uuid, 'c8c8c8c8-0000-4000-8000-000000000028'::uuid, 'Existem apenas no Windows XP.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000029', 'a4a4a4a4-0000-4000-8000-000000000615', 'windows', 'Sobre o atalho Shift + Delete, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: Exclui o arquivo sem enviá-lo para a Lixeira. | Pode dificultar a recuperação do arquivo.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000113'::uuid, 'c8c8c8c8-0000-4000-8000-000000000029'::uuid, 'Exclui o arquivo sem enviá-lo para a Lixeira.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000114'::uuid, 'c8c8c8c8-0000-4000-8000-000000000029'::uuid, 'Renomeia o arquivo selecionado.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000115'::uuid, 'c8c8c8c8-0000-4000-8000-000000000029'::uuid, 'Pode dificultar a recuperação do arquivo.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000116'::uuid, 'c8c8c8c8-0000-4000-8000-000000000029'::uuid, 'Abre as propriedades do arquivo.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000030', 'a4a4a4a4-0000-4000-8000-000000000615', 'windows', 'Sobre a conta Administrador, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: Possui permissões totais sobre o sistema. | Pode instalar e remover programas.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000117'::uuid, 'c8c8c8c8-0000-4000-8000-000000000030'::uuid, 'Possui permissões totais sobre o sistema.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000118'::uuid, 'c8c8c8c8-0000-4000-8000-000000000030'::uuid, 'Tem menos permissões que um usuário comum.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000119'::uuid, 'c8c8c8c8-0000-4000-8000-000000000030'::uuid, 'Pode instalar e remover programas.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000120'::uuid, 'c8c8c8c8-0000-4000-8000-000000000030'::uuid, 'Só pode acessar arquivos de texto.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000031', 'a4a4a4a4-0000-4000-8000-000000000616', 'word', 'Sobre os hiperlinks no Word, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Podem direcionar o usuário para uma página da internet. | Permitem criar links para endereços de e-mail. | Também podem levar a outra parte do mesmo documento.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000121'::uuid, 'c8c8c8c8-0000-4000-8000-000000000031'::uuid, 'Podem direcionar o usuário para uma página da internet.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000122'::uuid, 'c8c8c8c8-0000-4000-8000-000000000031'::uuid, 'Permitem criar links para endereços de e-mail.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000123'::uuid, 'c8c8c8c8-0000-4000-8000-000000000031'::uuid, 'São utilizados apenas para alterar a cor do texto.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000124'::uuid, 'c8c8c8c8-0000-4000-8000-000000000031'::uuid, 'Também podem levar a outra parte do mesmo documento.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000032', 'a4a4a4a4-0000-4000-8000-000000000616', 'word', 'Sobre o Microsoft Word, marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: O Microsoft Word é um editor de textos. | Permite criar cartas, currículos e documentos. | Possui ferramentas de formatação de texto.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000125'::uuid, 'c8c8c8c8-0000-4000-8000-000000000032'::uuid, 'O Microsoft Word é um editor de textos.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000126'::uuid, 'c8c8c8c8-0000-4000-8000-000000000032'::uuid, 'Permite criar cartas, currículos e documentos.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000127'::uuid, 'c8c8c8c8-0000-4000-8000-000000000032'::uuid, 'É utilizado principalmente para criar planilhas eletrônicas.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000128'::uuid, 'c8c8c8c8-0000-4000-8000-000000000032'::uuid, 'Possui ferramentas de formatação de texto.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000033', 'a4a4a4a4-0000-4000-8000-000000000616', 'word', 'Sobre a guia Página Inicial, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: Permite alterar o tipo da fonte. | Permite alterar o tamanho da fonte. | Contém opções básicas de formatação de texto.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000129'::uuid, 'c8c8c8c8-0000-4000-8000-000000000033'::uuid, 'Permite alterar o tipo da fonte.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000130'::uuid, 'c8c8c8c8-0000-4000-8000-000000000033'::uuid, 'É utilizada para inserir gráficos estatísticos automaticamente.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000131'::uuid, 'c8c8c8c8-0000-4000-8000-000000000033'::uuid, 'Permite alterar o tamanho da fonte.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000132'::uuid, 'c8c8c8c8-0000-4000-8000-000000000033'::uuid, 'Contém opções básicas de formatação de texto.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000034', 'a4a4a4a4-0000-4000-8000-000000000616', 'word', 'Sobre o Zoom do Word, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: O Zoom altera apenas a visualização do documento. | Aumenta ou diminui o tamanho com que a página é exibida. | Pode facilitar a leitura de documentos.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000133'::uuid, 'c8c8c8c8-0000-4000-8000-000000000034'::uuid, 'O Zoom altera apenas a visualização do documento.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000134'::uuid, 'c8c8c8c8-0000-4000-8000-000000000034'::uuid, 'Aumenta ou diminui o tamanho com que a página é exibida.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000135'::uuid, 'c8c8c8c8-0000-4000-8000-000000000034'::uuid, 'Modifica permanentemente o tamanho da fonte do texto.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000136'::uuid, 'c8c8c8c8-0000-4000-8000-000000000034'::uuid, 'Pode facilitar a leitura de documentos.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000035', 'a4a4a4a4-0000-4000-8000-000000000616', 'word', 'Sobre os modelos do Word, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: O Word oferece modelos prontos para currículos. | Os modelos ajudam na criação de documentos com aparência profissional. | É possível editar um modelo depois de escolhê-lo.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000137'::uuid, 'c8c8c8c8-0000-4000-8000-000000000035'::uuid, 'O Word oferece modelos prontos para currículos.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000138'::uuid, 'c8c8c8c8-0000-4000-8000-000000000035'::uuid, 'Os modelos ajudam na criação de documentos com aparência profissional.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000139'::uuid, 'c8c8c8c8-0000-4000-8000-000000000035'::uuid, 'Os modelos existem apenas na versão para celular.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000140'::uuid, 'c8c8c8c8-0000-4000-8000-000000000035'::uuid, 'É possível editar um modelo depois de escolhê-lo.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000036', 'a4a4a4a4-0000-4000-8000-000000000617', 'word', 'Sobre o alinhamento de textos, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Um título pode ser centralizado utilizando o alinhamento de parágrafo. | O alinhamento central posiciona o texto no meio da linha.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000141'::uuid, 'c8c8c8c8-0000-4000-8000-000000000036'::uuid, 'Um título pode ser centralizado utilizando o alinhamento de parágrafo.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000142'::uuid, 'c8c8c8c8-0000-4000-8000-000000000036'::uuid, 'O alinhamento central posiciona o texto no meio da linha.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000143'::uuid, 'c8c8c8c8-0000-4000-8000-000000000036'::uuid, 'O alinhamento central apaga os recuos do documento.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000144'::uuid, 'c8c8c8c8-0000-4000-8000-000000000036'::uuid, 'O alinhamento central altera automaticamente a cor da fonte.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000037', 'a4a4a4a4-0000-4000-8000-000000000617', 'word', 'Sobre o comando =RAND(), marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: O comando =RAND() gera texto de exemplo no Word. | É útil para testar formatações do documento.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000145'::uuid, 'c8c8c8c8-0000-4000-8000-000000000037'::uuid, 'O comando =RAND() gera texto de exemplo no Word.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000146'::uuid, 'c8c8c8c8-0000-4000-8000-000000000037'::uuid, 'É útil para testar formatações do documento.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000147'::uuid, 'c8c8c8c8-0000-4000-8000-000000000037'::uuid, 'O comando =RAND() cria gráficos automaticamente.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000148'::uuid, 'c8c8c8c8-0000-4000-8000-000000000037'::uuid, 'O comando =RAND() é utilizado apenas no Excel.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000038', 'a4a4a4a4-0000-4000-8000-000000000617', 'word', 'Sobre a orientação Paisagem, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: Deixa a página na posição horizontal. | É útil para tabelas e imagens largas. | Pode ser alterada na configuração da página.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000149'::uuid, 'c8c8c8c8-0000-4000-8000-000000000038'::uuid, 'Deixa a página na posição horizontal.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000150'::uuid, 'c8c8c8c8-0000-4000-8000-000000000038'::uuid, 'É útil para tabelas e imagens largas.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000151'::uuid, 'c8c8c8c8-0000-4000-8000-000000000038'::uuid, 'É a orientação padrão de todos os documentos do Word.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000152'::uuid, 'c8c8c8c8-0000-4000-8000-000000000038'::uuid, 'Pode ser alterada na configuração da página.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000039', 'a4a4a4a4-0000-4000-8000-000000000617', 'word', 'Sobre as margens, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: As margens são os espaços em branco ao redor do texto. | Podem ser personalizadas pelo usuário.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000153'::uuid, 'c8c8c8c8-0000-4000-8000-000000000039'::uuid, 'As margens são os espaços em branco ao redor do texto.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000154'::uuid, 'c8c8c8c8-0000-4000-8000-000000000039'::uuid, 'Podem ser personalizadas pelo usuário.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000155'::uuid, 'c8c8c8c8-0000-4000-8000-000000000039'::uuid, 'São utilizadas apenas para inserir imagens.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000156'::uuid, 'c8c8c8c8-0000-4000-8000-000000000039'::uuid, 'Não podem ser modificadas após criar o documento.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000040', 'a4a4a4a4-0000-4000-8000-000000000617', 'word', 'Sobre o Cabeçalho, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: O cabeçalho aparece na parte superior das páginas. | Pode conter informações repetidas em todas as páginas. | É comum inserir títulos ou logotipos no cabeçalho.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000157'::uuid, 'c8c8c8c8-0000-4000-8000-000000000040'::uuid, 'O cabeçalho aparece na parte superior das páginas.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000158'::uuid, 'c8c8c8c8-0000-4000-8000-000000000040'::uuid, 'Pode conter informações repetidas em todas as páginas.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000159'::uuid, 'c8c8c8c8-0000-4000-8000-000000000040'::uuid, 'O cabeçalho serve apenas para inserir imagens.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000160'::uuid, 'c8c8c8c8-0000-4000-8000-000000000040'::uuid, 'É comum inserir títulos ou logotipos no cabeçalho.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000041', 'a4a4a4a4-0000-4000-8000-000000000618', 'word', 'Sobre hiperlinks, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Podem abrir páginas da internet. | Podem direcionar para um endereço de e-mail. | Também podem direcionar para outro ponto do documento.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000161'::uuid, 'c8c8c8c8-0000-4000-8000-000000000041'::uuid, 'Podem abrir páginas da internet.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000162'::uuid, 'c8c8c8c8-0000-4000-8000-000000000041'::uuid, 'Podem direcionar para um endereço de e-mail.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000163'::uuid, 'c8c8c8c8-0000-4000-8000-000000000041'::uuid, 'Servem apenas para alterar a cor do texto.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000164'::uuid, 'c8c8c8c8-0000-4000-8000-000000000041'::uuid, 'Também podem direcionar para outro ponto do documento.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000042', 'a4a4a4a4-0000-4000-8000-000000000618', 'word', 'Sobre a letra capitular, marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: É uma letra ampliada no início de um parágrafo. | É utilizada principalmente para destacar o começo de capítulos. | É um recurso de formatação do Word.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000165'::uuid, 'c8c8c8c8-0000-4000-8000-000000000042'::uuid, 'É uma letra ampliada no início de um parágrafo.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000166'::uuid, 'c8c8c8c8-0000-4000-8000-000000000042'::uuid, 'É utilizada principalmente para destacar o começo de capítulos.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000167'::uuid, 'c8c8c8c8-0000-4000-8000-000000000042'::uuid, 'Serve para criar listas numeradas automaticamente.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000168'::uuid, 'c8c8c8c8-0000-4000-8000-000000000042'::uuid, 'É um recurso de formatação do Word.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000043', 'a4a4a4a4-0000-4000-8000-000000000618', 'word', 'Sobre as colunas no Word, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: O Word permite dividir o texto em colunas. | Esse recurso pode ser utilizado em jornais e boletins.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000169'::uuid, 'c8c8c8c8-0000-4000-8000-000000000043'::uuid, 'O Word permite dividir o texto em colunas.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000170'::uuid, 'c8c8c8c8-0000-4000-8000-000000000043'::uuid, 'Esse recurso pode ser utilizado em jornais e boletins.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000171'::uuid, 'c8c8c8c8-0000-4000-8000-000000000043'::uuid, 'O recurso de colunas só existe no PowerPoint.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000172'::uuid, 'c8c8c8c8-0000-4000-8000-000000000043'::uuid, 'O uso de colunas impede a impressão do documento.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000044', 'a4a4a4a4-0000-4000-8000-000000000618', 'word', 'Sobre o Sumário Automático, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: Está disponível na guia Referências . | Utiliza os estilos de título para organizar o sumário. | Pode ser atualizado quando o documento sofrer alterações.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000173'::uuid, 'c8c8c8c8-0000-4000-8000-000000000044'::uuid, 'Está disponível na guia Referências .', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000174'::uuid, 'c8c8c8c8-0000-4000-8000-000000000044'::uuid, 'Utiliza os estilos de título para organizar o sumário.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000175'::uuid, 'c8c8c8c8-0000-4000-8000-000000000044'::uuid, 'Está localizado na guia Layout .', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000176'::uuid, 'c8c8c8c8-0000-4000-8000-000000000044'::uuid, 'Pode ser atualizado quando o documento sofrer alterações.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000045', 'a4a4a4a4-0000-4000-8000-000000000618', 'word', 'Sobre a proteção de documentos, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: O Word permite proteger documentos com senha. | A proteção é configurada nas opções de proteção/segurança do arquivo. | A proteção ajuda a restringir acessos não autorizados.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000177'::uuid, 'c8c8c8c8-0000-4000-8000-000000000045'::uuid, 'O Word permite proteger documentos com senha.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000178'::uuid, 'c8c8c8c8-0000-4000-8000-000000000045'::uuid, 'A proteção é configurada nas opções de proteção/segurança do arquivo.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000179'::uuid, 'c8c8c8c8-0000-4000-8000-000000000045'::uuid, 'Documentos protegidos nunca mais poderão ser editados.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000180'::uuid, 'c8c8c8c8-0000-4000-8000-000000000045'::uuid, 'A proteção ajuda a restringir acessos não autorizados.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000046', 'a4a4a4a4-0000-4000-8000-000000000619', 'word', 'Sobre editores de texto, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: O LibreOffice Writer é uma alternativa gratuita ao Microsoft Word. | O Google Docs permite criar e editar documentos de texto. | Ambos são alternativas ao Microsoft Word.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000181'::uuid, 'c8c8c8c8-0000-4000-8000-000000000046'::uuid, 'O LibreOffice Writer é uma alternativa gratuita ao Microsoft Word.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000182'::uuid, 'c8c8c8c8-0000-4000-8000-000000000046'::uuid, 'O Google Docs permite criar e editar documentos de texto.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000183'::uuid, 'c8c8c8c8-0000-4000-8000-000000000046'::uuid, 'O Google Docs funciona exclusivamente sem internet.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000184'::uuid, 'c8c8c8c8-0000-4000-8000-000000000046'::uuid, 'Ambos são alternativas ao Microsoft Word.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008001', 'a4a4a4a4-0000-4000-8000-000000000619', 'word', 'O Zoom do Word altera permanentemente o tamanho da fonte do documento.', 'verdadeiro_falso', 1, 'Falso. Zoom só muda a visualização.', '📝', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008001'::uuid, 'c8c8c8c8-0000-4000-8000-000000008001'::uuid, 'Verdadeiro', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000008002'::uuid, 'c8c8c8c8-0000-4000-8000-000000008001'::uuid, 'Falso', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008002', 'a4a4a4a4-0000-4000-8000-000000000619', 'word', 'No Word, arquivos prontos com formatação pré-definida para currículos ou cartas são chamados de quê?', 'resposta_digitada', 2, 'Modelos (templates).', '📝', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008003'::uuid, 'c8c8c8c8-0000-4000-8000-000000008002'::uuid, 'modelos', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008004'::uuid, 'c8c8c8c8-0000-4000-8000-000000008002'::uuid, 'Modelos', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000008005'::uuid, 'c8c8c8c8-0000-4000-8000-000000008002'::uuid, 'modelo', true, 2)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008003', 'a4a4a4a4-0000-4000-8000-000000000619', 'word', 'Qual guia do Word concentra fonte, tamanho e formatação básica de texto?', 'resposta_digitada', 3, 'Página Inicial.', '📝', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008006'::uuid, 'c8c8c8c8-0000-4000-8000-000000008003'::uuid, 'Página Inicial', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008007'::uuid, 'c8c8c8c8-0000-4000-8000-000000008003'::uuid, 'Pagina Inicial', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000008008'::uuid, 'c8c8c8c8-0000-4000-8000-000000008003'::uuid, 'página inicial', true, 2)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008004', 'a4a4a4a4-0000-4000-8000-000000000619', 'word', 'Como se chama o alinhamento que distribui o texto igualmente entre as margens?', 'resposta_digitada', 4, 'Justificado.', '📝', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008009'::uuid, 'c8c8c8c8-0000-4000-8000-000000008004'::uuid, 'justificado', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008010'::uuid, 'c8c8c8c8-0000-4000-8000-000000008004'::uuid, 'Justificado', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000047', 'a4a4a4a4-0000-4000-8000-000000000620', 'excel', 'Sobre as células do Excel, marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Uma célula é formada pelo encontro entre uma linha e uma coluna. | Uma planilha do Excel é composta por várias células organizadas. | As células possuem endereços como A1, B2 e C5.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000185'::uuid, 'c8c8c8c8-0000-4000-8000-000000000047'::uuid, 'Uma célula é formada pelo encontro entre uma linha e uma coluna.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000186'::uuid, 'c8c8c8c8-0000-4000-8000-000000000047'::uuid, 'Uma planilha do Excel é composta por várias células organizadas.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000187'::uuid, 'c8c8c8c8-0000-4000-8000-000000000047'::uuid, 'O nome da planilha representa uma célula específica.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000188'::uuid, 'c8c8c8c8-0000-4000-8000-000000000047'::uuid, 'As células possuem endereços como A1, B2 e C5.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000048', 'a4a4a4a4-0000-4000-8000-000000000620', 'excel', 'Sobre as fórmulas no Excel, marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: O sinal de igual (=) indica que uma fórmula será calculada. | Fórmulas podem realizar operações matemáticas e cálculos.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000189'::uuid, 'c8c8c8c8-0000-4000-8000-000000000048'::uuid, 'O sinal de igual (=) indica que uma fórmula será calculada.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000190'::uuid, 'c8c8c8c8-0000-4000-8000-000000000048'::uuid, 'Fórmulas podem realizar operações matemáticas e cálculos.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000191'::uuid, 'c8c8c8c8-0000-4000-8000-000000000048'::uuid, 'Toda fórmula deve começar com o símbolo de porcentagem (%).', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000192'::uuid, 'c8c8c8c8-0000-4000-8000-000000000048'::uuid, 'O Excel não permite criar fórmulas personalizadas.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000049', 'a4a4a4a4-0000-4000-8000-000000000620', 'excel', 'Sobre a identificação das colunas no Excel, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: As colunas são identificadas por letras. | Depois da coluna Z, aparecem colunas como AA e AB. | Cada coluna possui uma identificação única dentro da planilha.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000193'::uuid, 'c8c8c8c8-0000-4000-8000-000000000049'::uuid, 'As colunas são identificadas por letras.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000194'::uuid, 'c8c8c8c8-0000-4000-8000-000000000049'::uuid, 'Depois da coluna Z, aparecem colunas como AA e AB.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000195'::uuid, 'c8c8c8c8-0000-4000-8000-000000000049'::uuid, 'As colunas são identificadas por números.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000196'::uuid, 'c8c8c8c8-0000-4000-8000-000000000049'::uuid, 'Cada coluna possui uma identificação única dentro da planilha.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000050', 'a4a4a4a4-0000-4000-8000-000000000620', 'excel', 'Sobre a função SOMA(), marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: A função SOMA pode adicionar valores de várias células. | É possível utilizar SOMA em um intervalo de células. | A função SOMA retorna o total dos valores informados.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000197'::uuid, 'c8c8c8c8-0000-4000-8000-000000000050'::uuid, 'A função SOMA pode adicionar valores de várias células.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000198'::uuid, 'c8c8c8c8-0000-4000-8000-000000000050'::uuid, 'A função =MÉDIA() é usada para somar intervalos.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000199'::uuid, 'c8c8c8c8-0000-4000-8000-000000000050'::uuid, 'É possível utilizar SOMA em um intervalo de células.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000200'::uuid, 'c8c8c8c8-0000-4000-8000-000000000050'::uuid, 'A função SOMA retorna o total dos valores informados.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000051', 'a4a4a4a4-0000-4000-8000-000000000620', 'excel', 'Sobre as linhas do Excel, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: As linhas são identificadas por números. | A linha 1 aparece antes da linha 2 em uma planilha.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000201'::uuid, 'c8c8c8c8-0000-4000-8000-000000000051'::uuid, 'As linhas são identificadas por letras.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000202'::uuid, 'c8c8c8c8-0000-4000-8000-000000000051'::uuid, 'As linhas são identificadas por números.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000203'::uuid, 'c8c8c8c8-0000-4000-8000-000000000051'::uuid, 'A linha 1 aparece antes da linha 2 em uma planilha.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000204'::uuid, 'c8c8c8c8-0000-4000-8000-000000000051'::uuid, 'As linhas não podem ser adicionadas em uma planilha existente.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000052', 'a4a4a4a4-0000-4000-8000-000000000621', 'excel', 'Sobre o intervalo na função =SOMA(A1:A10), marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: O símbolo ":" representa um intervalo entre células. | O intervalo inclui as células entre A1 e A10.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000205'::uuid, 'c8c8c8c8-0000-4000-8000-000000000052'::uuid, 'O símbolo ":" representa um intervalo entre células.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000206'::uuid, 'c8c8c8c8-0000-4000-8000-000000000052'::uuid, 'A fórmula soma apenas as células A1 e A10.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000207'::uuid, 'c8c8c8c8-0000-4000-8000-000000000052'::uuid, 'O intervalo inclui as células entre A1 e A10.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000208'::uuid, 'c8c8c8c8-0000-4000-8000-000000000052'::uuid, 'O símbolo ":" significa multiplicação.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000053', 'a4a4a4a4-0000-4000-8000-000000000621', 'excel', 'Sobre a função MÁXIMO(), marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: Retorna o maior valor entre os valores informados. | Pode ser utilizada para encontrar o maior número de um conjunto.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000209'::uuid, 'c8c8c8c8-0000-4000-8000-000000000053'::uuid, 'Retorna o menor valor encontrado em uma lista.', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000000210'::uuid, 'c8c8c8c8-0000-4000-8000-000000000053'::uuid, 'Retorna o maior valor entre os valores informados.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000211'::uuid, 'c8c8c8c8-0000-4000-8000-000000000053'::uuid, 'Pode ser utilizada para encontrar o maior número de um conjunto.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000212'::uuid, 'c8c8c8c8-0000-4000-8000-000000000053'::uuid, 'Substitui a função SOMA() em qualquer situação.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000054', 'a4a4a4a4-0000-4000-8000-000000000621', 'excel', 'Sobre operadores matemáticos no Excel, marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: O símbolo "*" representa a multiplicação. | O símbolo "+" representa soma. | O símbolo "/" representa divisão.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000213'::uuid, 'c8c8c8c8-0000-4000-8000-000000000054'::uuid, 'O símbolo "*" representa a multiplicação.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000214'::uuid, 'c8c8c8c8-0000-4000-8000-000000000054'::uuid, 'O símbolo "+" representa soma.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000215'::uuid, 'c8c8c8c8-0000-4000-8000-000000000054'::uuid, 'A letra "x" é utilizada como operador padrão de multiplicação.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000216'::uuid, 'c8c8c8c8-0000-4000-8000-000000000054'::uuid, 'O símbolo "/" representa divisão.', true, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000055', 'a4a4a4a4-0000-4000-8000-000000000621', 'excel', 'Sobre o uso do ponto e vírgula (;) nas fórmulas, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: Separa argumentos dentro de uma função. | Permite informar diferentes valores ou condições em uma função.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000217'::uuid, 'c8c8c8c8-0000-4000-8000-000000000055'::uuid, 'Separa argumentos dentro de uma função.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000218'::uuid, 'c8c8c8c8-0000-4000-8000-000000000055'::uuid, 'Representa uma operação de divisão.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000219'::uuid, 'c8c8c8c8-0000-4000-8000-000000000055'::uuid, 'Permite informar diferentes valores ou condições em uma função.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000220'::uuid, 'c8c8c8c8-0000-4000-8000-000000000055'::uuid, 'É utilizado apenas em fórmulas matemáticas simples.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000056', 'a4a4a4a4-0000-4000-8000-000000000621', 'excel', 'Sobre a função MÉDIA(), marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: Calcula a média dos valores informados. | Divide a soma dos valores pela quantidade de elementos.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000221'::uuid, 'c8c8c8c8-0000-4000-8000-000000000056'::uuid, 'Calcula a média dos valores informados.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000222'::uuid, 'c8c8c8c8-0000-4000-8000-000000000056'::uuid, 'Realiza a soma dos valores sem dividir pela quantidade de itens.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000223'::uuid, 'c8c8c8c8-0000-4000-8000-000000000056'::uuid, 'Divide a soma dos valores pela quantidade de elementos.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000224'::uuid, 'c8c8c8c8-0000-4000-8000-000000000056'::uuid, 'Retorna sempre o maior valor encontrado.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000057', 'a4a4a4a4-0000-4000-8000-000000000622', 'excel', 'Sobre a função SE(), marque as alternativas corretas.', 'multipla_selecao', 0, 'Marque todas as alternativas corretas. Gabarito: Permite criar condições dentro de uma fórmula. | A estrutura correta é =SE(teste_lógico; valor_se_verdadeiro; valor_se_falso).', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000225'::uuid, 'c8c8c8c8-0000-4000-8000-000000000057'::uuid, 'Permite criar condições dentro de uma fórmula.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000226'::uuid, 'c8c8c8c8-0000-4000-8000-000000000057'::uuid, 'A estrutura correta é =SE(teste_lógico; valor_se_verdadeiro; valor_se_falso).', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000227'::uuid, 'c8c8c8c8-0000-4000-8000-000000000057'::uuid, 'É usada exclusivamente para somar valores.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000228'::uuid, 'c8c8c8c8-0000-4000-8000-000000000057'::uuid, 'Não permite resultados diferentes dependendo da condição.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000058', 'a4a4a4a4-0000-4000-8000-000000000622', 'excel', 'Sobre a função CONT.SE(), marque as alternativas corretas.', 'multipla_selecao', 1, 'Marque todas as alternativas corretas. Gabarito: Conta quantas células atendem a um determinado critério. | É utilizada para contar ocorrências de valores em uma lista.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000229'::uuid, 'c8c8c8c8-0000-4000-8000-000000000058'::uuid, 'Conta quantas células atendem a um determinado critério.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000230'::uuid, 'c8c8c8c8-0000-4000-8000-000000000058'::uuid, 'É utilizada para contar ocorrências de valores em uma lista.', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000000231'::uuid, 'c8c8c8c8-0000-4000-8000-000000000058'::uuid, 'Serve apenas para criar gráficos.', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000000232'::uuid, 'c8c8c8c8-0000-4000-8000-000000000058'::uuid, 'Substitui a função SOMA em cálculos de total.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000059', 'a4a4a4a4-0000-4000-8000-000000000622', 'excel', 'Sobre a função SOMASE(), marque as alternativas corretas.', 'multipla_selecao', 2, 'Marque todas as alternativas corretas. Gabarito: Realiza uma soma baseada em uma condição. | Pode ser usada para somar valores que atendem a uma regra específica.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000233'::uuid, 'c8c8c8c8-0000-4000-8000-000000000059'::uuid, 'Realiza uma soma baseada em uma condição.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000234'::uuid, 'c8c8c8c8-0000-4000-8000-000000000059'::uuid, 'Soma todos os valores de uma planilha sem critérios.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000235'::uuid, 'c8c8c8c8-0000-4000-8000-000000000059'::uuid, 'Pode ser usada para somar valores que atendem a uma regra específica.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000236'::uuid, 'c8c8c8c8-0000-4000-8000-000000000059'::uuid, 'Serve exclusivamente para contar células.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000060', 'a4a4a4a4-0000-4000-8000-000000000622', 'excel', 'Sobre a Formatação Condicional, marque as alternativas corretas.', 'multipla_selecao', 3, 'Marque todas as alternativas corretas. Gabarito: Pode alterar a aparência das células conforme seus valores. | Permite destacar informações importantes automaticamente.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000237'::uuid, 'c8c8c8c8-0000-4000-8000-000000000060'::uuid, 'Pode alterar a aparência das células conforme seus valores.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000238'::uuid, 'c8c8c8c8-0000-4000-8000-000000000060'::uuid, 'É usada para criar senhas de proteção na planilha.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000239'::uuid, 'c8c8c8c8-0000-4000-8000-000000000060'::uuid, 'Permite destacar informações importantes automaticamente.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000240'::uuid, 'c8c8c8c8-0000-4000-8000-000000000060'::uuid, 'Apaga dados que não atendem a uma regra.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000000061', 'a4a4a4a4-0000-4000-8000-000000000622', 'excel', 'Sobre o comando Mesclar e Centralizar, marque as alternativas corretas.', 'multipla_selecao', 4, 'Marque todas as alternativas corretas. Gabarito: Junta duas ou mais células em uma única célula. | Pode centralizar o conteúdo da célula resultante.', '☑️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000000241'::uuid, 'c8c8c8c8-0000-4000-8000-000000000061'::uuid, 'Junta duas ou mais células em uma única célula.', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000000242'::uuid, 'c8c8c8c8-0000-4000-8000-000000000061'::uuid, 'É utilizado para criar funções matemáticas.', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000000243'::uuid, 'c8c8c8c8-0000-4000-8000-000000000061'::uuid, 'Pode centralizar o conteúdo da célula resultante.', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000000244'::uuid, 'c8c8c8c8-0000-4000-8000-000000000061'::uuid, 'Serve para bloquear uma planilha.', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

-- ===== VARIANTES =====
INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008005', 'a4a4a4a4-0000-4000-8000-000000000623', 'ipd', 'A CPU (processador) armazena arquivos de forma permanente no computador.', 'verdadeiro_falso', 0, 'Falso. A CPU processa; armazenamento permanente fica em HD/SSD.', '💻', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008011'::uuid, 'c8c8c8c8-0000-4000-8000-000000008005'::uuid, 'Verdadeiro', false, 0),
  ('c9c9c9c9-0000-4000-8000-000000008012'::uuid, 'c8c8c8c8-0000-4000-8000-000000008005'::uuid, 'Falso', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008006', 'a4a4a4a4-0000-4000-8000-000000000623', 'ipd', 'CPU significa Unidade Central de _____.', 'complete_lacuna', 1, 'CPU = Unidade Central de Processamento.', '💻', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008013'::uuid, 'c8c8c8c8-0000-4000-8000-000000008006'::uuid, 'Processamento', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008014'::uuid, 'c8c8c8c8-0000-4000-8000-000000008006'::uuid, 'Programação', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000008015'::uuid, 'c8c8c8c8-0000-4000-8000-000000008006'::uuid, 'Permanência', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000008016'::uuid, 'c8c8c8c8-0000-4000-8000-000000008006'::uuid, 'Partição', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008007', 'a4a4a4a4-0000-4000-8000-000000000623', 'ipd', 'Qual tecla ativa maiúsculas temporárias e símbolos superiores das teclas?', 'resposta_digitada', 2, 'SHIFT.', '💻', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008017'::uuid, 'c8c8c8c8-0000-4000-8000-000000008007'::uuid, 'SHIFT', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008018'::uuid, 'c8c8c8c8-0000-4000-8000-000000008007'::uuid, 'Shift', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000008019'::uuid, 'c8c8c8c8-0000-4000-8000-000000008007'::uuid, 'shift', true, 2)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008008', 'a4a4a4a4-0000-4000-8000-000000000623', 'ipd', 'Qual tecla de função costuma renomear um arquivo ou pasta selecionada?', 'resposta_digitada', 3, 'F2.', '💻', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008020'::uuid, 'c8c8c8c8-0000-4000-8000-000000008008'::uuid, 'F2', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008021'::uuid, 'c8c8c8c8-0000-4000-8000-000000008008'::uuid, 'f2', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008009', 'a4a4a4a4-0000-4000-8000-000000000623', 'ipd', 'Para que serve principalmente a memória cache da CPU?', 'multipla_escolha', 4, 'Guarda dados/instruções recentes para acelerar a CPU.', '💻', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008022'::uuid, 'c8c8c8c8-0000-4000-8000-000000008009'::uuid, 'Guardar temporariamente dados usados com frequência pela CPU', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008023'::uuid, 'c8c8c8c8-0000-4000-8000-000000008009'::uuid, 'Substituir completamente o HD ou SSD', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000008024'::uuid, 'c8c8c8c8-0000-4000-8000-000000008009'::uuid, 'Imprimir documentos em alta velocidade', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000008025'::uuid, 'c8c8c8c8-0000-4000-8000-000000008009'::uuid, 'Conectar o computador à internet Wi-Fi', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008010', 'a4a4a4a4-0000-4000-8000-000000000624', 'windows', 'O atalho Win + L bloqueia a sessão do Windows.', 'verdadeiro_falso', 0, 'Verdadeiro.', '🪟', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008026'::uuid, 'c8c8c8c8-0000-4000-8000-000000008010'::uuid, 'Verdadeiro', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008027'::uuid, 'c8c8c8c8-0000-4000-8000-000000008010'::uuid, 'Falso', false, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008011', 'a4a4a4a4-0000-4000-8000-000000000624', 'windows', 'Qual atalho abre o Explorador de Arquivos no Windows?', 'resposta_digitada', 1, 'Win + E.', '🪟', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008028'::uuid, 'c8c8c8c8-0000-4000-8000-000000008011'::uuid, 'Win+E', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008029'::uuid, 'c8c8c8c8-0000-4000-8000-000000008011'::uuid, 'Win + E', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000008030'::uuid, 'c8c8c8c8-0000-4000-8000-000000008011'::uuid, 'Windows+E', true, 2)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008012', 'a4a4a4a4-0000-4000-8000-000000000624', 'windows', 'Qual atalho desfaz a última ação na maioria dos programas?', 'resposta_digitada', 2, 'Ctrl + Z.', '🪟', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008031'::uuid, 'c8c8c8c8-0000-4000-8000-000000008012'::uuid, 'Ctrl+Z', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008032'::uuid, 'c8c8c8c8-0000-4000-8000-000000008012'::uuid, 'Ctrl + Z', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008013', 'a4a4a4a4-0000-4000-8000-000000000624', 'windows', 'Para que servem as áreas de trabalho virtuais no Windows 11?', 'multipla_escolha', 3, 'Organizar janelas em espaços separados.', '🪟', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008033'::uuid, 'c8c8c8c8-0000-4000-8000-000000008013'::uuid, 'Organizar janelas em espaços separados na mesma máquina', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008034'::uuid, 'c8c8c8c8-0000-4000-8000-000000008013'::uuid, 'Apagar definitivamente arquivos sem passar pela Lixeira', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000008035'::uuid, 'c8c8c8c8-0000-4000-8000-000000008013'::uuid, 'Substituir o antivírus do sistema', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000008036'::uuid, 'c8c8c8c8-0000-4000-8000-000000008013'::uuid, 'Formatar automaticamente o HD todas as noites', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008014', 'a4a4a4a4-0000-4000-8000-000000000624', 'windows', 'Qual atalho abre diretamente o Gerenciador de Tarefas?', 'resposta_digitada', 4, 'Ctrl + Shift + Esc.', '🪟', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008037'::uuid, 'c8c8c8c8-0000-4000-8000-000000008014'::uuid, 'Ctrl+Shift+Esc', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008038'::uuid, 'c8c8c8c8-0000-4000-8000-000000008014'::uuid, 'Ctrl + Shift + Esc', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008015', 'a4a4a4a4-0000-4000-8000-000000000625', 'excel', 'Com qual caractere toda fórmula do Excel deve começar?', 'resposta_digitada', 0, 'Sinal de igual (=).', '📊', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008039'::uuid, 'c8c8c8c8-0000-4000-8000-000000008015'::uuid, '=', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008040'::uuid, 'c8c8c8c8-0000-4000-8000-000000008015'::uuid, 'igual', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008016', 'a4a4a4a4-0000-4000-8000-000000000625', 'excel', 'Qual função do Excel soma valores de um intervalo?', 'resposta_digitada', 1, 'SOMA.', '📊', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008041'::uuid, 'c8c8c8c8-0000-4000-8000-000000008016'::uuid, 'SOMA', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008042'::uuid, 'c8c8c8c8-0000-4000-8000-000000008016'::uuid, 'soma', true, 1)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008017', 'a4a4a4a4-0000-4000-8000-000000000625', 'excel', 'O comando Mesclar e _____ une células e centraliza o conteúdo.', 'complete_lacuna', 2, 'Centralizar.', '📊', 'basico')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008043'::uuid, 'c8c8c8c8-0000-4000-8000-000000008017'::uuid, 'Centralizar', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008044'::uuid, 'c8c8c8c8-0000-4000-8000-000000008017'::uuid, 'Dividir', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000008045'::uuid, 'c8c8c8c8-0000-4000-8000-000000008017'::uuid, 'Ocultar', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000008046'::uuid, 'c8c8c8c8-0000-4000-8000-000000008017'::uuid, 'Filtrar', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008018', 'a4a4a4a4-0000-4000-8000-000000000625', 'excel', 'O que faz o comando Mesclar e Centralizar no Excel?', 'multipla_escolha', 3, 'Une células e centraliza o texto.', '📊', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008047'::uuid, 'c8c8c8c8-0000-4000-8000-000000008018'::uuid, 'Une as células selecionadas e centraliza o conteúdo', true, 0),
  ('c9c9c9c9-0000-4000-8000-000000008048'::uuid, 'c8c8c8c8-0000-4000-8000-000000008018'::uuid, 'Soma automaticamente todos os valores da planilha', false, 1),
  ('c9c9c9c9-0000-4000-8000-000000008049'::uuid, 'c8c8c8c8-0000-4000-8000-000000008018'::uuid, 'Cria um gráfico de pizza com um clique', false, 2),
  ('c9c9c9c9-0000-4000-8000-000000008050'::uuid, 'c8c8c8c8-0000-4000-8000-000000008018'::uuid, 'Protege a planilha com senha de administrador', false, 3)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

INSERT INTO questoes (id, quiz_id, trilha_slug, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('c8c8c8c8-0000-4000-8000-000000008019', 'a4a4a4a4-0000-4000-8000-000000000625', 'excel', 'Ordene os pedaços para montar a estrutura básica da função SE no Excel (PT-BR):', 'ordenacao_blocos', 4, '=SE( → condição; → se_verdadeiro; → se_falso)', '📊', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (id, questao_id, texto, correta, ordem)
SELECT v.id, v.questao_id, v.texto, v.correta, v.ordem FROM (VALUES
  ('c9c9c9c9-0000-4000-8000-000000008051'::uuid, 'c8c8c8c8-0000-4000-8000-000000008019'::uuid, '=SE(', true, 1),
  ('c9c9c9c9-0000-4000-8000-000000008052'::uuid, 'c8c8c8c8-0000-4000-8000-000000008019'::uuid, 'condição;', true, 2),
  ('c9c9c9c9-0000-4000-8000-000000008053'::uuid, 'c8c8c8c8-0000-4000-8000-000000008019'::uuid, 'se_verdadeiro;', true, 3),
  ('c9c9c9c9-0000-4000-8000-000000008054'::uuid, 'c8c8c8c8-0000-4000-8000-000000008019'::uuid, 'se_falso)', true, 4)
) AS v(id, questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.id = v.id);

COMMIT;

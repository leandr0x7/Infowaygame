-- ========================= TRILHA 1: IPD ====================================
-- Quiz 1 (Lição: O que é Informática?)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000001', 'a4a4a4a4-0000-4000-8000-000000000001', 'O que significa a palavra "informática"?', 'multipla_escolha', 0, 'Informática vem de "informação automática": o tratamento automático da informação por computadores.', '💡', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000002', 'a4a4a4a4-0000-4000-8000-000000000001', 'A pessoa que opera o computador é chamada de usuário.', 'verdadeiro_falso', 1, 'O usuário é quem interage e utiliza o computador para realizar suas tarefas.', '👤', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000003', 'a4a4a4a4-0000-4000-8000-000000000001', 'Qual destes é um tipo de computador?', 'multipla_escolha', 2, 'Notebook, desktop, tablet e smartphone são tipos de computadores de uso pessoal.', '💻', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000004', 'a4a4a4a4-0000-4000-8000-000000000001', 'A interface é a parte do sistema com a qual o usuário interage (telas, ícones e botões).', 'verdadeiro_falso', 3, 'A interface é justamente o meio de comunicação entre o usuário e o computador.', '🖥️', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000005', 'a4a4a4a4-0000-4000-8000-000000000001', 'Qual tecla do teclado serve para apagar o caractere à esquerda do cursor?', 'multipla_escolha', 4, 'A tecla Backspace apaga o caractere imediatamente à esquerda do cursor.', '⌨️', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Informação automática', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Informação manual', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Forma de internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000001'::uuid, 'Tipo de monitor', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000002'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000002'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Notebook', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Estabilizador', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Cabo de força', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000003'::uuid, 'Tomada', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000004'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000004'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Backspace', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Caps Lock', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Enter', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000005'::uuid, 'Shift', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

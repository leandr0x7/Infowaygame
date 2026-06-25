-- ===================== TRILHA 2: WINDOWS 11 =================================
-- Quiz 7 (Lição: Introdução ao Windows 11)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000033', 'a4a4a4a4-0000-4000-8000-000000000007', 'O Windows 11 é um exemplo de qual tipo de programa?', 'multipla_escolha', 0, 'O Windows 11 é um sistema operacional, o software que gerencia todo o computador.', '🪟', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000034', 'a4a4a4a4-0000-4000-8000-000000000007', 'No Windows 11, o Menu Iniciar fica centralizado por padrão.', 'verdadeiro_falso', 1, 'O Windows 11 trouxe o Menu Iniciar centralizado na barra de tarefas.', '🎯', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000035', 'a4a4a4a4-0000-4000-8000-000000000007', 'Qual versão do Windows introduziu o Menu Iniciar pela primeira vez?', 'multipla_escolha', 2, 'O Windows 95 foi o primeiro a trazer o Menu Iniciar.', '🕘', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000036', 'a4a4a4a4-0000-4000-8000-000000000007', 'Qual é o navegador de internet que já vem instalado no Windows 11?', 'multipla_escolha', 3, 'O Microsoft Edge é o navegador padrão do Windows.', '🌐', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000037', 'a4a4a4a4-0000-4000-8000-000000000007', 'A loja de aplicativos do Windows 11 se chama Microsoft Store.', 'verdadeiro_falso', 4, 'A Microsoft Store é a loja oficial de apps e jogos do Windows.', '🛒', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Sistema operacional', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Antivírus', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Navegador', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000033'::uuid, 'Planilha', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000034'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000034'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 95', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 11', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows XP', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000035'::uuid, 'Windows 10', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Microsoft Edge', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Google Chrome', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Mozilla Firefox', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000036'::uuid, 'Safari', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000037'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000037'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

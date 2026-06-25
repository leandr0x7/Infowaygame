-- Quiz 11 (Lição: Painel de Controle e Contas de Usuário)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000053', 'a4a4a4a4-0000-4000-8000-000000000011', 'Para que serve o Painel de Controle do Windows?', 'multipla_escolha', 0, 'O Painel de Controle permite configurar e personalizar o sistema.', '⚙️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000054', 'a4a4a4a4-0000-4000-8000-000000000011', 'Quais são os dois tipos de conta de usuário no Windows 11?', 'multipla_escolha', 1, 'As contas são: Usuário Padrão e Administrador.', '👥', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000055', 'a4a4a4a4-0000-4000-8000-000000000011', 'A conta de Administrador tem mais permissões que a conta de Usuário Padrão.', 'verdadeiro_falso', 2, 'O Administrador pode instalar programas e gerenciar outras contas.', '🔑', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000056', 'a4a4a4a4-0000-4000-8000-000000000011', 'O que é um software livre?', 'multipla_escolha', 3, 'Software livre pode ser executado, copiado, modificado e redistribuído livremente.', '🆓', 'avancado'),
  ('a5a5a5a5-0000-4000-8000-000000000057', 'a4a4a4a4-0000-4000-8000-000000000011', 'Para desinstalar um programa, usamos a opção "Desinstalar um programa" do Painel de Controle.', 'verdadeiro_falso', 4, 'Pelo Painel de Controle é possível desinstalar programas com segurança.', '🧹', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Configurar e personalizar o sistema', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Navegar na internet', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Editar fotos', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000053'::uuid, 'Criar apresentações', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Usuário Padrão e Administrador', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Básica e Avançada', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Visitante e Convidado', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000054'::uuid, 'Local e Global', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000055'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000055'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que pode ser usado, copiado e modificado livremente', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que custa muito caro', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Programa que só funciona no Mac', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000056'::uuid, 'Um tipo de vírus', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000057'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000057'::uuid, 'Falso', false, 1)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

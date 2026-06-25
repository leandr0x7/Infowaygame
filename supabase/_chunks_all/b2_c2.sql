-- Quiz 8 (Lição: Janelas, Barra de Tarefas e Área de Trabalho)
INSERT INTO questoes (id, quiz_id, enunciado, tipo, ordem, explicacao, ilustracao, dificuldade) VALUES
  ('a5a5a5a5-0000-4000-8000-000000000038', 'a4a4a4a4-0000-4000-8000-000000000008', 'Qual botão da janela a faz desaparecer da tela, mas mantém o programa aberto na barra de tarefas?', 'multipla_escolha', 0, 'O botão Minimizar esconde a janela sem fechar o programa.', '🗕', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000039', 'a4a4a4a4-0000-4000-8000-000000000008', 'Usar vários programas ao mesmo tempo no Windows é chamado de multitarefa.', 'verdadeiro_falso', 1, 'Multitarefa é a capacidade de executar vários programas simultaneamente.', '🔀', 'intermediario'),
  ('a5a5a5a5-0000-4000-8000-000000000040', 'a4a4a4a4-0000-4000-8000-000000000008', 'Para que serve a Lixeira na Área de Trabalho?', 'multipla_escolha', 2, 'A Lixeira guarda arquivos apagados, permitindo restaurá-los depois.', '🗑️', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000041', 'a4a4a4a4-0000-4000-8000-000000000008', 'A Barra de Tarefas do Windows 11 fica na parte inferior da tela com os ícones centralizados.', 'verdadeiro_falso', 3, 'A barra de tarefas fica embaixo e, no Windows 11, traz os ícones ao centro.', '📊', 'basico'),
  ('a5a5a5a5-0000-4000-8000-000000000042', 'a4a4a4a4-0000-4000-8000-000000000008', 'Pela barra de títulos de uma janela é possível:', 'multipla_escolha', 4, 'Clicando e arrastando a barra de títulos, movemos a janela pela tela.', '🗔', 'intermediario')
ON CONFLICT (id) DO NOTHING;

INSERT INTO alternativas (questao_id, texto, correta, ordem)
SELECT v.questao_id, v.texto, v.correta, v.ordem
FROM (VALUES
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Minimizar', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Fechar', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Maximizar', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000038'::uuid, 'Restaurar', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000039'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000039'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Guardar arquivos apagados para poder restaurá-los', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Instalar novos programas', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Navegar na internet', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000040'::uuid, 'Aumentar a memória RAM', false, 3),
  ('a5a5a5a5-0000-4000-8000-000000000041'::uuid, 'Verdadeiro', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000041'::uuid, 'Falso', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Mover a janela pela tela', true, 0),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Apagar o arquivo', false, 1),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Imprimir o documento', false, 2),
  ('a5a5a5a5-0000-4000-8000-000000000042'::uuid, 'Desligar o computador', false, 3)
) AS v(questao_id, texto, correta, ordem)
WHERE NOT EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = v.questao_id AND a.ordem = v.ordem);

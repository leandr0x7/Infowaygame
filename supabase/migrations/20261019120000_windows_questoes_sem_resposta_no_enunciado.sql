-- Trilha Windows: 14 questões entregavam a resposta no próprio enunciado
-- (ex.: "(digite: Windows + L)", "(uma palavra: Edge)", "Qual pasta guarda documentos…?" → Documentos).
-- Os enunciados foram reescritos sem a resposta; as alternativas/respostas aceitas não mudam.
UPDATE public.questoes q SET enunciado = v.novo
FROM (VALUES
  ('6f6d3982-568b-4eab-9212-564628548864'::uuid, 'Qual atalho de teclado bloqueia o computador sem encerrar a sessão? (digite o atalho)'),
  ('447bd0ce-780e-4dfb-9f25-fa40e5140147', 'Como se chama o navegador que já vem instalado no Windows 11? (uma palavra)'),
  ('de1747cd-4323-4772-a3a7-aff5be58087d', 'Qual tipo de conta de usuário do Windows tem mais permissões? (uma palavra)'),
  ('05aee97e-e8cc-45b1-b524-d3cfda426c39', 'Como se chama o tipo de software cujo código qualquer pessoa pode copiar, estudar e modificar? (software ___)'),
  ('e196eaf8-4bf9-4def-a825-0b329f83e912', 'Qual atalho exclui um arquivo de forma permanente, sem passar pela Lixeira? (digite o atalho)'),
  ('73714882-3026-4afa-90b6-caf2787f2b32', 'Que atalho alterna entre os programas abertos? (digite o atalho)'),
  ('fc8e6a0f-0f5e-4fec-afe2-376329459e21', 'Qual atalho desfaz a última ação? (digite o atalho)'),
  ('8fbaae76-843d-4290-91c5-8960e73ec0d3', 'Qual atalho abre direto o Gerenciador de Tarefas? (digite o atalho)'),
  ('2a754ed2-c65f-47bc-ab4b-294a8f7fe89c', 'Em qual pasta padrão do Windows costumam ficar os textos, PDFs, planilhas e apresentações do usuário?'),
  ('bcdda6f7-056d-4216-82b1-299cdbc8f57a', 'Qual pasta padrão armazena os arquivos de áudio, como canções e podcasts?'),
  ('c4bee3c6-64e0-4142-b73a-f555119da5b6', 'Em qual pasta padrão ficam as filmagens feitas pelo usuário?'),
  ('a6d27967-2cb1-48eb-8202-faab680afd8c', 'O serviço de nuvem Drive, usado para guardar arquivos online, pertence a qual empresa?'),
  ('65418a64-a069-47ad-9b07-bffdeab77916', 'No Gmail, qual botão você clica para iniciar uma nova mensagem?'),
  ('54c9993d-e0d6-49f9-972a-21bc0540eeba', 'Para criar um agrupador de arquivos no Drive, clique em Novo e depois em _____.')
) AS v(id, novo)
WHERE q.id = v.id;

-- Word em português: negrito é Ctrl+N, salvar é Ctrl+B, F12 é Salvar como.
-- Desfaz a aceitação de Ctrl+B como negrito (20260923200000_negrito_atalho_flexivel).

UPDATE public.alternativas
SET correta = false
WHERE id IN (
  '0d3012e4-4c1b-4483-acc0-3d87a2f3574f',
  '7cf60809-0b46-4a8a-bb39-8472b0235efa',
  'a163496a-dff1-4d74-a7ce-b4f6e0b09a67'
);

DELETE FROM public.alternativas
WHERE id IN (
  '4d7bb6ad-10d6-4485-b5f6-b00a25d05cf8',
  '6014209b-a820-497d-a06f-0cf85eaf0b03',
  '6d5ecb43-ddd5-4dba-88d4-b7cbc13ea233',
  '4a9f4b2d-f425-47f5-ab74-9e47b289842f',
  '27a91635-c34f-4ffd-b657-79af0cd733aa',
  'f181d239-45fb-4516-bae5-fb43163709f9',
  'c7affd2a-e399-4898-a4ba-0e76dccf4fe3',
  'd86e881d-ece4-4385-8f54-c47e1de4ad86'
);

UPDATE public.alternativas SET correta = false
WHERE id = 'd6d6d6d6-0000-4000-8000-000000000048';

UPDATE public.alternativas SET correta = true
WHERE id = 'd6d6d6d6-0000-4000-8000-000000000049';

UPDATE public.questoes
SET explicacao = 'No Word em português, negrito é Ctrl+N. Ctrl+B salva o documento.'
WHERE id IN (
  'e8e8e8e8-0000-4000-8000-000000200171',
  'e8e8e8e8-0000-4000-8000-000000200172',
  'e8e8e8e8-0000-4000-8000-000000200173',
  'e8e8e8e8-0000-4000-8000-000000200181',
  'e8e8e8e8-0000-4000-8000-000000200182',
  'e8e8e8e8-0000-4000-8000-000000200183',
  'a5a5a5a5-0000-4000-8000-000000000112',
  'd7d7d7d7-0000-4000-8000-000000000016'
);

UPDATE public.questoes
SET explicacao = 'No Word em português, Ctrl+B salva o documento. F12 abre Salvar como.'
WHERE id = 'a5a5a5a5-0000-4000-8000-000000000111';

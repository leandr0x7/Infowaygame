-- Remove a imagem de teste da 1ª pergunta da trilha IPD.

UPDATE public.questoes
SET
  imagem_url = NULL,
  imagem_legenda = NULL
WHERE id = 'a5a5a5a5-0000-4000-8000-000000000001'
  AND imagem_url = '/questoes/teste-ipd-primeira.png';

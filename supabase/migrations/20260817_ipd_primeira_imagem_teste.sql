-- Teste: referência visual na 1ª pergunta da trilha IPD.
-- Arquivo estático em public/questoes/teste-ipd-primeira.png

UPDATE public.questoes
SET
  imagem_url = '/questoes/teste-ipd-primeira.png',
  imagem_legenda = 'Referência visual de teste'
WHERE id = 'a5a5a5a5-0000-4000-8000-000000000001';

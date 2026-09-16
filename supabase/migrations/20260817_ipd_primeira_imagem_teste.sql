-- Teste: referência visual na 1ª pergunta da trilha IPD.
-- Arquivo estático em public/questoes/teste-ipd-primeira.png

ALTER TABLE public.questoes
  ADD COLUMN IF NOT EXISTS imagem_url TEXT,
  ADD COLUMN IF NOT EXISTS imagem_legenda TEXT;

UPDATE public.questoes
SET
  imagem_url = '/questoes/teste-ipd-primeira.png',
  imagem_legenda = 'Referência visual de teste'
WHERE id = 'a5a5a5a5-0000-4000-8000-000000000001';

-- Gabarito antigo: RAM → SSD → HD → Pen drive (pen drive como o maior).
-- Os rótulos já trazem as capacidades: pen drive (8–128 GB) é menor que SSD e HD.
-- Ordem correta: RAM → pen drive → SSD → HD.

UPDATE public.questoes
SET explicacao = 'Pelas capacidades típicas dos blocos: RAM 8–32 GB, pen drive 8–128 GB, SSD interno 256 GB–2 TB, HD secundário 1–8 TB.'
WHERE id = 'a5a5a5a5-0000-4000-8000-000000002122';

UPDATE public.alternativas
SET ordem = ordem + 100
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000002122';

UPDATE public.alternativas
SET ordem = CASE texto
  WHEN 'Memória RAM (8–32 GB)' THEN 1
  WHEN 'Pen drive (8–128 GB)' THEN 2
  WHEN 'SSD interno (256 GB – 2 TB)' THEN 3
  WHEN 'HD secundário (1–8 TB)' THEN 4
  ELSE ordem
END
WHERE questao_id = 'a5a5a5a5-0000-4000-8000-000000002122';

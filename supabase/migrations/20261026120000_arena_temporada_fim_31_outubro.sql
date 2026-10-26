-- Temporada de lançamento encerra em 31/10/2026 (antes: 2099-12-31).
UPDATE public.arena_temporadas
SET fim = DATE '2026-10-31'
WHERE slug = '2026-09-lancamento'
  AND ativa = true;

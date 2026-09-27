-- Clã liberado para a escola. Teto de membros sobe para 50.

UPDATE public.areas_app
SET modo_liberacao = 'todos'
WHERE chave = 'clan';

ALTER TABLE public.clans
  DROP CONSTRAINT IF EXISTS clans_max_membros_check;

ALTER TABLE public.clans
  ALTER COLUMN max_membros SET DEFAULT 50;

UPDATE public.clans
SET max_membros = 50
WHERE max_membros < 50;

ALTER TABLE public.clans
  ADD CONSTRAINT clans_max_membros_check
  CHECK (max_membros >= 50 AND max_membros <= 80);

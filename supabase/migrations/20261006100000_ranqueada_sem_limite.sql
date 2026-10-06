-- Ranqueada sem limite diário para todos (aviso de 06/10).
-- A cota vira um teto inalcançável; iniciar_arena_competitiva continua igual.
CREATE OR REPLACE FUNCTION public.arena_competicao_cota_hoje(p_profile_id uuid)
RETURNS int
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 1000000;
$$;

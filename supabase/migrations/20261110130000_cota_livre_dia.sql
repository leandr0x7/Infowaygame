-- Liberação pontual do limite diário da Ranqueada: sem limite só no dia indicado
-- e enquanto o PA da temporada estiver abaixo do teto. Ao bater o teto (ou no dia seguinte) volta a regra normal.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS arena_cota_livre_dia date,
  ADD COLUMN IF NOT EXISTS arena_cota_livre_ate_pa integer;

CREATE OR REPLACE FUNCTION public.arena_competicao_cota_hoje(p_profile_id uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN EXISTS (
      SELECT 1
      FROM profiles p
      WHERE p.id = p_profile_id
        AND p.arena_cota_livre_dia = public.app_hoje()
        AND coalesce((
          SELECT ar.pontos_temporada
          FROM arena_ranking ar
          JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
          WHERE ar.profile_id = p.id
        ), 0) < coalesce(p.arena_cota_livre_ate_pa, 2147483647)
    ) THEN 1000000
    WHEN public.arena_eh_desafiante(p_profile_id) THEN 20
    ELSE 1000000
  END;
$$;

-- Geisy Kely: livre hoje (10/11/2026) até chegar a 4.000 PA
UPDATE public.profiles
SET arena_cota_livre_dia = DATE '2026-11-10', arena_cota_livre_ate_pa = 4000
WHERE id = '8503cb8e-0b72-4012-be68-52c6f682088f';

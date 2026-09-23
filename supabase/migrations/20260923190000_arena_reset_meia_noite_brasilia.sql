-- Limite da Competição: dia civil de Brasília (00:00 → 00:00),
-- não janela rolante de 24h nem meia-noite UTC (21h no Brasil).

CREATE OR REPLACE FUNCTION public.app_inicio_do_dia()
RETURNS TIMESTAMPTZ
LANGUAGE sql
STABLE
AS $$
  SELECT
    date_trunc('day', timezone('America/Sao_Paulo', clock_timestamp()))
    AT TIME ZONE 'America/Sao_Paulo';
$$;

CREATE OR REPLACE FUNCTION public.arena_partidas_hoje_count(p_profile_id UUID)
RETURNS INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT count(*)::int
  FROM public.arena_partidas
  WHERE profile_id = p_profile_id
    AND modo = 'competitivo'
    AND iniciada_em >= public.app_inicio_do_dia()
    AND iniciada_em < public.app_inicio_do_dia() + interval '1 day';
$$;

REVOKE ALL ON FUNCTION public.app_inicio_do_dia() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.app_inicio_do_dia() TO authenticated;
REVOKE ALL ON FUNCTION public.arena_partidas_hoje_count(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.arena_partidas_hoje_count(UUID) TO authenticated;

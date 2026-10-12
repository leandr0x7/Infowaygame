-- Data histórica do marco via soma de arena_partidas da temporada.

ALTER TABLE public.emblemas_marco_usuario
  ADD COLUMN IF NOT EXISTS marco_em TIMESTAMPTZ;

UPDATE public.emblemas_marco_usuario
SET marco_em = concedido_em
WHERE marco_em IS NULL;

CREATE OR REPLACE FUNCTION public.estimar_data_marco_pa(
  p_profile_id UUID,
  p_pa_marco INT
)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp UUID;
  v_quando TIMESTAMPTZ;
BEGIN
  SELECT id INTO v_temp FROM public.arena_temporadas WHERE ativa LIMIT 1;
  IF v_temp IS NULL OR p_pa_marco IS NULL OR p_pa_marco <= 0 THEN
    RETURN NULL;
  END IF;

  WITH partidas AS (
    SELECT ap.finalizada_em,
      sum(ap.pontos_total) OVER (
        ORDER BY ap.finalizada_em NULLS LAST, ap.iniciada_em
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
      ) AS acumulado
    FROM public.arena_partidas ap
    WHERE ap.profile_id = p_profile_id
      AND ap.temporada_id = v_temp
      AND ap.finalizada_em IS NOT NULL
  )
  SELECT min(finalizada_em) INTO v_quando
  FROM partidas
  WHERE acumulado >= p_pa_marco;

  RETURN v_quando;
END;
$$;

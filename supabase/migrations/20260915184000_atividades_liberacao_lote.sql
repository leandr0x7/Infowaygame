-- Uma ida ao banco e uma transação para liberar várias atividades.

CREATE OR REPLACE FUNCTION public.painel_liberar_atividades_lote(
  p_atividade_ids UUID[],
  p_turma_id UUID DEFAULT NULL,
  p_profile_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_atividade_id UUID;
  v_total INTEGER := 0;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF coalesce(array_length(p_atividade_ids, 1), 0) = 0
    OR array_length(p_atividade_ids, 1) > 100
  THEN
    RAISE EXCEPTION 'Selecione de 1 a 100 atividades';
  END IF;

  FOREACH v_atividade_id IN ARRAY p_atividade_ids
  LOOP
    PERFORM public.painel_liberar_atividade(
      v_atividade_id,
      p_turma_id,
      p_profile_id
    );
    v_total := v_total + 1;
  END LOOP;

  RETURN jsonb_build_object('ok', true, 'liberadas', v_total);
END;
$$;

REVOKE ALL ON FUNCTION public.painel_liberar_atividades_lote(
  UUID[],
  UUID,
  UUID
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.painel_liberar_atividades_lote(
  UUID[],
  UUID,
  UUID
) TO authenticated;

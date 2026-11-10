-- Limitações ativas por jogador para o selo vermelho no ranking da Arena.
-- Candidatos: 2.100+ PA na temporada (possível Desafiante) ou dificuldade alta configurada.
CREATE OR REPLACE FUNCTION public.arena_limitacoes_ranking()
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  r record;
  v_t uuid;
  v_cota int;
  v_lim jsonb;
  v_out jsonb := '[]'::jsonb;
BEGIN
  IF auth.uid() IS NULL THEN RETURN '[]'::jsonb; END IF;
  SELECT id INTO v_t FROM arena_temporadas WHERE ativa ORDER BY inicio DESC LIMIT 1;

  FOR r IN
    SELECT p.id FROM profiles p
    LEFT JOIN arena_ranking ar ON ar.profile_id = p.id AND ar.temporada_id = v_t
    WHERE NOT p.ranking_oculto
      AND (coalesce(ar.pontos_temporada, 0) >= 2100 OR p.arena_dificuldade = 'alto')
  LOOP
    v_lim := '[]'::jsonb;
    v_cota := public.arena_competicao_cota_hoje(r.id);
    IF v_cota BETWEEN 1 AND 999 THEN
      v_lim := v_lim || jsonb_build_array(jsonb_build_object(
        'tipo', 'partidas',
        'titulo', 'Só ' || v_cota || ' partidas por dia',
        'descricao', 'Na patente Desafiante, a Ranqueada fica limitada a ' || v_cota || ' partidas por dia.'));
    END IF;
    IF public.arena_dificuldade_alta_ativa(r.id) THEN
      v_lim := v_lim || jsonb_build_array(jsonb_build_object(
        'tipo', 'pontos',
        'titulo', 'Pontuação reduzida',
        'descricao', 'Dificuldade alta: cada acerto na Ranqueada vale metade dos pontos normais.'));
    END IF;
    IF jsonb_array_length(v_lim) > 0 THEN
      v_out := v_out || jsonb_build_array(jsonb_build_object('profile_id', r.id, 'limitacoes', v_lim));
    END IF;
  END LOOP;
  RETURN v_out;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.arena_limitacoes_ranking() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.arena_limitacoes_ranking() TO authenticated;

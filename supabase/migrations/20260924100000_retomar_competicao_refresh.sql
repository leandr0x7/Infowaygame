-- Refresh no meio da Competição: retomar em vez de bloquear.
-- obter_partida era STABLE e chamava UPDATE (stale) — o PostgREST falhava
-- e o card «Retomar» não aparecia.

CREATE OR REPLACE FUNCTION public.obter_partida_competitiva_pendente()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_row RECORD;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT
    p.id,
    p.iniciada_em,
    p.questoes_total,
    (SELECT count(*)::int FROM arena_respostas_partida r WHERE r.partida_id = p.id) AS respondidas
  INTO v_row
  FROM arena_partidas p
  WHERE p.profile_id = v_uid
    AND p.finalizada_em IS NULL
    AND p.modo = 'competitivo'
  ORDER BY p.iniciada_em DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('pendente', false);
  END IF;

  RETURN jsonb_build_object(
    'pendente', true,
    'partida_id', v_row.id,
    'iniciada_em', v_row.iniciada_em,
    'questoes_total', v_row.questoes_total,
    'respondidas', v_row.respondidas
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.retomar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_partida public.arena_partidas%ROWTYPE;
  v_questoes JSONB;
  v_pontos INTEGER;
  v_acertos INTEGER;
  v_restantes INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida
  FROM public.arena_partidas
  WHERE id = p_partida_id
    AND profile_id = v_uid
    AND finalizada_em IS NULL
    AND modo = 'competitivo';
  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;

  SELECT
    coalesce(sum(r.pontos), 0)::INTEGER,
    count(*) FILTER (WHERE r.correta)::INTEGER
  INTO v_pontos, v_acertos
  FROM public.arena_respostas_partida r
  WHERE r.partida_id = p_partida_id;

  SELECT count(*)::int INTO v_restantes
  FROM public.arena_questoes_partida aq
  WHERE aq.partida_id = p_partida_id
    AND NOT EXISTS (
      SELECT 1 FROM public.arena_respostas_partida r
      WHERE r.partida_id = aq.partida_id AND r.ordem = aq.ordem
    );

  IF v_restantes = 0 THEN
    RETURN public.finalizar_arena_competitiva(p_partida_id);
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'ordem', aq.ordem,
    'id', q.id,
    'enunciado', q.enunciado,
    'tipo', q.tipo,
    'explicacao', q.explicacao,
    'ilustracao', q.ilustracao,
    'imagem_url', q.imagem_url,
    'imagem_legenda', q.imagem_legenda,
    'dificuldade', aq.dificuldade,
    'tempo_max_seg', aq.tempo_max_seg,
    'alternativas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id,
        'texto', a.texto,
        'ordem', a.ordem
      ) ORDER BY a.ordem), '[]'::JSONB)
      FROM public.alternativas a
      WHERE a.questao_id = q.id
    )
  ) ORDER BY aq.ordem), '[]'::JSONB)
  INTO v_questoes
  FROM public.arena_questoes_partida aq
  JOIN public.questoes q ON q.id = aq.questao_id
  WHERE aq.partida_id = p_partida_id
    AND NOT EXISTS (
      SELECT 1
      FROM public.arena_respostas_partida r
      WHERE r.partida_id = aq.partida_id
        AND r.ordem = aq.ordem
    );

  RETURN jsonb_build_object(
    'partida_id', v_partida.id,
    'questoes', v_questoes,
    'pontos_rodada', coalesce(v_pontos, 0),
    'acertos', coalesce(v_acertos, 0),
    'retomada', true
  );
END;
$$;

DO $$
DECLARE
  def text;
  old_bit text := $old$
  IF EXISTS (
    SELECT 1 FROM arena_partidas
    WHERE profile_id = v_uid AND finalizada_em IS NULL AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'Você já tem uma partida em andamento';
  END IF;
$old$;
  new_bit text := $new$
  IF EXISTS (
    SELECT 1 FROM arena_partidas
    WHERE profile_id = v_uid AND finalizada_em IS NULL AND modo = 'competitivo'
  ) THEN
    RETURN public.retomar_arena_competitiva((
      SELECT p.id FROM arena_partidas p
      WHERE p.profile_id = v_uid
        AND p.finalizada_em IS NULL
        AND p.modo = 'competitivo'
      ORDER BY p.iniciada_em DESC
      LIMIT 1
    ));
  END IF;
$new$;
BEGIN
  def := pg_get_functiondef('public.iniciar_arena_competitiva()'::regprocedure);
  IF position(old_bit in def) > 0 THEN
    EXECUTE replace(def, old_bit, new_bit);
  ELSIF def LIKE '%retomar_arena_competitiva((%' THEN
    NULL;
  ELSE
    RAISE EXCEPTION 'Não achei o bloco de partida em andamento em iniciar_arena_competitiva';
  END IF;
END
$$;

GRANT EXECUTE ON FUNCTION public.obter_partida_competitiva_pendente() TO authenticated;
GRANT EXECUTE ON FUNCTION public.retomar_arena_competitiva(UUID) TO authenticated;

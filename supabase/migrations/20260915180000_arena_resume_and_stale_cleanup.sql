-- Competição: retomada após reconexão e limpeza expirada sem penalidade.

ALTER TABLE public.arena_partidas
  ADD COLUMN IF NOT EXISTS encerramento_motivo TEXT;
ALTER TABLE public.duelo_salas
  ADD COLUMN IF NOT EXISTS encerramento_motivo TEXT;

CREATE INDEX IF NOT EXISTS arena_partidas_abertas_iniciada_idx
  ON public.arena_partidas (iniciada_em)
  WHERE finalizada_em IS NULL;
CREATE INDEX IF NOT EXISTS duelo_salas_abertas_iniciada_idx
  ON public.duelo_salas (iniciada_em)
  WHERE status IN ('aguardando', 'ativo');

CREATE OR REPLACE FUNCTION public.arena_encerrar_partidas_competitivas_stale(
  p_uid UUID
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_count INTEGER;
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_uid THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  UPDATE public.arena_partidas
  SET
    finalizada_em = clock_timestamp(),
    pontos_total = 0,
    encerramento_motivo = 'expirado_sem_penalidade'
  WHERE profile_id = p_uid
    AND finalizada_em IS NULL
    AND modo = 'competitivo'
    AND iniciada_em < clock_timestamp() - interval '45 minutes';

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION public.retomar_arena_competitiva(
  p_partida_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_partida public.arena_partidas%ROWTYPE;
  v_questoes JSONB;
  v_pontos INTEGER;
  v_acertos INTEGER;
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

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'ordem', aq.ordem,
    'id', q.id,
    'enunciado', q.enunciado,
    'tipo', q.tipo,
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

CREATE OR REPLACE FUNCTION public.fechar_partidas_expiradas()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_arena INTEGER;
  v_duelos INTEGER;
  v_convites INTEGER;
BEGIN
  UPDATE public.arena_partidas
  SET
    finalizada_em = clock_timestamp(),
    pontos_total = 0,
    encerramento_motivo = 'expirado_sem_penalidade'
  WHERE finalizada_em IS NULL
    AND iniciada_em < clock_timestamp() - interval '45 minutes';
  GET DIAGNOSTICS v_arena = ROW_COUNT;

  UPDATE public.duelo_salas
  SET
    status = 'cancelado',
    finalizada_em = clock_timestamp(),
    encerramento_motivo = 'expirado_sem_penalidade'
  WHERE status IN ('aguardando', 'ativo')
    AND iniciada_em < clock_timestamp() - interval '45 minutes';
  GET DIAGNOSTICS v_duelos = ROW_COUNT;

  UPDATE public.duelo_convites
  SET status = 'expirado'
  WHERE status = 'pendente' AND expira_em < clock_timestamp();
  GET DIAGNOSTICS v_convites = ROW_COUNT;

  RETURN jsonb_build_object(
    'arena', v_arena,
    'duelos', v_duelos,
    'convites', v_convites
  );
END;
$$;

REVOKE ALL ON FUNCTION public.arena_encerrar_partidas_competitivas_stale(UUID)
  FROM PUBLIC;
REVOKE ALL ON FUNCTION public.retomar_arena_competitiva(UUID) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.fechar_partidas_expiradas() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.arena_encerrar_partidas_competitivas_stale(UUID)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.retomar_arena_competitiva(UUID)
  TO authenticated;
GRANT EXECUTE ON FUNCTION public.fechar_partidas_expiradas()
  TO service_role;

-- Competição: ordem e tempo calculados no banco; p_tempo_ms vira compatibilidade.

CREATE TABLE IF NOT EXISTS public.arena_partida_estado (
  partida_id UUID PRIMARY KEY
    REFERENCES public.arena_partidas(id) ON DELETE CASCADE,
  proxima_ordem INTEGER NOT NULL DEFAULT 1 CHECK (proxima_ordem BETWEEN 1 AND 9),
  questao_iniciada_em TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.arena_partida_estado ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.arena_partida_estado FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.arena_inicializar_estado()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.arena_partida_estado (
    partida_id,
    proxima_ordem,
    questao_iniciada_em
  )
  VALUES (NEW.id, 1, clock_timestamp() + interval '4 seconds')
  ON CONFLICT (partida_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS arena_partidas_inicializar_estado
  ON public.arena_partidas;
CREATE TRIGGER arena_partidas_inicializar_estado
AFTER INSERT ON public.arena_partidas
FOR EACH ROW EXECUTE FUNCTION public.arena_inicializar_estado();

INSERT INTO public.arena_partida_estado (
  partida_id,
  proxima_ordem,
  questao_iniciada_em
)
SELECT
  p.id,
  least(8, coalesce(r.respondidas, 0) + 1),
  coalesce(r.ultima_resposta, p.iniciada_em) + interval '1600 milliseconds'
FROM public.arena_partidas p
LEFT JOIN LATERAL (
  SELECT
    count(*)::INTEGER AS respondidas,
    max(ar.respondida_em) AS ultima_resposta
  FROM public.arena_respostas_partida ar
  WHERE ar.partida_id = p.id
) r ON true
WHERE p.finalizada_em IS NULL
ON CONFLICT (partida_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.responder_arena_competitiva(
  p_partida_id UUID,
  p_ordem INTEGER,
  p_alternativa_id UUID,
  p_tempo_ms INTEGER,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_partida public.arena_partidas%ROWTYPE;
  v_qp public.arena_questoes_partida%ROWTYPE;
  v_estado public.arena_partida_estado%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INTEGER;
  v_max_ms INTEGER;
  v_tempo_servidor INTEGER;
  v_timeout BOOLEAN;
  v_sem_resposta BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida
  FROM public.arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN
    RAISE EXCEPTION 'Partida já finalizada';
  END IF;
  IF v_partida.modo <> 'competitivo' THEN
    RAISE EXCEPTION 'Partida não é competitiva';
  END IF;

  SELECT * INTO v_qp
  FROM public.arena_questoes_partida
  WHERE partida_id = p_partida_id AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  SELECT * INTO v_estado
  FROM public.arena_partida_estado
  WHERE partida_id = p_partida_id
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Estado da partida não encontrado'; END IF;

  IF p_ordem <> v_estado.proxima_ordem THEN
    IF EXISTS (
      SELECT 1
      FROM public.arena_respostas_partida
      WHERE partida_id = p_partida_id AND ordem = p_ordem
    ) THEN
      RAISE EXCEPTION 'Questão já respondida';
    END IF;
    RAISE EXCEPTION 'Questão fora de sequência';
  END IF;

  v_max_ms := v_qp.tempo_max_seg * 1000;
  v_tempo_servidor := greatest(
    0,
    floor(extract(epoch FROM (
      clock_timestamp() - v_estado.questao_iniciada_em
    )) * 1000)::INTEGER
  );
  v_tempo_servidor := least(v_tempo_servidor, v_max_ms + 2000);

  v_sem_resposta :=
    p_alternativa_id IS NULL
    AND (
      p_resposta_json IS NULL
      OR (p_resposta_json - 'timeout') = '{}'::JSONB
    );
  v_timeout := v_sem_resposta OR v_tempo_servidor >= v_max_ms + 2000;

  IF v_timeout THEN
    v_correta := false;
  ELSE
    v_correta := public.questao_resposta_correta(
      v_qp.questao_id,
      p_alternativa_id,
      p_resposta_json - 'timeout'
    );
  END IF;

  v_pontos := public.arena_calc_pontos(
    v_qp.dificuldade,
    least(v_tempo_servidor, v_max_ms),
    v_correta
  );

  INSERT INTO public.arena_respostas_partida (
    partida_id,
    questao_id,
    ordem,
    alternativa_id,
    correta,
    tempo_ms,
    pontos
  )
  VALUES (
    p_partida_id,
    v_qp.questao_id,
    p_ordem,
    p_alternativa_id,
    v_correta,
    least(v_tempo_servidor, v_max_ms),
    v_pontos
  );

  UPDATE public.arena_partida_estado
  SET
    proxima_ordem = least(9, p_ordem + 1),
    questao_iniciada_em = clock_timestamp() + interval '1600 milliseconds',
    updated_at = clock_timestamp()
  WHERE partida_id = p_partida_id;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', least(v_tempo_servidor, v_max_ms),
    'timeout', v_timeout,
    'explicacao', (
      SELECT explicacao
      FROM public.questoes
      WHERE id = v_qp.questao_id
    ),
    'resposta_correta', public.arena_texto_resposta_correta(v_qp.questao_id)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.responder_arena_competitiva(
  UUID,
  INTEGER,
  UUID,
  INTEGER,
  JSONB
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.responder_arena_competitiva(
  UUID,
  INTEGER,
  UUID,
  INTEGER,
  JSONB
) TO authenticated;

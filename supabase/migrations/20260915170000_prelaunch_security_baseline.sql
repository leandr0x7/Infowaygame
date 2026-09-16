-- Pré-lançamento: RLS canônico da Arena, partida única e rate limit persistente.

ALTER TABLE public.arena_temporadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arena_cohortes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arena_partidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arena_questoes_partida ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arena_respostas_partida ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.arena_ranking ENABLE ROW LEVEL SECURITY;

-- Remove políticas antigas/permissivas para que esta migration seja canônica.
DO $$
DECLARE
  p RECORD;
BEGIN
  FOR p IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'arena_temporadas',
        'arena_cohortes',
        'arena_partidas',
        'arena_questoes_partida',
        'arena_respostas_partida',
        'arena_ranking'
      ])
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON %I.%I',
      p.policyname,
      p.schemaname,
      p.tablename
    );
  END LOOP;
END
$$;

CREATE POLICY arena_temporadas_authenticated_read
  ON public.arena_temporadas
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY arena_ranking_authenticated_read
  ON public.arena_ranking
  FOR SELECT TO authenticated
  USING (true);

-- As demais tabelas Arena só são acessadas por RPCs SECURITY DEFINER.
REVOKE ALL ON public.arena_cohortes FROM anon, authenticated;
REVOKE ALL ON public.arena_partidas FROM anon, authenticated;
REVOKE ALL ON public.arena_questoes_partida FROM anon, authenticated;
REVOKE ALL ON public.arena_respostas_partida FROM anon, authenticated;
REVOKE ALL ON public.arena_temporadas FROM anon;
REVOKE ALL ON public.arena_ranking FROM anon;
GRANT SELECT ON public.arena_temporadas, public.arena_ranking TO authenticated;

-- A checagem anterior em iniciar_arena_competitiva não era atômica.
CREATE UNIQUE INDEX IF NOT EXISTS arena_partidas_profile_aberta_uidx
  ON public.arena_partidas (profile_id)
  WHERE finalizada_em IS NULL;

CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  scope TEXT NOT NULL,
  key_hash TEXT NOT NULL CHECK (length(key_hash) = 64),
  window_start TIMESTAMPTZ NOT NULL,
  hits INTEGER NOT NULL DEFAULT 1 CHECK (hits > 0),
  expires_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (scope, key_hash, window_start)
);

CREATE INDEX IF NOT EXISTS api_rate_limits_expires_at_idx
  ON public.api_rate_limits (expires_at);

ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.api_rate_limits FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.consume_api_rate_limit(
  p_scope TEXT,
  p_key_hash TEXT,
  p_limit INTEGER,
  p_window_seconds INTEGER
)
RETURNS TABLE(allowed BOOLEAN, retry_after_seconds INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_now TIMESTAMPTZ := clock_timestamp();
  v_window_seconds INTEGER := greatest(1, least(p_window_seconds, 86400));
  v_limit INTEGER := greatest(1, least(p_limit, 10000));
  v_window_start TIMESTAMPTZ;
  v_hits INTEGER;
BEGIN
  IF p_scope IS NULL OR p_scope !~ '^[a-z][a-z0-9_-]{1,31}$' THEN
    RAISE EXCEPTION 'Escopo inválido';
  END IF;
  IF p_key_hash IS NULL OR p_key_hash !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'Chave inválida';
  END IF;

  v_window_start := to_timestamp(
    floor(extract(epoch FROM v_now) / v_window_seconds) * v_window_seconds
  );

  INSERT INTO public.api_rate_limits (
    scope,
    key_hash,
    window_start,
    hits,
    expires_at
  )
  VALUES (
    p_scope,
    p_key_hash,
    v_window_start,
    1,
    v_window_start + make_interval(secs => v_window_seconds)
  )
  ON CONFLICT (scope, key_hash, window_start)
  DO UPDATE SET hits = public.api_rate_limits.hits + 1
  RETURNING hits INTO v_hits;

  DELETE FROM public.api_rate_limits
  WHERE ctid IN (
    SELECT ctid
    FROM public.api_rate_limits
    WHERE expires_at < v_now
    ORDER BY expires_at
    LIMIT 250
  );

  RETURN QUERY
  SELECT
    v_hits <= v_limit,
    CASE
      WHEN v_hits <= v_limit THEN 0
      ELSE greatest(
        1,
        ceil(extract(epoch FROM (v_window_start
          + make_interval(secs => v_window_seconds)
          - v_now)))::INTEGER
      )
    END;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_api_rate_limit(TEXT, TEXT, INTEGER, INTEGER)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_api_rate_limit(TEXT, TEXT, INTEGER, INTEGER)
  TO service_role;

-- Consolida search_path das RPCs mutáveis críticas sem alterar assinaturas.
ALTER FUNCTION public.iniciar_arena_competitiva()
  SET search_path = public, pg_temp;
ALTER FUNCTION public.responder_arena_competitiva(UUID, INTEGER, UUID, INTEGER, JSONB)
  SET search_path = public, pg_temp;
ALTER FUNCTION public.finalizar_arena_competitiva(UUID)
  SET search_path = public, pg_temp;
ALTER FUNCTION public.registrar_convite_duelo(UUID, UUID, TEXT, TEXT, TEXT, BOOLEAN, INTEGER)
  SET search_path = public, pg_temp;
ALTER FUNCTION public.cancelar_convite_duelo(UUID)
  SET search_path = public, pg_temp;
ALTER FUNCTION public.recusar_convite_duelo(UUID)
  SET search_path = public, pg_temp;
ALTER FUNCTION public.criar_duelo(UUID, TEXT, TEXT, UUID)
  SET search_path = public, pg_temp;
ALTER FUNCTION public.responder_duelo(UUID, INTEGER, UUID, INTEGER, JSONB)
  SET search_path = public, pg_temp;
ALTER FUNCTION public.finalizar_duelo(UUID)
  SET search_path = public, pg_temp;

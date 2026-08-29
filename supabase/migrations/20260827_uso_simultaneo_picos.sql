-- Medidor de uso simultâneo: amostras (~1/min via heartbeat) + registro de picos
-- (hora / dia / global) em America/Sao_Paulo, para o Super Painel.

CREATE TABLE IF NOT EXISTS public.uso_simultaneo_amostras (
  id bigserial PRIMARY KEY,
  amostrado_em timestamptz NOT NULL DEFAULT now(),
  online_count integer NOT NULL CHECK (online_count >= 0),
  alunos_count integer NOT NULL DEFAULT 0 CHECK (alunos_count >= 0),
  professores_count integer NOT NULL DEFAULT 0 CHECK (professores_count >= 0),
  outros_count integer NOT NULL DEFAULT 0 CHECK (outros_count >= 0)
);

CREATE INDEX IF NOT EXISTS uso_simultaneo_amostras_em_idx
  ON public.uso_simultaneo_amostras (amostrado_em DESC);

COMMENT ON TABLE public.uso_simultaneo_amostras IS
  'Amostras de usuários online (last_seen < 3 min), ~1/min, alimentadas pelo heartbeat.';

CREATE TABLE IF NOT EXISTS public.uso_simultaneo_picos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo text NOT NULL CHECK (tipo IN ('hora', 'dia', 'global')),
  periodo_chave text NOT NULL,
  periodo_inicio timestamptz NOT NULL,
  online_count integer NOT NULL CHECK (online_count >= 0),
  alunos_count integer NOT NULL DEFAULT 0,
  professores_count integer NOT NULL DEFAULT 0,
  outros_count integer NOT NULL DEFAULT 0,
  amostrado_em timestamptz NOT NULL,
  UNIQUE (tipo, periodo_chave)
);

CREATE INDEX IF NOT EXISTS uso_simultaneo_picos_tipo_count_idx
  ON public.uso_simultaneo_picos (tipo, online_count DESC);

COMMENT ON TABLE public.uso_simultaneo_picos IS
  'Picos de uso simultâneo por hora, por dia (SP) e recorde global.';

ALTER TABLE public.uso_simultaneo_amostras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uso_simultaneo_picos ENABLE ROW LEVEL SECURITY;

-- Sem policies de SELECT para authenticated genérico; leitura só via RPC painel_dev.

CREATE OR REPLACE FUNCTION public.registrar_uso_simultaneo_amostra()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_now timestamptz := clock_timestamp();
  v_tz constant text := 'America/Sao_Paulo';
  v_local timestamp;
  v_dia date;
  v_hora integer;
  v_chave_hora text;
  v_chave_dia text;
  v_periodo_hora timestamptz;
  v_periodo_dia timestamptz;
  v_online integer;
  v_alunos integer;
  v_profs integer;
  v_outros integer;
BEGIN
  -- Evita corrida entre heartbeats simultâneos
  IF NOT pg_try_advisory_xact_lock(87263401) THEN
    RETURN;
  END IF;

  -- Throttle ~55s entre amostras
  IF EXISTS (
    SELECT 1
    FROM uso_simultaneo_amostras
    WHERE amostrado_em > v_now - INTERVAL '55 seconds'
  ) THEN
    RETURN;
  END IF;

  SELECT
    count(*)::integer,
    count(*) FILTER (WHERE role = 'student')::integer,
    count(*) FILTER (WHERE role = 'teacher')::integer,
    count(*) FILTER (
      WHERE role IS DISTINCT FROM 'student'
        AND role IS DISTINCT FROM 'teacher'
    )::integer
  INTO v_online, v_alunos, v_profs, v_outros
  FROM profiles
  WHERE last_seen_at IS NOT NULL
    AND last_seen_at > v_now - INTERVAL '3 minutes';

  INSERT INTO uso_simultaneo_amostras (
    amostrado_em, online_count, alunos_count, professores_count, outros_count
  ) VALUES (
    v_now, v_online, v_alunos, v_profs, v_outros
  );

  v_local := v_now AT TIME ZONE v_tz;
  v_dia := v_local::date;
  v_hora := EXTRACT(HOUR FROM v_local)::integer;
  v_chave_dia := to_char(v_dia, 'YYYY-MM-DD');
  v_chave_hora := v_chave_dia || 'T' || lpad(v_hora::text, 2, '0');
  v_periodo_dia := (v_chave_dia || ' 00:00:00')::timestamp AT TIME ZONE v_tz;
  v_periodo_hora := (v_chave_dia || ' ' || lpad(v_hora::text, 2, '0') || ':00:00')::timestamp
    AT TIME ZONE v_tz;

  INSERT INTO uso_simultaneo_picos AS p (
    tipo, periodo_chave, periodo_inicio,
    online_count, alunos_count, professores_count, outros_count, amostrado_em
  ) VALUES (
    'hora', v_chave_hora, v_periodo_hora,
    v_online, v_alunos, v_profs, v_outros, v_now
  )
  ON CONFLICT (tipo, periodo_chave) DO UPDATE
    SET online_count = EXCLUDED.online_count,
        alunos_count = EXCLUDED.alunos_count,
        professores_count = EXCLUDED.professores_count,
        outros_count = EXCLUDED.outros_count,
        amostrado_em = EXCLUDED.amostrado_em,
        periodo_inicio = EXCLUDED.periodo_inicio
  WHERE p.online_count < EXCLUDED.online_count;

  INSERT INTO uso_simultaneo_picos AS p (
    tipo, periodo_chave, periodo_inicio,
    online_count, alunos_count, professores_count, outros_count, amostrado_em
  ) VALUES (
    'dia', v_chave_dia, v_periodo_dia,
    v_online, v_alunos, v_profs, v_outros, v_now
  )
  ON CONFLICT (tipo, periodo_chave) DO UPDATE
    SET online_count = EXCLUDED.online_count,
        alunos_count = EXCLUDED.alunos_count,
        professores_count = EXCLUDED.professores_count,
        outros_count = EXCLUDED.outros_count,
        amostrado_em = EXCLUDED.amostrado_em,
        periodo_inicio = EXCLUDED.periodo_inicio
  WHERE p.online_count < EXCLUDED.online_count;

  INSERT INTO uso_simultaneo_picos AS p (
    tipo, periodo_chave, periodo_inicio,
    online_count, alunos_count, professores_count, outros_count, amostrado_em
  ) VALUES (
    'global', 'global', timestamptz '1970-01-01+00',
    v_online, v_alunos, v_profs, v_outros, v_now
  )
  ON CONFLICT (tipo, periodo_chave) DO UPDATE
    SET online_count = EXCLUDED.online_count,
        alunos_count = EXCLUDED.alunos_count,
        professores_count = EXCLUDED.professores_count,
        outros_count = EXCLUDED.outros_count,
        amostrado_em = EXCLUDED.amostrado_em
  WHERE p.online_count < EXCLUDED.online_count;

  -- Retenção: limpa amostras > 90 dias (esporádico)
  IF random() < 0.02 THEN
    DELETE FROM uso_simultaneo_amostras
    WHERE amostrado_em < v_now - INTERVAL '90 days';

    DELETE FROM uso_simultaneo_picos
    WHERE tipo = 'hora'
      AND periodo_inicio < v_now - INTERVAL '180 days';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.registrar_uso_simultaneo_amostra() FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.touch_last_seen(p_profile_id uuid DEFAULT auth.uid())
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF p_profile_id IS NULL THEN RETURN; END IF;
  UPDATE profiles SET last_seen_at = now() WHERE id = p_profile_id;
  PERFORM public.registrar_uso_simultaneo_amostra();
END;
$$;

GRANT EXECUTE ON FUNCTION public.touch_last_seen(uuid) TO authenticated;

-- Snapshot inicial (se já houver alguém online)
SELECT public.registrar_uso_simultaneo_amostra();

CREATE OR REPLACE FUNCTION public.painel_uso_simultaneo(p_dias integer DEFAULT 14)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_dias integer := greatest(1, least(coalesce(p_dias, 14), 90));
  v_tz constant text := 'America/Sao_Paulo';
  v_agora integer;
  v_pico_hoje public.uso_simultaneo_picos%ROWTYPE;
  v_pico_global public.uso_simultaneo_picos%ROWTYPE;
  v_chave_hoje text;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*)::integer INTO v_agora
  FROM profiles
  WHERE last_seen_at IS NOT NULL
    AND last_seen_at > now() - INTERVAL '3 minutes';

  v_chave_hoje := to_char((now() AT TIME ZONE v_tz)::date, 'YYYY-MM-DD');

  SELECT * INTO v_pico_hoje
  FROM uso_simultaneo_picos
  WHERE tipo = 'dia' AND periodo_chave = v_chave_hoje;

  SELECT * INTO v_pico_global
  FROM uso_simultaneo_picos
  WHERE tipo = 'global' AND periodo_chave = 'global';

  RETURN jsonb_build_object(
    'gerado_em', now(),
    'timezone', v_tz,
    'janela_online_min', 3,
    'amostra_intervalo_seg', 55,
    'online_agora', v_agora,
    'pico_hoje', CASE WHEN v_pico_hoje.id IS NULL THEN NULL ELSE jsonb_build_object(
      'online_count', v_pico_hoje.online_count,
      'alunos_count', v_pico_hoje.alunos_count,
      'professores_count', v_pico_hoje.professores_count,
      'outros_count', v_pico_hoje.outros_count,
      'amostrado_em', v_pico_hoje.amostrado_em,
      'periodo_chave', v_pico_hoje.periodo_chave
    ) END,
    'pico_global', CASE WHEN v_pico_global.id IS NULL THEN NULL ELSE jsonb_build_object(
      'online_count', v_pico_global.online_count,
      'alunos_count', v_pico_global.alunos_count,
      'professores_count', v_pico_global.professores_count,
      'outros_count', v_pico_global.outros_count,
      'amostrado_em', v_pico_global.amostrado_em
    ) END,
    'pico_7d', (
      SELECT jsonb_build_object(
        'online_count', p.online_count,
        'alunos_count', p.alunos_count,
        'professores_count', p.professores_count,
        'outros_count', p.outros_count,
        'amostrado_em', p.amostrado_em,
        'periodo_chave', p.periodo_chave,
        'tipo', p.tipo
      )
      FROM uso_simultaneo_picos p
      WHERE p.tipo IN ('hora', 'dia')
        AND p.amostrado_em >= now() - INTERVAL '7 days'
      ORDER BY p.online_count DESC, p.amostrado_em DESC
      LIMIT 1
    ),
    'amostras_24h', coalesce((
      SELECT jsonb_agg(row_to_json(s) ORDER BY s.amostrado_em)
      FROM (
        SELECT
          a.amostrado_em,
          a.online_count,
          a.alunos_count,
          a.professores_count,
          a.outros_count,
          to_char(a.amostrado_em AT TIME ZONE v_tz, 'DD/MM HH24:MI') AS rotulo
        FROM uso_simultaneo_amostras a
        WHERE a.amostrado_em >= now() - INTERVAL '24 hours'
        ORDER BY a.amostrado_em
      ) s
    ), '[]'::jsonb),
    'picos_por_hora', coalesce((
      SELECT jsonb_agg(row_to_json(h) ORDER BY h.periodo_inicio DESC)
      FROM (
        SELECT
          p.periodo_chave,
          p.periodo_inicio,
          p.online_count,
          p.alunos_count,
          p.professores_count,
          p.outros_count,
          p.amostrado_em,
          to_char(p.periodo_inicio AT TIME ZONE v_tz, 'DD/MM/YYYY') AS dia_label,
          to_char(p.periodo_inicio AT TIME ZONE v_tz, 'HH24:00') AS hora_label,
          to_char(p.amostrado_em AT TIME ZONE v_tz, 'DD/MM/YYYY HH24:MI:SS') AS pico_em_label
        FROM uso_simultaneo_picos p
        WHERE p.tipo = 'hora'
          AND p.periodo_inicio >= now() - make_interval(days => v_dias)
        ORDER BY p.periodo_inicio DESC
        LIMIT 200
      ) h
    ), '[]'::jsonb),
    'picos_por_dia', coalesce((
      SELECT jsonb_agg(row_to_json(d) ORDER BY d.periodo_inicio DESC)
      FROM (
        SELECT
          p.periodo_chave,
          p.periodo_inicio,
          p.online_count,
          p.alunos_count,
          p.professores_count,
          p.outros_count,
          p.amostrado_em,
          to_char(p.periodo_inicio AT TIME ZONE v_tz, 'DD/MM/YYYY') AS dia_label,
          to_char(p.amostrado_em AT TIME ZONE v_tz, 'DD/MM/YYYY HH24:MI:SS') AS pico_em_label
        FROM uso_simultaneo_picos p
        WHERE p.tipo = 'dia'
          AND p.periodo_inicio >= now() - make_interval(days => v_dias)
        ORDER BY p.periodo_inicio DESC
        LIMIT 90
      ) d
    ), '[]'::jsonb),
    'top_picos_hora', coalesce((
      SELECT jsonb_agg(row_to_json(t) ORDER BY t.online_count DESC, t.amostrado_em DESC)
      FROM (
        SELECT
          p.periodo_chave,
          p.online_count,
          p.alunos_count,
          p.professores_count,
          p.outros_count,
          p.amostrado_em,
          to_char(p.periodo_inicio AT TIME ZONE v_tz, 'DD/MM/YYYY') AS dia_label,
          to_char(p.periodo_inicio AT TIME ZONE v_tz, 'HH24:00') AS hora_label,
          to_char(p.amostrado_em AT TIME ZONE v_tz, 'DD/MM/YYYY HH24:MI:SS') AS pico_em_label
        FROM uso_simultaneo_picos p
        WHERE p.tipo = 'hora'
          AND p.periodo_inicio >= now() - make_interval(days => v_dias)
        ORDER BY p.online_count DESC, p.amostrado_em DESC
        LIMIT 20
      ) t
    ), '[]'::jsonb),
    'resumo_dias', coalesce((
      SELECT jsonb_agg(row_to_json(r) ORDER BY r.dia DESC)
      FROM (
        SELECT
          (a.amostrado_em AT TIME ZONE v_tz)::date AS dia,
          to_char((a.amostrado_em AT TIME ZONE v_tz)::date, 'DD/MM/YYYY') AS dia_label,
          max(a.online_count)::integer AS pico,
          round(avg(a.online_count))::integer AS media,
          max(a.alunos_count)::integer AS pico_alunos,
          count(*)::integer AS amostras
        FROM uso_simultaneo_amostras a
        WHERE a.amostrado_em >= now() - make_interval(days => v_dias)
        GROUP BY 1
      ) r
    ), '[]'::jsonb)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.painel_uso_simultaneo(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.painel_uso_simultaneo(integer) TO authenticated;

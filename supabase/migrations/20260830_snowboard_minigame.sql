-- Minigame Snowboard Data Run — partidas, melhores pontuações e ranking isolado da Arena.

ALTER TYPE xp_fonte ADD VALUE IF NOT EXISTS 'snowboard';

CREATE TABLE IF NOT EXISTS public.snowboard_partidas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pontuacao INT NOT NULL CHECK (pontuacao >= 0),
  itens_coletados INT NOT NULL DEFAULT 0 CHECK (itens_coletados >= 0),
  duracao_seg INT NOT NULL CHECK (duracao_seg > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_snowboard_partidas_profile_created
  ON public.snowboard_partidas(profile_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.snowboard_melhores (
  profile_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  melhor_pontuacao INT NOT NULL DEFAULT 0 CHECK (melhor_pontuacao >= 0),
  melhor_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  partidas_total INT NOT NULL DEFAULT 0 CHECK (partidas_total >= 0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_snowboard_melhores_pontuacao
  ON public.snowboard_melhores(melhor_pontuacao DESC, melhor_em ASC);

ALTER TABLE public.snowboard_partidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.snowboard_melhores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "snowboard_partidas_select_own"
  ON public.snowboard_partidas FOR SELECT
  USING (auth.uid() = profile_id);

CREATE POLICY "snowboard_melhores_select_all"
  ON public.snowboard_melhores FOR SELECT
  USING (true);

-- ── RPC: listar_ranking_snowboard ─────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.listar_ranking_snowboard(p_escopo TEXT DEFAULT 'global')
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_prof TEXT;
  v_dia TEXT;
  v_turno TEXT;
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF p_escopo = 'turma' THEN
    SELECT professor, dia_semana, turno
    INTO v_prof, v_dia, v_turno
    FROM perfil_campos_turma(v_uid);

    IF v_prof IS NULL OR v_dia IS NULL OR v_turno IS NULL THEN
      RETURN '[]'::jsonb;
    END IF;
  ELSIF p_escopo IS DISTINCT FROM 'global' THEN
    RAISE EXCEPTION 'Escopo inválido: use global ou turma';
  END IF;

  SELECT coalesce(jsonb_agg(row_to_json(ranked) ORDER BY ranked.posicao), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      row_number() OVER (
        ORDER BY sm.melhor_pontuacao DESC, sm.melhor_em ASC, p.display_name ASC
      )::int AS posicao,
      p.id AS profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      sm.melhor_pontuacao,
      sm.melhor_em,
      (p.id = v_uid) AS eu
    FROM public.snowboard_melhores sm
    JOIN public.profiles p ON p.id = sm.profile_id
    LEFT JOIN public.turmas tp ON tp.id = p.turma_id
    WHERE sm.melhor_pontuacao > 0
      AND (
        p_escopo = 'global'
        OR (
          p_escopo = 'turma'
          AND coalesce(p.professor_nome, tp.professor_nome) IS NOT NULL
          AND coalesce(p.dia_semana, tp.dia_semana) IS NOT NULL
          AND coalesce(p.turno, tp.turno) IS NOT NULL
          AND normalize_turma_field(coalesce(p.professor_nome, tp.professor_nome))
            = normalize_turma_field(v_prof)
          AND normalize_turma_field(coalesce(p.dia_semana, tp.dia_semana))
            = normalize_turma_field(v_dia)
          AND normalize_turma_field(coalesce(p.turno, tp.turno))
            = normalize_turma_field(v_turno)
        )
      )
    ORDER BY sm.melhor_pontuacao DESC, sm.melhor_em ASC, p.display_name ASC
    LIMIT 50
  ) ranked;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.listar_ranking_snowboard(TEXT) TO authenticated;

-- ── RPC: finalizar_snowboard_partida ──────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.finalizar_snowboard_partida(
  p_pontuacao INT,
  p_itens INT,
  p_duracao_seg INT,
  p_profile_id UUID DEFAULT auth.uid()
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_xp INT;
  v_moedas INT := 0;
  v_novo_recorde BOOLEAN := false;
  v_melhor_anterior INT := 0;
  v_pos_global INT;
  v_pos_turma INT;
  v_partidas_hora INT;
  v_semana_inicio TIMESTAMPTZ;
  v_pos_semana INT;
BEGIN
  v_uid := coalesce(p_profile_id, auth.uid());
  IF v_uid IS NULL OR v_uid <> auth.uid() THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF p_pontuacao < 0 OR p_pontuacao > 5000 THEN
    RAISE EXCEPTION 'Pontuação inválida';
  END IF;

  IF p_itens < 0 OR p_itens > 200 THEN
    RAISE EXCEPTION 'Itens inválidos';
  END IF;

  IF p_duracao_seg <= 0 OR p_duracao_seg > 600 THEN
    RAISE EXCEPTION 'Duração inválida';
  END IF;

  -- Anti-abuso: máx. 20 partidas por hora
  SELECT count(*)::int INTO v_partidas_hora
  FROM public.snowboard_partidas
  WHERE profile_id = v_uid
    AND created_at > now() - interval '1 hour';

  IF v_partidas_hora >= 20 THEN
    RAISE EXCEPTION 'Limite de partidas por hora atingido';
  END IF;

  -- Coerência básica: ~1 item a cada 2s em média no teto
  IF p_itens > greatest(5, (p_duracao_seg / 2) + 15) THEN
    RAISE EXCEPTION 'Itens incoerentes com a duração';
  END IF;

  INSERT INTO public.snowboard_partidas (profile_id, pontuacao, itens_coletados, duracao_seg)
  VALUES (v_uid, p_pontuacao, p_itens, p_duracao_seg);

  SELECT coalesce(melhor_pontuacao, 0) INTO v_melhor_anterior
  FROM public.snowboard_melhores
  WHERE profile_id = v_uid;

  IF p_pontuacao > v_melhor_anterior THEN
    v_novo_recorde := true;
    INSERT INTO public.snowboard_melhores (profile_id, melhor_pontuacao, melhor_em, partidas_total, updated_at)
    VALUES (v_uid, p_pontuacao, now(), 1, now())
    ON CONFLICT (profile_id) DO UPDATE SET
      melhor_pontuacao = GREATEST(public.snowboard_melhores.melhor_pontuacao, EXCLUDED.melhor_pontuacao),
      melhor_em = CASE
        WHEN EXCLUDED.melhor_pontuacao > public.snowboard_melhores.melhor_pontuacao THEN now()
        ELSE public.snowboard_melhores.melhor_em
      END,
      partidas_total = public.snowboard_melhores.partidas_total + 1,
      updated_at = now();
  ELSE
    INSERT INTO public.snowboard_melhores (profile_id, melhor_pontuacao, melhor_em, partidas_total, updated_at)
    VALUES (v_uid, v_melhor_anterior, now(), 1, now())
    ON CONFLICT (profile_id) DO UPDATE SET
      partidas_total = public.snowboard_melhores.partidas_total + 1,
      updated_at = now();
  END IF;

  v_xp := least(greatest(floor(p_pontuacao / 10.0), 0), 150);

  IF v_novo_recorde THEN
    v_moedas := v_moedas + 5;
  END IF;

  -- Bônus semanal top 3 global (melhor pontuação da semana ISO)
  v_semana_inicio := date_trunc('week', now() AT TIME ZONE 'America/Sao_Paulo');

  SELECT pos INTO v_pos_semana
  FROM (
    SELECT
      profile_id,
      row_number() OVER (
        ORDER BY max(pontuacao) DESC, min(created_at) ASC
      )::int AS pos
    FROM public.snowboard_partidas
    WHERE created_at >= v_semana_inicio
    GROUP BY profile_id
  ) w
  WHERE profile_id = v_uid;

  IF v_pos_semana = 1 THEN
    v_moedas := v_moedas + 10;
  ELSIF v_pos_semana = 2 THEN
    v_moedas := v_moedas + 5;
  ELSIF v_pos_semana = 3 THEN
    v_moedas := v_moedas + 3;
  END IF;

  IF v_xp > 0 THEN
    INSERT INTO public.xp_eventos (profile_id, fonte, xp)
    VALUES (v_uid, 'snowboard', v_xp);

    UPDATE public.profiles SET xp_total = xp_total + v_xp WHERE id = v_uid;

    PERFORM public.atualizar_streak(v_uid);
    PERFORM public.processar_ranking_apos_xp(v_uid, v_xp);
    PERFORM public.conceder_badges(v_uid);
  END IF;

  IF v_moedas > 0 THEN
    UPDATE public.profiles SET moedas = moedas + v_moedas WHERE id = v_uid;
  END IF;

  SELECT posicao INTO v_pos_global
  FROM (
    SELECT
      sm.profile_id,
      row_number() OVER (
        ORDER BY sm.melhor_pontuacao DESC, sm.melhor_em ASC
      )::int AS posicao
    FROM public.snowboard_melhores sm
    WHERE sm.melhor_pontuacao > 0
  ) g
  WHERE profile_id = v_uid;

  SELECT posicao INTO v_pos_turma
  FROM (
    SELECT
      entry.profile_id,
      row_number() OVER (ORDER BY entry.posicao)::int AS posicao
    FROM jsonb_to_recordset(public.listar_ranking_snowboard('turma')) AS entry(
      posicao int,
      profile_id uuid,
      username text,
      display_name text,
      avatar_url text,
      melhor_pontuacao int,
      melhor_em timestamptz,
      eu boolean
    )
  ) t
  WHERE profile_id = v_uid;

  RETURN jsonb_build_object(
    'xp_ganho', coalesce(v_xp, 0),
    'moedas_ganhas', coalesce(v_moedas, 0),
    'novo_recorde', v_novo_recorde,
    'melhor_pessoal', greatest(p_pontuacao, v_melhor_anterior),
    'posicao_global', v_pos_global,
    'posicao_turma', v_pos_turma
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.finalizar_snowboard_partida(INT, INT, INT, UUID) TO authenticated;

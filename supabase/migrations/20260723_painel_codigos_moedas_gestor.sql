-- Códigos de moedas + acesso gestor aos códigos do painel

ALTER TABLE public.painel_codigos
  DROP CONSTRAINT IF EXISTS painel_codigos_tipo_check;

ALTER TABLE public.painel_codigos
  ADD CONSTRAINT painel_codigos_tipo_check
  CHECK (tipo IN ('bonus_pontos', 'bonus_moedas'));

CREATE OR REPLACE FUNCTION public.painel_pode_gerir_codigos()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.is_painel_dev() OR public.is_gestor_educacao();
$$;

GRANT EXECUTE ON FUNCTION public.painel_pode_gerir_codigos() TO authenticated;

CREATE OR REPLACE FUNCTION public.painel_criar_codigo(
  p_codigo TEXT,
  p_pontos INT,
  p_mensagem_sucesso TEXT DEFAULT 'Parabéns! Você recebeu pontos na Arena.',
  p_mensagem_login TEXT DEFAULT NULL,
  p_max_usos INT DEFAULT NULL,
  p_expira_em TIMESTAMPTZ DEFAULT NULL,
  p_tipo TEXT DEFAULT 'bonus_pontos'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_row painel_codigos;
  v_code TEXT;
  v_tipo TEXT;
BEGIN
  IF NOT public.painel_pode_gerir_codigos() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  v_tipo := coalesce(nullif(trim(p_tipo), ''), 'bonus_pontos');
  IF v_tipo NOT IN ('bonus_pontos', 'bonus_moedas') THEN
    RAISE EXCEPTION 'Tipo de código inválido';
  END IF;

  IF v_tipo = 'bonus_pontos' AND NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Somente Painel Dev pode criar códigos de pontos Arena';
  END IF;

  v_code := upper(trim(p_codigo));
  IF length(v_code) < 4 THEN
    RAISE EXCEPTION 'Código muito curto';
  END IF;
  IF p_pontos IS NULL OR p_pontos < 1 OR p_pontos > 500 THEN
    RAISE EXCEPTION 'Valor inválido (1–500)';
  END IF;

  INSERT INTO painel_codigos (
    codigo, tipo, pontos, mensagem_sucesso, mensagem_login,
    max_usos, max_por_aluno, ativo, expira_em, criado_por
  ) VALUES (
    v_code, v_tipo, p_pontos,
    coalesce(nullif(trim(p_mensagem_sucesso), ''), 'Parabéns! Você resgatou o código.'),
    nullif(trim(p_mensagem_login), ''),
    p_max_usos, 1, true, p_expira_em, auth.uid()
  )
  RETURNING * INTO v_row;

  PERFORM painel_audit('criar_codigo', 'codigo', v_row.id::text, to_jsonb(v_row));

  RETURN to_jsonb(v_row);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_listar_codigos()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.painel_pode_gerir_codigos() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(c)::jsonb ORDER BY c.created_at DESC)
    FROM (
      SELECT
        pc.*,
        (SELECT count(*) FROM painel_codigos_resgates r WHERE r.codigo_id = pc.id) AS usos
      FROM painel_codigos pc
    ) c
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.resgatar_codigo_painel(p_codigo TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_row painel_codigos;
  v_usos INT;
  v_ranking arena_ranking;
  v_msg TEXT;
  v_moedas INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  SELECT * INTO v_row
  FROM painel_codigos
  WHERE codigo = upper(trim(p_codigo))
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Código inválido';
  END IF;
  IF NOT v_row.ativo THEN
    RAISE EXCEPTION 'Código desativado';
  END IF;
  IF v_row.expira_em IS NOT NULL AND v_row.expira_em < now() THEN
    RAISE EXCEPTION 'Código expirado';
  END IF;

  IF EXISTS (
    SELECT 1 FROM painel_codigos_resgates
    WHERE codigo_id = v_row.id AND profile_id = v_uid
  ) THEN
    RAISE EXCEPTION 'Você já resgatou este código';
  END IF;

  SELECT count(*) INTO v_usos FROM painel_codigos_resgates WHERE codigo_id = v_row.id;
  IF v_row.max_usos IS NOT NULL AND v_usos >= v_row.max_usos THEN
    RAISE EXCEPTION 'Limite de usos do código atingido';
  END IF;

  IF v_row.tipo = 'bonus_moedas' THEN
    UPDATE profiles
    SET moedas = coalesce(moedas, 0) + v_row.pontos
    WHERE id = v_uid
    RETURNING moedas INTO v_moedas;

    INSERT INTO painel_codigos_resgates (codigo_id, profile_id, pontos_aplicados)
    VALUES (v_row.id, v_uid, v_row.pontos);

    v_msg := replace(
      coalesce(v_row.mensagem_sucesso, 'Parabéns! Você recebeu {pontos} moedas.'),
      '{pontos}',
      v_row.pontos::text
    );

    RETURN jsonb_build_object(
      'ok', true,
      'tipo', v_row.tipo,
      'pontos', v_row.pontos,
      'moedas', v_moedas,
      'mensagem', v_msg,
      'mensagem_login', v_row.mensagem_login
    );
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  UPDATE arena_ranking
  SET pontos_temporada = pontos_temporada + v_row.pontos
  WHERE profile_id = v_uid AND temporada_id = v_ranking.temporada_id;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  INSERT INTO painel_codigos_resgates (codigo_id, profile_id, pontos_aplicados)
  VALUES (v_row.id, v_uid, v_row.pontos);

  v_msg := replace(v_row.mensagem_sucesso, '{pontos}', v_row.pontos::text);

  RETURN jsonb_build_object(
    'ok', true,
    'tipo', v_row.tipo,
    'pontos', v_row.pontos,
    'mensagem', v_msg,
    'mensagem_login', v_row.mensagem_login
  );
END;
$$;

DROP POLICY IF EXISTS painel_codigos_dev ON public.painel_codigos;
CREATE POLICY painel_codigos_dev ON public.painel_codigos
  FOR ALL TO authenticated
  USING (public.painel_pode_gerir_codigos())
  WITH CHECK (public.painel_pode_gerir_codigos());

DROP POLICY IF EXISTS painel_codigos_resgates_dev ON public.painel_codigos_resgates;
CREATE POLICY painel_codigos_resgates_dev ON public.painel_codigos_resgates
  FOR SELECT TO authenticated
  USING (public.painel_pode_gerir_codigos() OR profile_id = auth.uid());

GRANT EXECUTE ON FUNCTION public.painel_criar_codigo(TEXT, INT, TEXT, TEXT, INT, TIMESTAMPTZ, TEXT) TO authenticated;

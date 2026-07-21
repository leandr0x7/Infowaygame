-- RPCs: coletar moedas, loja, sync ofensiva com ofensiva_perdida_dias

CREATE OR REPLACE FUNCTION public.sincronizar_ofensiva(
  p_profile_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := coalesce(p_profile_id, auth.uid());
  v_hoje DATE := app_hoje();
  v_ontem DATE := app_hoje() - 1;
  v_streak streaks%ROWTYPE;
  v_gap INT := 0;
  v_perdida INT := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;
  IF p_profile_id IS NOT NULL AND p_profile_id IS DISTINCT FROM auth.uid()
     AND NOT public.is_painel_dev()
     AND NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT * INTO v_streak FROM streaks WHERE profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'dias_consecutivos', 0,
      'ultimo_dia_ativo', NULL,
      'ultimo_gap_dias', 0,
      'ofensiva_perdida_dias', 0,
      'dias_ausencia', 0,
      'ofensiva_ativa', false
    );
  END IF;

  IF v_streak.ultimo_dia_ativo IS NOT NULL THEN
    v_gap := (v_hoje - v_streak.ultimo_dia_ativo)::INT;
  END IF;

  IF v_streak.ultimo_dia_ativo IS NOT NULL
     AND v_streak.ultimo_dia_ativo < v_ontem THEN
    v_perdida := GREATEST(coalesce(v_streak.dias_consecutivos, 0), coalesce(v_streak.ofensiva_perdida_dias, 0));
    UPDATE streaks SET
      ofensiva_perdida_dias = GREATEST(v_perdida, 0),
      dias_consecutivos = 0,
      ultimo_gap_dias = greatest(v_gap, 0),
      updated_at = now()
    WHERE profile_id = v_uid
    RETURNING * INTO v_streak;
  ELSIF v_streak.ultimo_dia_ativo = v_ontem
        OR v_streak.ultimo_dia_ativo = v_hoje THEN
    IF coalesce(v_streak.ultimo_gap_dias, 0) <> 0 THEN
      UPDATE streaks SET
        ultimo_gap_dias = 0,
        updated_at = now()
      WHERE profile_id = v_uid
      RETURNING * INTO v_streak;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'dias_consecutivos', coalesce(v_streak.dias_consecutivos, 0),
    'ultimo_dia_ativo', v_streak.ultimo_dia_ativo,
    'ultimo_gap_dias', coalesce(v_streak.ultimo_gap_dias, 0),
    'ofensiva_perdida_dias', coalesce(v_streak.ofensiva_perdida_dias, 0),
    'dias_ausencia', CASE
      WHEN v_streak.ultimo_dia_ativo IS NULL THEN 0
      WHEN v_streak.ultimo_dia_ativo >= v_ontem THEN 0
      ELSE (v_hoje - v_streak.ultimo_dia_ativo)::INT
    END,
    'ofensiva_ativa', coalesce(v_streak.dias_consecutivos, 0) > 0
      AND v_streak.ultimo_dia_ativo IS NOT NULL
      AND v_streak.ultimo_dia_ativo >= v_ontem
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.atualizar_streak(
  p_profile_id UUID,
  p_apenas_entrada BOOLEAN DEFAULT false
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_semana_atual TEXT;
  v_semana_anterior TEXT;
  v_hoje DATE := app_hoje();
  v_ontem DATE := app_hoje() - 1;
  v_streak streaks%ROWTYPE;
  v_contou BOOLEAN := false;
BEGIN
  IF p_apenas_entrada THEN
    RETURN false;
  END IF;

  v_semana_atual := iso_week_label(v_hoje);
  v_semana_anterior := iso_week_label(v_hoje - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (
      profile_id, semanas_consecutivas, ultima_semana_ativa, recorde,
      dias_consecutivos, ultimo_dia_ativo, recorde_dias, ultimo_gap_dias, ofensiva_perdida_dias
    ) VALUES (p_profile_id, 1, v_semana_atual, 1, 1, v_hoje, 1, 0, 0);
    RETURN true;
  END IF;

  IF v_streak.ultimo_dia_ativo IS DISTINCT FROM v_hoje THEN
    v_contou := true;

    IF v_streak.ultimo_dia_ativo = v_ontem THEN
      UPDATE streaks SET
        dias_consecutivos = dias_consecutivos + 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, dias_consecutivos + 1),
        ultimo_gap_dias = 0,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      UPDATE streaks SET
        dias_consecutivos = 1,
        ultimo_dia_ativo = v_hoje,
        recorde_dias = GREATEST(recorde_dias, 1),
        ultimo_gap_dias = 0,
        ofensiva_perdida_dias = 0,
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  END IF;

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id;

  IF v_streak.ultima_semana_ativa IS DISTINCT FROM v_semana_atual THEN
    IF v_streak.ultima_semana_ativa = v_semana_anterior THEN
      UPDATE streaks SET
        semanas_consecutivas = semanas_consecutivas + 1,
        ultima_semana_ativa = v_semana_atual,
        recorde = GREATEST(recorde, semanas_consecutivas + 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    ELSE
      UPDATE streaks SET
        semanas_consecutivas = 1,
        ultima_semana_ativa = v_semana_atual,
        recorde = GREATEST(recorde, 1),
        updated_at = now()
      WHERE profile_id = p_profile_id;
    END IF;
  END IF;

  RETURN v_contou;
END;
$$;

CREATE OR REPLACE FUNCTION public.coletar_moedas_conquista(p_badge_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_bu badges_usuario%ROWTYPE;
  v_reward INT;
  v_saldo INT;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_bu
  FROM badges_usuario
  WHERE profile_id = v_uid AND badge_id = p_badge_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Conquista não desbloqueada';
  END IF;
  IF v_bu.moedas_coletadas THEN
    RAISE EXCEPTION 'Moedas já coletadas nesta conquista';
  END IF;

  SELECT recompensa_moedas INTO v_reward FROM badges WHERE id = p_badge_id;
  v_reward := coalesce(v_reward, 0);

  UPDATE badges_usuario
  SET moedas_coletadas = true
  WHERE profile_id = v_uid AND badge_id = p_badge_id;

  UPDATE profiles
  SET moedas = moedas + v_reward
  WHERE id = v_uid
  RETURNING moedas INTO v_saldo;

  RETURN jsonb_build_object(
    'ok', true,
    'moedas_ganhas', v_reward,
    'moedas', v_saldo,
    'badge_id', p_badge_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.coletar_todas_moedas_conquistas()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_total INT := 0;
  v_count INT := 0;
  v_saldo INT;
  r RECORD;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  FOR r IN
    SELECT bu.badge_id, b.recompensa_moedas
    FROM badges_usuario bu
    JOIN badges b ON b.id = bu.badge_id
    WHERE bu.profile_id = v_uid AND bu.moedas_coletadas = false
    FOR UPDATE OF bu
  LOOP
    UPDATE badges_usuario
    SET moedas_coletadas = true
    WHERE profile_id = v_uid AND badge_id = r.badge_id;

    v_total := v_total + coalesce(r.recompensa_moedas, 0);
    v_count := v_count + 1;
  END LOOP;

  IF v_total > 0 THEN
    UPDATE profiles SET moedas = moedas + v_total WHERE id = v_uid;
  END IF;

  SELECT moedas INTO v_saldo FROM profiles WHERE id = v_uid;

  RETURN jsonb_build_object(
    'ok', true,
    'conquistas', v_count,
    'moedas_ganhas', v_total,
    'moedas', coalesce(v_saldo, 0)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.obter_loja()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_moedas INT := 0;
  v_tag UUID;
  v_moldura UUID;
  v_perdida INT := 0;
  v_itens JSONB;
  v_compras JSONB;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT moedas, tag_equipada_id, moldura_equipada_id
  INTO v_moedas, v_tag, v_moldura
  FROM profiles WHERE id = v_uid;

  SELECT coalesce(ofensiva_perdida_dias, 0) INTO v_perdida
  FROM streaks WHERE profile_id = v_uid;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', i.id,
    'slug', i.slug,
    'nome', i.nome,
    'descricao', i.descricao,
    'tipo', i.tipo,
    'preco_moedas', i.preco_moedas,
    'payload', i.payload,
    'ordem', i.ordem
  ) ORDER BY i.ordem, i.nome), '[]'::jsonb)
  INTO v_itens
  FROM loja_itens i
  WHERE i.ativo = true;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'item_id', c.item_id,
    'comprado_em', c.comprado_em,
    'consumido_em', c.consumido_em,
    'slug', i.slug,
    'tipo', i.tipo
  )), '[]'::jsonb)
  INTO v_compras
  FROM loja_compras c
  JOIN loja_itens i ON i.id = c.item_id
  WHERE c.profile_id = v_uid;

  RETURN jsonb_build_object(
    'moedas', coalesce(v_moedas, 0),
    'tag_equipada_id', v_tag,
    'moldura_equipada_id', v_moldura,
    'ofensiva_perdida_dias', coalesce(v_perdida, 0),
    'itens', v_itens,
    'compras', v_compras
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.comprar_item_loja(p_item_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_item loja_itens%ROWTYPE;
  v_moedas INT;
  v_perdida INT;
  v_efeito TEXT;
  v_ja BOOLEAN;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_item FROM loja_itens WHERE id = p_item_id AND ativo = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado'; END IF;

  SELECT moedas INTO v_moedas FROM profiles WHERE id = v_uid FOR UPDATE;
  IF coalesce(v_moedas, 0) < v_item.preco_moedas THEN
    RAISE EXCEPTION 'Moedas insuficientes';
  END IF;

  IF v_item.tipo IN ('tag', 'moldura') THEN
    SELECT EXISTS (
      SELECT 1 FROM loja_compras WHERE profile_id = v_uid AND item_id = p_item_id
    ) INTO v_ja;
    IF v_ja THEN
      RAISE EXCEPTION 'Você já possui este item';
    END IF;

    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;
    INSERT INTO loja_compras (profile_id, item_id) VALUES (v_uid, p_item_id);

    RETURN jsonb_build_object(
      'ok', true,
      'tipo', v_item.tipo,
      'item_id', p_item_id,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid)
    );
  END IF;

  -- Consumível: restaurar ofensiva (compra repetível; não usa UNIQUE permanente)
  v_efeito := coalesce(v_item.payload->>'efeito', '');
  IF v_efeito = 'restaurar_ofensiva' THEN
    SELECT coalesce(ofensiva_perdida_dias, 0) INTO v_perdida
    FROM streaks WHERE profile_id = v_uid FOR UPDATE;

    IF coalesce(v_perdida, 0) <= 0 THEN
      RAISE EXCEPTION 'Não há ofensiva perdida para recuperar';
    END IF;

    UPDATE profiles SET moedas = moedas - v_item.preco_moedas WHERE id = v_uid;

    UPDATE streaks SET
      dias_consecutivos = v_perdida,
      ultimo_dia_ativo = app_hoje(),
      ultimo_gap_dias = 0,
      ofensiva_perdida_dias = 0,
      recorde_dias = GREATEST(coalesce(recorde_dias, 0), v_perdida),
      updated_at = now()
    WHERE profile_id = v_uid;

    -- Histórico: permite várias compras (remove UNIQUE constraint conflict)
    INSERT INTO loja_compras (profile_id, item_id, consumido_em)
    VALUES (v_uid, p_item_id, now())
    ON CONFLICT (profile_id, item_id) DO UPDATE
      SET consumido_em = now(), comprado_em = now();

    RETURN jsonb_build_object(
      'ok', true,
      'tipo', 'consumivel',
      'efeito', 'restaurar_ofensiva',
      'dias_restaurados', v_perdida,
      'moedas', (SELECT moedas FROM profiles WHERE id = v_uid)
    );
  END IF;

  RAISE EXCEPTION 'Item consumível não suportado';
END;
$$;

CREATE OR REPLACE FUNCTION public.equipar_item_loja(p_item_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_item loja_itens%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  -- p_item_id null → desequipar? exigir UUID; use slug desequipar via tipo
  IF p_item_id IS NULL THEN
    RAISE EXCEPTION 'Item inválido';
  END IF;

  SELECT * INTO v_item FROM loja_itens WHERE id = p_item_id AND ativo = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado'; END IF;
  IF v_item.tipo NOT IN ('tag', 'moldura') THEN
    RAISE EXCEPTION 'Só é possível equipar tags e molduras';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM loja_compras WHERE profile_id = v_uid AND item_id = p_item_id
  ) THEN
    RAISE EXCEPTION 'Você não possui este item';
  END IF;

  IF v_item.tipo = 'tag' THEN
    UPDATE profiles SET tag_equipada_id = p_item_id WHERE id = v_uid;
  ELSE
    UPDATE profiles SET moldura_equipada_id = p_item_id WHERE id = v_uid;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'tipo', v_item.tipo,
    'item_id', p_item_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.desequipar_item_loja(p_tipo TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_tipo TEXT := lower(trim(p_tipo));
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF v_tipo = 'tag' THEN
    UPDATE profiles SET tag_equipada_id = NULL WHERE id = v_uid;
  ELSIF v_tipo = 'moldura' THEN
    UPDATE profiles SET moldura_equipada_id = NULL WHERE id = v_uid;
  ELSE
    RAISE EXCEPTION 'Tipo inválido';
  END IF;
  RETURN jsonb_build_object('ok', true, 'tipo', v_tipo);
END;
$$;

GRANT EXECUTE ON FUNCTION public.coletar_moedas_conquista(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.coletar_todas_moedas_conquistas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_loja() TO authenticated;
GRANT EXECUTE ON FUNCTION public.comprar_item_loja(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.equipar_item_loja(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.desequipar_item_loja(TEXT) TO authenticated;

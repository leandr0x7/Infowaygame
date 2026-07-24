-- Notificações de conquistas desbloqueadas + lembrete de moedas pendentes para coletar.
-- (enum conquista_moedas em 20260723a_notificacoes_conquista_moedas_enum.sql)

-- Remove lembretes de moedas quando não há mais pendentes.
CREATE OR REPLACE FUNCTION public.limpar_notificacoes_conquista_moedas(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM notificacoes
  WHERE profile_id = p_profile_id
    AND tipo = 'conquista_moedas';
END;
$$;

-- Cria lembrete agregado se existirem moedas não coletadas em conquistas.
CREATE OR REPLACE FUNCTION public.notificar_moedas_conquistas_pendentes(p_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pendentes INT := 0;
  v_total_moedas INT := 0;
BEGIN
  SELECT count(*), coalesce(sum(b.recompensa_moedas), 0)
    INTO v_pendentes, v_total_moedas
  FROM badges_usuario bu
  JOIN badges b ON b.id = bu.badge_id
  WHERE bu.profile_id = p_profile_id
    AND bu.moedas_coletadas = false
    AND coalesce(b.recompensa_moedas, 0) > 0;

  IF v_pendentes = 0 THEN
    PERFORM limpar_notificacoes_conquista_moedas(p_profile_id);
    RETURN false;
  END IF;

  -- Evita spam: no máximo 1 lembrete a cada 24 h.
  IF EXISTS (
    SELECT 1 FROM notificacoes n
    WHERE n.profile_id = p_profile_id
      AND n.tipo = 'conquista_moedas'
      AND n.created_at >= now() - INTERVAL '24 hours'
  ) THEN
    RETURN false;
  END IF;

  -- Desbloqueio recente já gera notificação tipo conquista com hint de moedas.
  IF EXISTS (
    SELECT 1 FROM notificacoes n
    WHERE n.profile_id = p_profile_id
      AND n.tipo = 'conquista'
      AND n.created_at >= now() - INTERVAL '2 hours'
  ) THEN
    RETURN false;
  END IF;

  PERFORM criar_notificacao(
    p_profile_id,
    'conquista_moedas',
    'Medalhas para coletar! 🪙',
    CASE
      WHEN v_pendentes = 1 THEN
        'Você tem medalhas em conquistas para coletar — +' || v_total_moedas || ' moedas no perfil.'
      ELSE
        'Você tem ' || v_pendentes || ' conquistas com moedas para coletar (+' || v_total_moedas || ' moedas).'
    END,
    '🪙',
    jsonb_build_object(
      'href', '/perfil',
      'hash', 'conquistas',
      'pendentes', v_pendentes,
      'total_moedas', v_total_moedas
    )
  );

  RETURN true;
END;
$$;

-- Sincronização leve no login / carregamento do app.
CREATE OR REPLACE FUNCTION public.sincronizar_notificacoes_conquistas()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RETURN;
  END IF;

  PERFORM notificar_moedas_conquistas_pendentes(v_uid);
END;
$$;

-- Motor de badges: notificação enriquecida + lembrete de moedas pendentes.
CREATE OR REPLACE FUNCTION public.conceder_badges(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  b RECORD;
  v_tipo TEXT;
  v_valor NUMERIC;
  v_atingiu BOOLEAN;
  v_licoes INT;
  v_streak_semanas INT;
  v_streak_dias INT;
  v_xp INT;
  v_arena_pa INT;
  v_arena_partidas INT;
  v_arena_posicao INT;
  v_duelos_vitorias INT;
  v_duelos_jogados INT;
  v_atividades INT;
  v_amigos INT;
  v_trilhas INT;
  v_temp_id UUID;
BEGIN
  SELECT count(*) FILTER (WHERE status = 'completed') INTO v_licoes
  FROM progresso_licao WHERE profile_id = p_profile_id;

  SELECT coalesce(max(semanas_consecutivas), 0),
         coalesce(max(GREATEST(dias_consecutivos, recorde_dias)), 0)
    INTO v_streak_semanas, v_streak_dias
  FROM streaks WHERE profile_id = p_profile_id;

  SELECT coalesce(xp_total, 0) INTO v_xp FROM profiles WHERE id = p_profile_id;

  SELECT id INTO v_temp_id FROM arena_temporadas WHERE ativa = true LIMIT 1;

  IF v_temp_id IS NOT NULL THEN
    SELECT coalesce(pontos_temporada, 0), coalesce(partidas_jogadas, 0)
      INTO v_arena_pa, v_arena_partidas
    FROM arena_ranking
    WHERE profile_id = p_profile_id AND temporada_id = v_temp_id;

    v_arena_pa := coalesce(v_arena_pa, 0);
    v_arena_partidas := coalesce(v_arena_partidas, 0);

    SELECT coalesce(r.pos, 999999) INTO v_arena_posicao
    FROM (
      SELECT profile_id,
             RANK() OVER (ORDER BY pontos_temporada DESC, melhor_rodada_pontos DESC NULLS LAST) AS pos
      FROM arena_ranking
      WHERE temporada_id = v_temp_id
    ) r
    WHERE r.profile_id = p_profile_id;
  ELSE
    v_arena_pa := 0;
    v_arena_partidas := 0;
    v_arena_posicao := 999999;
  END IF;

  v_arena_posicao := coalesce(v_arena_posicao, 999999);

  SELECT count(*) INTO v_duelos_vitorias
  FROM duelo_salas
  WHERE status = 'finalizado' AND vencedor_id = p_profile_id;

  SELECT count(*) INTO v_duelos_jogados
  FROM duelo_salas
  WHERE status = 'finalizado'
    AND (desafiante_id = p_profile_id OR desafiado_id = p_profile_id);

  SELECT count(*) INTO v_atividades
  FROM atividade_respostas WHERE profile_id = p_profile_id;

  SELECT count(*) INTO v_amigos
  FROM amizades
  WHERE status = 'aceito'
    AND (usuario_envio_id = p_profile_id OR usuario_recebe_id = p_profile_id);

  SELECT count(*) INTO v_trilhas
  FROM (
    SELECT t.id
    FROM trilhas t
    JOIN modulos m ON m.trilha_id = t.id
    JOIN licoes l ON l.modulo_id = m.id
    LEFT JOIN progresso_licao pl
      ON pl.licao_id = l.id AND pl.profile_id = p_profile_id AND pl.status = 'completed'
    GROUP BY t.id
    HAVING count(l.id) > 0 AND count(l.id) = count(pl.licao_id)
  ) done;

  FOR b IN
    SELECT * FROM badges
    WHERE id NOT IN (
      SELECT badge_id FROM badges_usuario WHERE profile_id = p_profile_id
    )
  LOOP
    v_tipo := b.criterio->>'tipo';
    v_valor := coalesce((b.criterio->>'valor')::numeric, 0);
    v_atingiu := false;

    IF v_tipo = 'licoes' AND v_licoes >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'streak' AND v_streak_semanas >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'streak_dias' AND v_streak_dias >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'xp' AND v_xp >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_pa' AND v_arena_pa >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_partidas' AND v_arena_partidas >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_posicao' AND v_arena_posicao <= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'duelos_vitorias' AND v_duelos_vitorias >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'duelos_jogados' AND v_duelos_jogados >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'atividades' AND v_atividades >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'amigos' AND v_amigos >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'trilhas' AND v_trilhas >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_top3' AND v_arena_posicao <= 3 THEN v_atingiu := true;
    END IF;

    IF v_atingiu THEN
      INSERT INTO badges_usuario (profile_id, badge_id)
      VALUES (p_profile_id, b.id)
      ON CONFLICT (profile_id, badge_id) DO NOTHING;

      PERFORM criar_notificacao(
        p_profile_id,
        'conquista',
        'Nova conquista desbloqueada! 🏅',
        CASE
          WHEN coalesce(b.recompensa_moedas, 0) > 0 THEN
            'Você ganhou a badge "' || b.nome || '". Colete ' || b.recompensa_moedas || ' moedas no perfil!'
          ELSE
            'Você ganhou a badge "' || b.nome || '".'
        END,
        '🏅',
        jsonb_build_object(
          'badge_slug', b.slug,
          'badge_id', b.id,
          'href', '/perfil',
          'hash', 'conquistas',
          'recompensa_moedas', coalesce(b.recompensa_moedas, 0)
        )
      );
    END IF;
  END LOOP;

  PERFORM notificar_moedas_conquistas_pendentes(p_profile_id);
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

  PERFORM notificar_moedas_conquistas_pendentes(v_uid);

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

  PERFORM limpar_notificacoes_conquista_moedas(v_uid);

  RETURN jsonb_build_object(
    'ok', true,
    'conquistas', v_count,
    'moedas_ganhas', v_total,
    'moedas', coalesce(v_saldo, 0)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.sincronizar_notificacoes_conquistas() TO authenticated;
GRANT EXECUTE ON FUNCTION public.notificar_moedas_conquistas_pendentes(UUID) TO authenticated;

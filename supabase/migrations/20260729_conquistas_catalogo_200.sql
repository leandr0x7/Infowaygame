-- 200+ conquistas naturais + motor conceder_badges expandido.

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
        p_profile_id, 'conquista',
        'Nova conquista desbloqueada! 🏅',
        'Você ganhou a badge "' || b.nome || '".',
        '🏅', jsonb_build_object('badge_slug', b.slug)
      );
    END IF;
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.conceder_badges(UUID) TO authenticated;

INSERT INTO badges (slug, nome, icone, criterio) VALUES
  ('primeira_licao', 'Primeira Lição', 'star', '{"tipo":"licoes","valor":1}'::jsonb),
  ('licoes_2', '2 Lições', 'star', '{"tipo":"licoes","valor":2}'::jsonb),
  ('licoes_3', '3 Lições', 'star', '{"tipo":"licoes","valor":3}'::jsonb),
  ('licoes_5', '5 Lições', 'star', '{"tipo":"licoes","valor":5}'::jsonb),
  ('licoes_7', '7 Lições', 'star', '{"tipo":"licoes","valor":7}'::jsonb),
  ('licoes_10', '10 Lições', 'star', '{"tipo":"licoes","valor":10}'::jsonb),
  ('licoes_12', '12 Lições', 'star', '{"tipo":"licoes","valor":12}'::jsonb),
  ('licoes_15', '15 Lições', 'star', '{"tipo":"licoes","valor":15}'::jsonb),
  ('licoes_18', '18 Lições', 'star', '{"tipo":"licoes","valor":18}'::jsonb),
  ('licoes_20', '20 Lições', 'star', '{"tipo":"licoes","valor":20}'::jsonb),
  ('licoes_25', '25 Lições', 'star', '{"tipo":"licoes","valor":25}'::jsonb),
  ('licoes_30', '30 Lições', 'star', '{"tipo":"licoes","valor":30}'::jsonb),
  ('licoes_35', '35 Lições', 'star', '{"tipo":"licoes","valor":35}'::jsonb),
  ('licoes_40', '40 Lições', 'star', '{"tipo":"licoes","valor":40}'::jsonb),
  ('licoes_45', '45 Lições', 'star', '{"tipo":"licoes","valor":45}'::jsonb),
  ('licoes_50', '50 Lições', 'star', '{"tipo":"licoes","valor":50}'::jsonb),
  ('licoes_60', '60 Lições', 'star', '{"tipo":"licoes","valor":60}'::jsonb),
  ('licoes_70', '70 Lições', 'star', '{"tipo":"licoes","valor":70}'::jsonb),
  ('licoes_75', '75 Lições', 'star', '{"tipo":"licoes","valor":75}'::jsonb),
  ('licoes_80', '80 Lições', 'star', '{"tipo":"licoes","valor":80}'::jsonb),
  ('licoes_90', '90 Lições', 'star', '{"tipo":"licoes","valor":90}'::jsonb),
  ('licoes_100', '100 Lições', 'star', '{"tipo":"licoes","valor":100}'::jsonb),
  ('licoes_110', '110 Lições', 'star', '{"tipo":"licoes","valor":110}'::jsonb),
  ('licoes_125', '125 Lições', 'star', '{"tipo":"licoes","valor":125}'::jsonb),
  ('licoes_150', '150 Lições', 'star', '{"tipo":"licoes","valor":150}'::jsonb),
  ('licoes_175', '175 Lições', 'star', '{"tipo":"licoes","valor":175}'::jsonb),
  ('licoes_200', '200 Lições', 'star', '{"tipo":"licoes","valor":200}'::jsonb),
  ('licoes_225', '225 Lições', 'star', '{"tipo":"licoes","valor":225}'::jsonb),
  ('licoes_250', '250 Lições', 'star', '{"tipo":"licoes","valor":250}'::jsonb),
  ('licoes_300', '300 Lições', 'star', '{"tipo":"licoes","valor":300}'::jsonb),
  ('xp_50', '50 XP', 'zap', '{"tipo":"xp","valor":50}'::jsonb),
  ('xp_100', '100 XP', 'zap', '{"tipo":"xp","valor":100}'::jsonb),
  ('xp_150', '150 XP', 'zap', '{"tipo":"xp","valor":150}'::jsonb),
  ('xp_200', '200 XP', 'zap', '{"tipo":"xp","valor":200}'::jsonb),
  ('xp_250', '250 XP', 'zap', '{"tipo":"xp","valor":250}'::jsonb),
  ('xp_300', '300 XP', 'zap', '{"tipo":"xp","valor":300}'::jsonb),
  ('xp_400', '400 XP', 'zap', '{"tipo":"xp","valor":400}'::jsonb),
  ('xp_500', '500 XP', 'zap', '{"tipo":"xp","valor":500}'::jsonb),
  ('xp_600', '600 XP', 'zap', '{"tipo":"xp","valor":600}'::jsonb),
  ('xp_750', '750 XP', 'zap', '{"tipo":"xp","valor":750}'::jsonb),
  ('xp_900', '900 XP', 'zap', '{"tipo":"xp","valor":900}'::jsonb),
  ('xp_1000', '1.000 XP', 'zap', '{"tipo":"xp","valor":1000}'::jsonb),
  ('xp_1250', '1.250 XP', 'zap', '{"tipo":"xp","valor":1250}'::jsonb),
  ('xp_1500', '1.500 XP', 'zap', '{"tipo":"xp","valor":1500}'::jsonb),
  ('xp_1750', '1.750 XP', 'zap', '{"tipo":"xp","valor":1750}'::jsonb),
  ('xp_2000', '2.000 XP', 'zap', '{"tipo":"xp","valor":2000}'::jsonb),
  ('xp_2500', '2.500 XP', 'zap', '{"tipo":"xp","valor":2500}'::jsonb),
  ('xp_3000', '3.000 XP', 'zap', '{"tipo":"xp","valor":3000}'::jsonb),
  ('xp_3500', '3.500 XP', 'zap', '{"tipo":"xp","valor":3500}'::jsonb),
  ('xp_4000', '4.000 XP', 'zap', '{"tipo":"xp","valor":4000}'::jsonb),
  ('xp_5000', '5.000 XP', 'zap', '{"tipo":"xp","valor":5000}'::jsonb),
  ('xp_6000', '6.000 XP', 'zap', '{"tipo":"xp","valor":6000}'::jsonb),
  ('xp_7500', '7.500 XP', 'zap', '{"tipo":"xp","valor":7500}'::jsonb),
  ('xp_10000', '10.000 XP', 'zap', '{"tipo":"xp","valor":10000}'::jsonb),
  ('xp_12500', '12.500 XP', 'zap', '{"tipo":"xp","valor":12500}'::jsonb),
  ('xp_15000', '15.000 XP', 'zap', '{"tipo":"xp","valor":15000}'::jsonb),
  ('dias_1', '1 Dia Seguido', 'flame', '{"tipo":"streak_dias","valor":1}'::jsonb),
  ('dias_2', '2 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":2}'::jsonb),
  ('dias_3', '3 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":3}'::jsonb),
  ('dias_4', '4 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":4}'::jsonb),
  ('dias_5', '5 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":5}'::jsonb),
  ('dias_6', '6 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":6}'::jsonb),
  ('dias_7', '7 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":7}'::jsonb),
  ('dias_8', '8 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":8}'::jsonb),
  ('dias_10', '10 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":10}'::jsonb),
  ('dias_12', '12 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":12}'::jsonb),
  ('dias_14', '14 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":14}'::jsonb),
  ('dias_15', '15 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":15}'::jsonb),
  ('dias_18', '18 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":18}'::jsonb),
  ('dias_20', '20 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":20}'::jsonb),
  ('dias_21', '21 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":21}'::jsonb),
  ('dias_25', '25 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":25}'::jsonb),
  ('dias_28', '28 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":28}'::jsonb),
  ('dias_30', '30 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":30}'::jsonb),
  ('dias_35', '35 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":35}'::jsonb),
  ('dias_40', '40 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":40}'::jsonb),
  ('dias_45', '45 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":45}'::jsonb),
  ('dias_50', '50 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":50}'::jsonb),
  ('dias_55', '55 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":55}'::jsonb),
  ('dias_60', '60 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":60}'::jsonb),
  ('dias_70', '70 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":70}'::jsonb),
  ('dias_75', '75 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":75}'::jsonb),
  ('dias_80', '80 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":80}'::jsonb),
  ('dias_90', '90 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":90}'::jsonb),
  ('dias_100', '100 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":100}'::jsonb),
  ('dias_120', '120 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":120}'::jsonb),
  ('dias_150', '150 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":150}'::jsonb),
  ('dias_180', '180 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":180}'::jsonb),
  ('dias_200', '200 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":200}'::jsonb),
  ('dias_250', '250 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":250}'::jsonb),
  ('dias_300', '300 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":300}'::jsonb),
  ('dias_365', '365 Dias Seguidos', 'flame', '{"tipo":"streak_dias","valor":365}'::jsonb),
  ('semanas_1', '1 Semana Seguidas', 'flame', '{"tipo":"streak","valor":1}'::jsonb),
  ('semanas_2', '2 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":2}'::jsonb),
  ('semanas_3', '3 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":3}'::jsonb),
  ('streak_4', '4 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":4}'::jsonb),
  ('semanas_5', '5 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":5}'::jsonb),
  ('semanas_6', '6 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":6}'::jsonb),
  ('semanas_8', '8 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":8}'::jsonb),
  ('semanas_10', '10 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":10}'::jsonb),
  ('semanas_12', '12 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":12}'::jsonb),
  ('semanas_16', '16 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":16}'::jsonb),
  ('semanas_20', '20 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":20}'::jsonb),
  ('semanas_24', '24 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":24}'::jsonb),
  ('semanas_30', '30 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":30}'::jsonb),
  ('semanas_36', '36 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":36}'::jsonb),
  ('semanas_40', '40 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":40}'::jsonb),
  ('semanas_48', '48 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":48}'::jsonb),
  ('semanas_52', '52 Semanas Seguidas', 'flame', '{"tipo":"streak","valor":52}'::jsonb),
  ('arena_pa_25', '25 PA', 'trophy', '{"tipo":"arena_pa","valor":25}'::jsonb),
  ('arena_pa_50', '50 PA', 'trophy', '{"tipo":"arena_pa","valor":50}'::jsonb),
  ('arena_pa_75', '75 PA', 'trophy', '{"tipo":"arena_pa","valor":75}'::jsonb),
  ('arena_pa_100', '100 PA', 'trophy', '{"tipo":"arena_pa","valor":100}'::jsonb),
  ('arena_pa_125', '125 PA', 'trophy', '{"tipo":"arena_pa","valor":125}'::jsonb),
  ('arena_pa_150', '150 PA', 'trophy', '{"tipo":"arena_pa","valor":150}'::jsonb),
  ('arena_pa_175', '175 PA', 'trophy', '{"tipo":"arena_pa","valor":175}'::jsonb),
  ('arena_pa_200', '200 PA', 'trophy', '{"tipo":"arena_pa","valor":200}'::jsonb),
  ('arena_pa_225', '225 PA', 'trophy', '{"tipo":"arena_pa","valor":225}'::jsonb),
  ('arena_pa_250', '250 PA', 'trophy', '{"tipo":"arena_pa","valor":250}'::jsonb),
  ('arena_pa_275', '275 PA', 'trophy', '{"tipo":"arena_pa","valor":275}'::jsonb),
  ('arena_pa_300', '300 PA', 'trophy', '{"tipo":"arena_pa","valor":300}'::jsonb),
  ('arena_pa_325', '325 PA', 'trophy', '{"tipo":"arena_pa","valor":325}'::jsonb),
  ('arena_pa_350', '350 PA', 'trophy', '{"tipo":"arena_pa","valor":350}'::jsonb),
  ('arena_pa_375', '375 PA', 'trophy', '{"tipo":"arena_pa","valor":375}'::jsonb),
  ('arena_pa_400', '400 PA', 'trophy', '{"tipo":"arena_pa","valor":400}'::jsonb),
  ('arena_pa_425', '425 PA', 'trophy', '{"tipo":"arena_pa","valor":425}'::jsonb),
  ('arena_pa_450', '450 PA', 'trophy', '{"tipo":"arena_pa","valor":450}'::jsonb),
  ('arena_pa_475', '475 PA', 'trophy', '{"tipo":"arena_pa","valor":475}'::jsonb),
  ('arena_pa_500', '500 PA', 'trophy', '{"tipo":"arena_pa","valor":500}'::jsonb),
  ('arena_pa_525', '525 PA', 'trophy', '{"tipo":"arena_pa","valor":525}'::jsonb),
  ('arena_pa_550', '550 PA', 'trophy', '{"tipo":"arena_pa","valor":550}'::jsonb),
  ('arena_pa_575', '575 PA', 'trophy', '{"tipo":"arena_pa","valor":575}'::jsonb),
  ('arena_pa_600', '600 PA', 'trophy', '{"tipo":"arena_pa","valor":600}'::jsonb),
  ('arena_pa_625', '625 PA', 'trophy', '{"tipo":"arena_pa","valor":625}'::jsonb),
  ('arena_pa_650', '650 PA', 'trophy', '{"tipo":"arena_pa","valor":650}'::jsonb),
  ('arena_pa_675', '675 PA', 'trophy', '{"tipo":"arena_pa","valor":675}'::jsonb),
  ('arena_pa_700', '700 PA', 'trophy', '{"tipo":"arena_pa","valor":700}'::jsonb),
  ('arena_pa_725', '725 PA', 'trophy', '{"tipo":"arena_pa","valor":725}'::jsonb),
  ('arena_pa_750', '750 PA', 'trophy', '{"tipo":"arena_pa","valor":750}'::jsonb),
  ('arena_pa_775', '775 PA', 'trophy', '{"tipo":"arena_pa","valor":775}'::jsonb),
  ('arena_pa_800', '800 PA', 'trophy', '{"tipo":"arena_pa","valor":800}'::jsonb),
  ('arena_pa_825', '825 PA', 'trophy', '{"tipo":"arena_pa","valor":825}'::jsonb),
  ('arena_pa_850', '850 PA', 'trophy', '{"tipo":"arena_pa","valor":850}'::jsonb),
  ('arena_pa_875', '875 PA', 'trophy', '{"tipo":"arena_pa","valor":875}'::jsonb),
  ('arena_pa_900', '900 PA', 'trophy', '{"tipo":"arena_pa","valor":900}'::jsonb),
  ('arena_pa_925', '925 PA', 'trophy', '{"tipo":"arena_pa","valor":925}'::jsonb),
  ('arena_pa_950', '950 PA', 'trophy', '{"tipo":"arena_pa","valor":950}'::jsonb),
  ('arena_pa_975', '975 PA', 'trophy', '{"tipo":"arena_pa","valor":975}'::jsonb),
  ('arena_pa_1000', '1.000 PA', 'trophy', '{"tipo":"arena_pa","valor":1000}'::jsonb),
  ('arena_pa_1025', '1.025 PA', 'trophy', '{"tipo":"arena_pa","valor":1025}'::jsonb),
  ('arena_pa_1050', '1.050 PA', 'trophy', '{"tipo":"arena_pa","valor":1050}'::jsonb),
  ('arena_pa_1075', '1.075 PA', 'trophy', '{"tipo":"arena_pa","valor":1075}'::jsonb),
  ('arena_pa_1100', '1.100 PA', 'trophy', '{"tipo":"arena_pa","valor":1100}'::jsonb),
  ('arena_pa_1125', '1.125 PA', 'trophy', '{"tipo":"arena_pa","valor":1125}'::jsonb),
  ('arena_pa_1150', '1.150 PA', 'trophy', '{"tipo":"arena_pa","valor":1150}'::jsonb),
  ('arena_pa_1175', '1.175 PA', 'trophy', '{"tipo":"arena_pa","valor":1175}'::jsonb),
  ('arena_pa_1200', '1.200 PA', 'trophy', '{"tipo":"arena_pa","valor":1200}'::jsonb),
  ('arena_pa_1225', '1.225 PA', 'trophy', '{"tipo":"arena_pa","valor":1225}'::jsonb),
  ('arena_pa_1250', '1.250 PA', 'trophy', '{"tipo":"arena_pa","valor":1250}'::jsonb),
  ('arena_pa_1275', '1.275 PA', 'trophy', '{"tipo":"arena_pa","valor":1275}'::jsonb),
  ('arena_pa_1300', '1.300 PA', 'trophy', '{"tipo":"arena_pa","valor":1300}'::jsonb),
  ('arena_pa_1325', '1.325 PA', 'trophy', '{"tipo":"arena_pa","valor":1325}'::jsonb),
  ('arena_pa_1350', '1.350 PA', 'trophy', '{"tipo":"arena_pa","valor":1350}'::jsonb),
  ('arena_pa_1375', '1.375 PA', 'trophy', '{"tipo":"arena_pa","valor":1375}'::jsonb),
  ('arena_pa_1400', '1.400 PA', 'trophy', '{"tipo":"arena_pa","valor":1400}'::jsonb),
  ('arena_pa_1425', '1.425 PA', 'trophy', '{"tipo":"arena_pa","valor":1425}'::jsonb),
  ('arena_pa_1450', '1.450 PA', 'trophy', '{"tipo":"arena_pa","valor":1450}'::jsonb),
  ('arena_pa_1475', '1.475 PA', 'trophy', '{"tipo":"arena_pa","valor":1475}'::jsonb),
  ('arena_pa_1500', '1.500 PA', 'trophy', '{"tipo":"arena_pa","valor":1500}'::jsonb),
  ('arena_pa_1525', '1.525 PA', 'trophy', '{"tipo":"arena_pa","valor":1525}'::jsonb),
  ('arena_pa_1550', '1.550 PA', 'trophy', '{"tipo":"arena_pa","valor":1550}'::jsonb),
  ('arena_pa_1575', '1.575 PA', 'trophy', '{"tipo":"arena_pa","valor":1575}'::jsonb),
  ('arena_pa_1600', '1.600 PA', 'trophy', '{"tipo":"arena_pa","valor":1600}'::jsonb),
  ('arena_pa_1625', '1.625 PA', 'trophy', '{"tipo":"arena_pa","valor":1625}'::jsonb),
  ('arena_pa_1650', '1.650 PA', 'trophy', '{"tipo":"arena_pa","valor":1650}'::jsonb),
  ('arena_pa_1675', '1.675 PA', 'trophy', '{"tipo":"arena_pa","valor":1675}'::jsonb),
  ('arena_pa_1700', '1.700 PA', 'trophy', '{"tipo":"arena_pa","valor":1700}'::jsonb),
  ('arena_pa_1725', '1.725 PA', 'trophy', '{"tipo":"arena_pa","valor":1725}'::jsonb),
  ('arena_pa_1750', '1.750 PA', 'trophy', '{"tipo":"arena_pa","valor":1750}'::jsonb),
  ('arena_pa_1775', '1.775 PA', 'trophy', '{"tipo":"arena_pa","valor":1775}'::jsonb),
  ('arena_pa_1800', '1.800 PA', 'trophy', '{"tipo":"arena_pa","valor":1800}'::jsonb),
  ('arena_pa_1825', '1.825 PA', 'trophy', '{"tipo":"arena_pa","valor":1825}'::jsonb),
  ('arena_pa_1850', '1.850 PA', 'trophy', '{"tipo":"arena_pa","valor":1850}'::jsonb),
  ('arena_pa_1875', '1.875 PA', 'trophy', '{"tipo":"arena_pa","valor":1875}'::jsonb),
  ('arena_pa_1900', '1.900 PA', 'trophy', '{"tipo":"arena_pa","valor":1900}'::jsonb),
  ('arena_pa_1925', '1.925 PA', 'trophy', '{"tipo":"arena_pa","valor":1925}'::jsonb),
  ('arena_pa_1950', '1.950 PA', 'trophy', '{"tipo":"arena_pa","valor":1950}'::jsonb),
  ('arena_pa_1975', '1.975 PA', 'trophy', '{"tipo":"arena_pa","valor":1975}'::jsonb),
  ('arena_pa_2000', '2.000 PA', 'trophy', '{"tipo":"arena_pa","valor":2000}'::jsonb),
  ('arena_pa_2100', '2.100 PA', 'trophy', '{"tipo":"arena_pa","valor":2100}'::jsonb),
  ('arena_pa_2500', '2.500 PA', 'trophy', '{"tipo":"arena_pa","valor":2500}'::jsonb),
  ('arena_pa_3000', '3.000 PA', 'trophy', '{"tipo":"arena_pa","valor":3000}'::jsonb),
  ('arena_partidas_1', 'Primeira Partida Arena', 'swords', '{"tipo":"arena_partidas","valor":1}'::jsonb),
  ('arena_partidas_2', '2 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":2}'::jsonb),
  ('arena_partidas_3', '3 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":3}'::jsonb),
  ('arena_partidas_5', '5 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":5}'::jsonb),
  ('arena_partidas_7', '7 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":7}'::jsonb),
  ('arena_partidas_10', '10 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":10}'::jsonb),
  ('arena_partidas_15', '15 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":15}'::jsonb),
  ('arena_partidas_20', '20 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":20}'::jsonb),
  ('arena_partidas_25', '25 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":25}'::jsonb),
  ('arena_partidas_30', '30 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":30}'::jsonb),
  ('arena_partidas_40', '40 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":40}'::jsonb),
  ('arena_partidas_50', '50 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":50}'::jsonb),
  ('arena_partidas_60', '60 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":60}'::jsonb),
  ('arena_partidas_75', '75 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":75}'::jsonb),
  ('arena_partidas_100', '100 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":100}'::jsonb),
  ('arena_partidas_125', '125 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":125}'::jsonb),
  ('arena_partidas_150', '150 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":150}'::jsonb),
  ('arena_partidas_200', '200 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":200}'::jsonb),
  ('arena_partidas_250', '250 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":250}'::jsonb),
  ('arena_partidas_300', '300 Partidas na Arena', 'swords', '{"tipo":"arena_partidas","valor":300}'::jsonb),
  ('rank_top_100', 'Top 100 Global', 'crown', '{"tipo":"arena_posicao","valor":100}'::jsonb),
  ('rank_top_75', 'Top 75 Global', 'crown', '{"tipo":"arena_posicao","valor":75}'::jsonb),
  ('rank_top_50', 'Top 50 Global', 'crown', '{"tipo":"arena_posicao","valor":50}'::jsonb),
  ('rank_top_40', 'Top 40 Global', 'crown', '{"tipo":"arena_posicao","valor":40}'::jsonb),
  ('rank_top_30', 'Top 30 Global', 'crown', '{"tipo":"arena_posicao","valor":30}'::jsonb),
  ('rank_top_25', 'Top 25 Global', 'crown', '{"tipo":"arena_posicao","valor":25}'::jsonb),
  ('rank_top_20', 'Top 20 Global', 'crown', '{"tipo":"arena_posicao","valor":20}'::jsonb),
  ('rank_top_15', 'Top 15 Global', 'crown', '{"tipo":"arena_posicao","valor":15}'::jsonb),
  ('rank_top_10', 'Top 10 Global', 'crown', '{"tipo":"arena_posicao","valor":10}'::jsonb),
  ('rank_top_8', 'Top 8 Global', 'crown', '{"tipo":"arena_posicao","valor":8}'::jsonb),
  ('rank_top_5', 'Top 5 Global', 'crown', '{"tipo":"arena_posicao","valor":5}'::jsonb),
  ('rank_top_3', 'Top 3 Global', 'crown', '{"tipo":"arena_posicao","valor":3}'::jsonb),
  ('rank_top_2', 'Top 2 Global', 'crown', '{"tipo":"arena_posicao","valor":2}'::jsonb),
  ('rank_top_1', '1º do Ranking', 'crown', '{"tipo":"arena_posicao","valor":1}'::jsonb),
  ('duelo_win_1', 'Primeira Vitória no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":1}'::jsonb),
  ('duelo_win_2', '2 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":2}'::jsonb),
  ('duelo_win_3', '3 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":3}'::jsonb),
  ('duelo_win_5', '5 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":5}'::jsonb),
  ('duelo_win_7', '7 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":7}'::jsonb),
  ('duelo_win_10', '10 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":10}'::jsonb),
  ('duelo_win_15', '15 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":15}'::jsonb),
  ('duelo_win_20', '20 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":20}'::jsonb),
  ('duelo_win_25', '25 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":25}'::jsonb),
  ('duelo_win_30', '30 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":30}'::jsonb),
  ('duelo_win_40', '40 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":40}'::jsonb),
  ('duelo_win_50', '50 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":50}'::jsonb),
  ('duelo_win_60', '60 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":60}'::jsonb),
  ('duelo_win_75', '75 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":75}'::jsonb),
  ('duelo_win_100', '100 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":100}'::jsonb),
  ('duelo_win_125', '125 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":125}'::jsonb),
  ('duelo_win_150', '150 Vitórias no Duelo', 'swords', '{"tipo":"duelos_vitorias","valor":150}'::jsonb),
  ('duelo_play_1', 'Primeiro Duelo', 'swords', '{"tipo":"duelos_jogados","valor":1}'::jsonb),
  ('duelo_play_3', '3 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":3}'::jsonb),
  ('duelo_play_5', '5 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":5}'::jsonb),
  ('duelo_play_10', '10 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":10}'::jsonb),
  ('duelo_play_15', '15 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":15}'::jsonb),
  ('duelo_play_20', '20 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":20}'::jsonb),
  ('duelo_play_30', '30 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":30}'::jsonb),
  ('duelo_play_40', '40 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":40}'::jsonb),
  ('duelo_play_50', '50 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":50}'::jsonb),
  ('duelo_play_75', '75 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":75}'::jsonb),
  ('duelo_play_100', '100 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":100}'::jsonb),
  ('duelo_play_150', '150 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":150}'::jsonb),
  ('duelo_play_200', '200 Duelos Jogados', 'swords', '{"tipo":"duelos_jogados","valor":200}'::jsonb),
  ('atividades_1', 'Primeira Atividade', 'book', '{"tipo":"atividades","valor":1}'::jsonb),
  ('atividades_2', '2 Atividades', 'book', '{"tipo":"atividades","valor":2}'::jsonb),
  ('atividades_3', '3 Atividades', 'book', '{"tipo":"atividades","valor":3}'::jsonb),
  ('atividades_5', '5 Atividades', 'book', '{"tipo":"atividades","valor":5}'::jsonb),
  ('atividades_7', '7 Atividades', 'book', '{"tipo":"atividades","valor":7}'::jsonb),
  ('atividades_10', '10 Atividades', 'book', '{"tipo":"atividades","valor":10}'::jsonb),
  ('atividades_12', '12 Atividades', 'book', '{"tipo":"atividades","valor":12}'::jsonb),
  ('atividades_15', '15 Atividades', 'book', '{"tipo":"atividades","valor":15}'::jsonb),
  ('atividades_18', '18 Atividades', 'book', '{"tipo":"atividades","valor":18}'::jsonb),
  ('atividades_20', '20 Atividades', 'book', '{"tipo":"atividades","valor":20}'::jsonb),
  ('atividades_25', '25 Atividades', 'book', '{"tipo":"atividades","valor":25}'::jsonb),
  ('atividades_30', '30 Atividades', 'book', '{"tipo":"atividades","valor":30}'::jsonb),
  ('atividades_35', '35 Atividades', 'book', '{"tipo":"atividades","valor":35}'::jsonb),
  ('atividades_40', '40 Atividades', 'book', '{"tipo":"atividades","valor":40}'::jsonb),
  ('atividades_45', '45 Atividades', 'book', '{"tipo":"atividades","valor":45}'::jsonb),
  ('atividades_50', '50 Atividades', 'book', '{"tipo":"atividades","valor":50}'::jsonb),
  ('atividades_60', '60 Atividades', 'book', '{"tipo":"atividades","valor":60}'::jsonb),
  ('amigos_1', 'Primeiro Amigo', 'users', '{"tipo":"amigos","valor":1}'::jsonb),
  ('amigos_2', '2 Amigos', 'users', '{"tipo":"amigos","valor":2}'::jsonb),
  ('amigos_3', '3 Amigos', 'users', '{"tipo":"amigos","valor":3}'::jsonb),
  ('amigos_5', '5 Amigos', 'users', '{"tipo":"amigos","valor":5}'::jsonb),
  ('amigos_7', '7 Amigos', 'users', '{"tipo":"amigos","valor":7}'::jsonb),
  ('amigos_10', '10 Amigos', 'users', '{"tipo":"amigos","valor":10}'::jsonb),
  ('amigos_15', '15 Amigos', 'users', '{"tipo":"amigos","valor":15}'::jsonb),
  ('amigos_20', '20 Amigos', 'users', '{"tipo":"amigos","valor":20}'::jsonb),
  ('amigos_25', '25 Amigos', 'users', '{"tipo":"amigos","valor":25}'::jsonb),
  ('amigos_30', '30 Amigos', 'users', '{"tipo":"amigos","valor":30}'::jsonb),
  ('trilhas_1', '1 Trilha Completa', 'award', '{"tipo":"trilhas","valor":1}'::jsonb),
  ('trilhas_2', '2 Trilhas Completas', 'award', '{"tipo":"trilhas","valor":2}'::jsonb),
  ('trilhas_3', '3 Trilhas Completas', 'award', '{"tipo":"trilhas","valor":3}'::jsonb),
  ('trilhas_4', '4 Trilhas Completas', 'award', '{"tipo":"trilhas","valor":4}'::jsonb),
  ('trilhas_5', '5 Trilhas Completas', 'award', '{"tipo":"trilhas","valor":5}'::jsonb),
  ('trilhas_6', '6 Trilhas Completas', 'award', '{"tipo":"trilhas","valor":6}'::jsonb),
  ('trilhas_7', '7 Trilhas Completas', 'award', '{"tipo":"trilhas","valor":7}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  icone = EXCLUDED.icone,
  criterio = EXCLUDED.criterio;

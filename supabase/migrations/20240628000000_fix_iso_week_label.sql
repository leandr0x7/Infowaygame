-- Fix: CURRENT_DATE - INTERVAL '7 days' retorna timestamp, não date.
-- iso_week_label só aceitava DATE → erro em atualizar_streak (finalizar_quiz).

CREATE OR REPLACE FUNCTION iso_week_label(d DATE DEFAULT CURRENT_DATE)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT to_char(d, 'IYYY') || '-W' || lpad(to_char(d, 'IW'), 2, '0');
$$;

CREATE OR REPLACE FUNCTION iso_week_label(ts TIMESTAMP WITHOUT TIME ZONE)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT iso_week_label(ts::date);
$$;

CREATE OR REPLACE FUNCTION atualizar_streak(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_atual TEXT;
  v_anterior TEXT;
  v_streak streaks%ROWTYPE;
BEGIN
  v_atual := iso_week_label();
  v_anterior := iso_week_label(CURRENT_DATE - 7);

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (profile_id, semanas_consecutivas, ultima_semana_ativa, recorde)
    VALUES (p_profile_id, 1, v_atual, 1);
    RETURN;
  END IF;

  IF v_streak.ultima_semana_ativa = v_atual THEN
    RETURN;
  END IF;

  IF v_streak.ultima_semana_ativa = v_anterior THEN
    UPDATE streaks SET
      semanas_consecutivas = semanas_consecutivas + 1,
      ultima_semana_ativa = v_atual,
      recorde = GREATEST(recorde, semanas_consecutivas + 1),
      updated_at = now()
    WHERE profile_id = p_profile_id;
  ELSE
    UPDATE streaks SET
      semanas_consecutivas = 1,
      ultima_semana_ativa = v_atual,
      recorde = GREATEST(recorde, 1),
      updated_at = now()
    WHERE profile_id = p_profile_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION gerar_notificacoes_inatividade()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INT := 0;
  v_semana_atual TEXT := iso_week_label();
  v_semana_anterior TEXT := iso_week_label(CURRENT_DATE - 7);
  r RECORD;
  v_ultima TIMESTAMPTZ;
  v_tem_xp_semana BOOLEAN;
BEGIN
  FOR r IN
    SELECT p.id, p.display_name, s.semanas_consecutivas, s.ultima_semana_ativa
    FROM profiles p
    LEFT JOIN streaks s ON s.profile_id = p.id
    WHERE p.role = 'student' AND p.turma_id IS NOT NULL
  LOOP
    SELECT max(created_at) INTO v_ultima
    FROM xp_eventos WHERE profile_id = r.id;

    SELECT EXISTS (
      SELECT 1 FROM xp_eventos
      WHERE profile_id = r.id
        AND created_at >= iso_week_start()
        AND created_at < iso_week_start() + INTERVAL '7 days'
    ) INTO v_tem_xp_semana;

    IF r.semanas_consecutivas > 0
       AND r.ultima_semana_ativa = v_semana_anterior
       AND NOT v_tem_xp_semana
       AND NOT EXISTS (
         SELECT 1 FROM notificacoes n
         WHERE n.profile_id = r.id AND n.tipo = 'streak_risco'
           AND n.created_at >= iso_week_start()
       )
    THEN
      PERFORM criar_notificacao(
        r.id, 'streak_risco',
        'Você vai perder sua ofensiva! 🔥',
        'Pratique hoje para manter sua ofensiva de ' || r.semanas_consecutivas || ' semanas.',
        '🔥', jsonb_build_object('streak', r.semanas_consecutivas)
      );
      v_count := v_count + 1;
    END IF;

    IF v_ultima IS NOT NULL
       AND v_ultima < now() - INTERVAL '3 days'
       AND NOT v_tem_xp_semana
       AND NOT EXISTS (
         SELECT 1 FROM notificacoes n
         WHERE n.profile_id = r.id AND n.tipo = 'inatividade'
           AND n.created_at > now() - INTERVAL '3 days'
       )
    THEN
      PERFORM criar_notificacao(
        r.id, 'inatividade',
        'Sentimos sua falta! 👋',
        'Faz um tempinho que você não pratica. Que tal uma lição rápida?',
        '👋', '{}'::jsonb
      );
      v_count := v_count + 1;
    END IF;
  END LOOP;

  RETURN v_count;
END;
$$;

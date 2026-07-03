-- Feature batch: ranking livre, turma delete, decay arena, amigos, username, last_seen

-- ── 1. Ranking acumulativo (sem reset mensal) ─────────────────────────────
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule(jobid)
    FROM cron.job
    WHERE jobname = 'virar-arena-mensal';
  END IF;
EXCEPTION WHEN OTHERS THEN NULL;
END;
$cron$;

UPDATE arena_temporadas
SET fim = '2099-12-31', ativa = true
WHERE ativa = true;

INSERT INTO arena_temporadas (slug, inicio, fim, ativa)
VALUES ('acumulativo', '2026-01-01', '2099-12-31', true)
ON CONFLICT (slug) DO UPDATE
SET fim = EXCLUDED.fim, ativa = true;

UPDATE arena_temporadas SET ativa = false WHERE slug <> 'acumulativo' AND ativa = true;
UPDATE arena_temporadas SET ativa = true WHERE slug = 'acumulativo';

-- Consolida pontos de temporadas antigas na temporada acumulativa
DO $$
DECLARE
  v_acum UUID;
BEGIN
  SELECT id INTO v_acum FROM arena_temporadas WHERE slug = 'acumulativo' LIMIT 1;
  IF v_acum IS NULL THEN RETURN; END IF;

  INSERT INTO arena_ranking (
    profile_id, temporada_id, cohorte_id, liga_id,
    pontos_temporada, partidas_jogadas, melhor_rodada_pontos
  )
  SELECT
    ar.profile_id,
    v_acum,
    arena_obter_ou_criar_cohorte(v_acum, coalesce(p.liga_arena_id, arena_liga_pedra_id())),
    coalesce(p.liga_arena_id, arena_liga_pedra_id()),
    sum(ar.pontos_temporada),
    sum(ar.partidas_jogadas),
    max(ar.melhor_rodada_pontos)
  FROM arena_ranking ar
  JOIN profiles p ON p.id = ar.profile_id
  WHERE ar.temporada_id <> v_acum
  GROUP BY ar.profile_id, p.liga_arena_id
  ON CONFLICT (profile_id, temporada_id) DO UPDATE SET
    pontos_temporada = arena_ranking.pontos_temporada + EXCLUDED.pontos_temporada,
    partidas_jogadas = arena_ranking.partidas_jogadas + EXCLUDED.partidas_jogadas,
    melhor_rodada_pontos = greatest(arena_ranking.melhor_rodada_pontos, EXCLUDED.melhor_rodada_pontos);
END $$;

CREATE OR REPLACE FUNCTION virar_temporada_arena()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN jsonb_build_object(
    'skipped', true,
    'reason', 'Ranking acumulativo — virada mensal desativada'
  );
END;
$$;

-- ── 6. Nome completo + 10. last_seen ──────────────────────────────────────
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS nome_completo TEXT,
  ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ;

UPDATE profiles
SET nome_completo = display_name
WHERE nome_completo IS NULL OR trim(nome_completo) = '';

CREATE OR REPLACE FUNCTION touch_last_seen(p_profile_id UUID DEFAULT auth.uid())
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_profile_id IS NULL THEN RETURN; END IF;
  UPDATE profiles SET last_seen_at = now() WHERE id = p_profile_id;
END;
$$;

-- ── 13. Username disponível ───────────────────────────────────────────────
CREATE OR REPLACE FUNCTION username_disponivel(p_username TEXT, p_exclude_id UUID DEFAULT NULL)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE lower(username) = lower(trim(p_username))
      AND (p_exclude_id IS NULL OR id <> p_exclude_id)
  );
$$;

-- ── 2. Excluir turma ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION excluir_turma(p_turma_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role user_role;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT role INTO v_role FROM profiles WHERE id = auth.uid();
  IF v_role NOT IN ('teacher', 'admin') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Sem permissão');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM turmas WHERE id = p_turma_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma não encontrada');
  END IF;

  UPDATE profiles SET turma_id = NULL WHERE turma_id = p_turma_id;
  DELETE FROM turmas WHERE id = p_turma_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

-- ── 3. Decay arena após 5 dias sem jogar ──────────────────────────────────
ALTER TABLE arena_ranking
  ADD COLUMN IF NOT EXISTS ultimo_decay_inatividade DATE;

CREATE OR REPLACE FUNCTION aplicar_decay_arena_inatividade()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_temp UUID;
  r RECORD;
  v_last DATE;
  v_idle INT;
  v_penalty INT;
  v_aplicados INT := 0;
BEGIN
  SELECT id INTO v_temp FROM arena_temporadas WHERE ativa = true ORDER BY inicio DESC LIMIT 1;
  IF v_temp IS NULL THEN
    RETURN jsonb_build_object('aplicados', 0);
  END IF;

  FOR r IN
    SELECT ar.profile_id, ar.pontos_temporada, ar.ultimo_decay_inatividade
    FROM arena_ranking ar
    WHERE ar.temporada_id = v_temp AND ar.pontos_temporada > 0
  LOOP
    SELECT max(finalizada_em::date) INTO v_last
    FROM arena_partidas
    WHERE profile_id = r.profile_id
      AND modo = 'competitivo'
      AND finalizada_em IS NOT NULL;

    v_idle := current_date - coalesce(v_last, current_date - 999);
    IF v_idle < 5 THEN CONTINUE; END IF;
    IF r.ultimo_decay_inatividade = current_date THEN CONTINUE; END IF;

    v_penalty := least(
      greatest(floor(r.pontos_temporada * 0.03 * (v_idle - 4))::int, 25),
      floor(r.pontos_temporada * 0.2)::int
    );
    IF v_penalty <= 0 THEN CONTINUE; END IF;

    UPDATE arena_ranking SET
      pontos_temporada = greatest(0, pontos_temporada - v_penalty),
      ultimo_decay_inatividade = current_date
    WHERE profile_id = r.profile_id AND temporada_id = v_temp;

    PERFORM criar_notificacao(
      r.profile_id, 'inatividade',
      'Pontos da Arena em queda 📉',
      'Você ficou ' || v_idle || ' dias sem jogar na Arena e perdeu ' || v_penalty || ' pts. Volte a competir!',
      '📉',
      jsonb_build_object('penalty', v_penalty, 'dias_idle', v_idle)
    );

    v_aplicados := v_aplicados + 1;
  END LOOP;

  RETURN jsonb_build_object('aplicados', v_aplicados);
END;
$$;

DO $cron_decay$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule(jobid)
    FROM cron.job
    WHERE jobname = 'arena-decay-inatividade';

    PERFORM cron.schedule(
      'arena-decay-inatividade',
      '15 4 * * *',
      $$SELECT aplicar_decay_arena_inatividade()$$
    );
  END IF;
EXCEPTION WHEN OTHERS THEN NULL;
END;
$cron_decay$;

-- ── 11. Notificar amigos quando ultrapassados no ranking Arena ────────────
CREATE OR REPLACE FUNCTION notificar_amigos_ultrapassagem_arena(
  p_profile_id UUID,
  p_pontos_antes INT,
  p_pontos_depois INT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_temp UUID;
  v_nome TEXT;
  r RECORD;
BEGIN
  IF p_pontos_depois <= p_pontos_antes THEN RETURN; END IF;

  SELECT id INTO v_temp FROM arena_temporadas WHERE ativa = true ORDER BY inicio DESC LIMIT 1;
  IF v_temp IS NULL THEN RETURN; END IF;

  SELECT coalesce(nome_completo, display_name) INTO v_nome
  FROM profiles WHERE id = p_profile_id;

  FOR r IN
    SELECT
      CASE WHEN a.usuario_envio_id = p_profile_id THEN a.usuario_recebe_id ELSE a.usuario_envio_id END AS amigo_id,
      coalesce(ar.pontos_temporada, 0) AS pontos_amigo
    FROM amizades a
    LEFT JOIN arena_ranking ar ON ar.profile_id = CASE
      WHEN a.usuario_envio_id = p_profile_id THEN a.usuario_recebe_id
      ELSE a.usuario_envio_id
    END AND ar.temporada_id = v_temp
    WHERE a.status = 'aceito'
      AND p_profile_id IN (a.usuario_envio_id, a.usuario_recebe_id)
  LOOP
    IF p_pontos_antes <= r.pontos_amigo AND p_pontos_depois > r.pontos_amigo THEN
      PERFORM criar_notificacao(
        r.amigo_id, 'ultrapassagem',
        v_nome || ' passou na sua frente! 😱',
        v_nome || ' te ultrapassou no ranking da Arena. Hora da revanche!',
        '⚔️',
        jsonb_build_object('rival_id', p_profile_id, 'fonte', 'arena')
      );
    END IF;
  END LOOP;
END;
$$;

-- Patch finalizar_arena_competitiva: last_seen + notificação amigos
CREATE OR REPLACE FUNCTION finalizar_arena_competitiva(p_partida_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_pontos INT;
  v_acertos INT;
  v_total INT;
  v_tempo_ms INT;
  v_ranking arena_ranking;
  v_pontos_antes INT;
  v_atualizou BOOLEAN := false;
  v_hoje DATE := current_date;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN
    RETURN jsonb_build_object('already_finished', true, 'pontos_total', v_partida.pontos_total);
  END IF;

  SELECT coalesce(sum(pontos), 0), count(*) FILTER (WHERE correta), count(*), coalesce(sum(tempo_ms), 0)
  INTO v_pontos, v_acertos, v_total, v_tempo_ms
  FROM arena_respostas_partida
  WHERE partida_id = p_partida_id;

  IF v_total < v_partida.questoes_total THEN
    RAISE EXCEPTION 'Responda todas as questões antes de finalizar';
  END IF;

  UPDATE arena_partidas SET
    finalizada_em = now(),
    pontos_total = v_pontos,
    acertos = v_acertos,
    tempo_total_ms = v_tempo_ms
  WHERE id = p_partida_id;

  PERFORM touch_last_seen(v_uid);

  v_ranking := arena_garantir_ranking(v_uid);
  v_pontos_antes := v_ranking.pontos_temporada;

  IF v_ranking.melhor_rodada_data IS NULL
     OR v_ranking.melhor_rodada_data < v_hoje
     OR v_pontos > v_ranking.melhor_rodada_pontos
     OR (v_pontos = v_ranking.melhor_rodada_pontos
         AND v_tempo_ms < coalesce(v_ranking.tempo_total_melhor_ms, 999999999)) THEN

    UPDATE arena_ranking SET
      pontos_temporada = pontos_temporada
        - CASE WHEN melhor_rodada_data = v_hoje THEN coalesce(melhor_rodada_pontos, 0) ELSE 0 END
        + v_pontos,
      melhor_rodada_pontos = v_pontos,
      melhor_rodada_data = v_hoje,
      tempo_total_melhor_ms = v_tempo_ms,
      partidas_jogadas = partidas_jogadas + 1
    WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
    RETURNING * INTO v_ranking;

    v_atualizou := true;
  ELSE
    UPDATE arena_ranking SET partidas_jogadas = partidas_jogadas + 1
    WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id
    RETURNING * INTO v_ranking;
  END IF;

  PERFORM arena_atualizar_posicoes_cohorte(v_ranking.cohorte_id);

  SELECT * INTO v_ranking FROM arena_ranking
  WHERE profile_id = v_uid AND temporada_id = v_partida.temporada_id;

  IF v_atualizou THEN
    PERFORM notificar_amigos_ultrapassagem_arena(v_uid, v_pontos_antes, v_ranking.pontos_temporada);
  END IF;

  RETURN jsonb_build_object(
    'pontos_rodada', v_pontos,
    'acertos', v_acertos,
    'total', v_total,
    'tempo_total_ms', v_tempo_ms,
    'contou_ranking', v_atualizou,
    'pontos_temporada', v_ranking.pontos_temporada,
    'posicao_cohort', v_ranking.posicao_cohort,
    'liga_id', v_ranking.liga_id
  );
END;
$$;

-- ── 9–10. listar_amigos com online + nome completo ────────────────────────
CREATE OR REPLACE FUNCTION listar_amigos()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();

  SELECT coalesce(jsonb_agg(row_to_json(t)::jsonb ORDER BY t.display_name), '[]'::jsonb)
  INTO v_result
  FROM (
    SELECT
      p.id,
      coalesce(p.nome_completo, p.display_name) AS display_name,
      p.avatar_url,
      p.username,
      p.codigo_aluno,
      p.last_seen_at,
      (p.last_seen_at IS NOT NULL AND p.last_seen_at > now() - INTERVAL '5 minutes') AS online,
      coalesce(l.nome, 'Pedra') AS liga_nome,
      coalesce(l.slug, 'pedra') AS liga_slug,
      coalesce(ar.pontos_temporada, 0) AS pontos_temporada
    FROM amizades a
    JOIN profiles p ON p.id = CASE
      WHEN a.usuario_envio_id = v_uid THEN a.usuario_recebe_id
      ELSE a.usuario_envio_id
    END
    LEFT JOIN arena_ranking ar ON ar.profile_id = p.id
      AND ar.temporada_id = v_temp.id
    LEFT JOIN ligas l ON l.id = coalesce(ar.liga_id, p.liga_arena_id, arena_liga_pedra_id())
    WHERE a.status = 'aceito'
      AND v_uid IN (a.usuario_envio_id, a.usuario_recebe_id)
  ) t;

  RETURN jsonb_build_object('amigos', v_result);
END;
$$;

GRANT EXECUTE ON FUNCTION excluir_turma(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION username_disponivel(TEXT, UUID) TO authenticated, anon;
GRANT EXECUTE ON FUNCTION touch_last_seen(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION aplicar_decay_arena_inatividade() TO authenticated;

-- handle_new_user: nome_completo no cadastro
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix INT := 0;
  v_role user_role;
  v_nome TEXT;
BEGIN
  base_username := lower(regexp_replace(
    coalesce(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    '[^a-z0-9_]', '', 'g'
  ));
  IF length(base_username) < 3 THEN
    base_username := 'aluno';
  END IF;
  base_username := left(base_username, 16);
  final_username := base_username;

  WHILE EXISTS (SELECT 1 FROM profiles WHERE username = final_username) LOOP
    suffix := suffix + 1;
    final_username := base_username || suffix::text;
  END LOOP;

  v_role := CASE
    WHEN NEW.raw_user_meta_data->>'role' IN ('teacher', 'admin')
      THEN (NEW.raw_user_meta_data->>'role')::user_role
    ELSE 'student'::user_role
  END;

  v_nome := coalesce(
    nullif(trim(NEW.raw_user_meta_data->>'nome_completo'), ''),
    nullif(trim(NEW.raw_user_meta_data->>'display_name'), ''),
    final_username
  );

  INSERT INTO profiles (id, username, display_name, nome_completo, role, codigo_aluno)
  VALUES (
    NEW.id,
    final_username,
    v_nome,
    v_nome,
    v_role,
    gerar_codigo_aluno()
  );

  INSERT INTO streaks (profile_id) VALUES (NEW.id);

  RETURN NEW;
END;
$$;

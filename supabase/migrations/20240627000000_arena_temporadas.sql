-- Arena competitiva mensal: temporadas, cohorts, ranking separado do Aprender.

-- Ligas extras
INSERT INTO ligas (slug, nome, ordem) VALUES
  ('platina', 'Platina', 4),
  ('diamante', 'Diamante', 5)
ON CONFLICT (slug) DO NOTHING;

-- Liga persistente entre temporadas (tier do jogador)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS liga_arena_id UUID REFERENCES ligas(id) ON DELETE SET NULL;

-- ── Tabelas ─────────────────────────────────────────────────────────────
CREATE TABLE arena_temporadas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  inicio DATE NOT NULL,
  fim DATE NOT NULL,
  ativa BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE arena_cohortes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  temporada_id UUID NOT NULL REFERENCES arena_temporadas(id) ON DELETE CASCADE,
  liga_id UUID NOT NULL REFERENCES ligas(id) ON DELETE CASCADE,
  numero INT NOT NULL DEFAULT 1,
  UNIQUE (temporada_id, liga_id, numero)
);

CREATE TYPE arena_modo AS ENUM ('competitivo', 'casual');

CREATE TABLE arena_partidas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  temporada_id UUID REFERENCES arena_temporadas(id) ON DELETE SET NULL,
  modo arena_modo NOT NULL DEFAULT 'competitivo',
  iniciada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalizada_em TIMESTAMPTZ,
  pontos_total INT NOT NULL DEFAULT 0,
  questoes_total INT NOT NULL DEFAULT 0,
  acertos INT NOT NULL DEFAULT 0,
  tempo_total_ms INT
);

CREATE TABLE arena_questoes_partida (
  partida_id UUID NOT NULL REFERENCES arena_partidas(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  dificuldade TEXT NOT NULL,
  tempo_max_seg INT NOT NULL,
  PRIMARY KEY (partida_id, ordem)
);

CREATE TABLE arena_respostas_partida (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  partida_id UUID NOT NULL REFERENCES arena_partidas(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  alternativa_id UUID REFERENCES alternativas(id) ON DELETE SET NULL,
  correta BOOLEAN NOT NULL DEFAULT false,
  tempo_ms INT NOT NULL,
  pontos INT NOT NULL DEFAULT 0,
  respondida_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (partida_id, ordem)
);

CREATE TABLE arena_ranking (
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  temporada_id UUID NOT NULL REFERENCES arena_temporadas(id) ON DELETE CASCADE,
  cohorte_id UUID NOT NULL REFERENCES arena_cohortes(id) ON DELETE CASCADE,
  liga_id UUID NOT NULL REFERENCES ligas(id) ON DELETE CASCADE,
  pontos_temporada INT NOT NULL DEFAULT 0,
  partidas_jogadas INT NOT NULL DEFAULT 0,
  melhor_rodada_pontos INT NOT NULL DEFAULT 0,
  tempo_total_melhor_ms INT,
  melhor_rodada_data DATE,
  posicao_cohort INT,
  PRIMARY KEY (profile_id, temporada_id)
);

CREATE INDEX idx_arena_partidas_profile ON arena_partidas(profile_id, iniciada_em DESC);
CREATE INDEX idx_arena_ranking_cohorte ON arena_ranking(cohorte_id, pontos_temporada DESC);
CREATE INDEX idx_arena_ranking_temporada ON arena_ranking(temporada_id, pontos_temporada DESC);

-- ── Scoring helpers ─────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION arena_tempo_max_seg(p_dificuldade TEXT)
RETURNS INT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_dificuldade
    WHEN 'basico' THEN 20
    WHEN 'intermediario' THEN 25
    WHEN 'avancado' THEN 30
    ELSE 20
  END;
$$;

CREATE OR REPLACE FUNCTION arena_calc_pontos(p_dificuldade TEXT, p_tempo_ms INT, p_correta BOOLEAN)
RETURNS INT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_max_seg INT;
  v_base INT;
  v_mult INT;
  v_seg_restantes INT;
BEGIN
  IF NOT p_correta THEN RETURN 0; END IF;
  v_max_seg := arena_tempo_max_seg(p_dificuldade);
  v_base := CASE p_dificuldade
    WHEN 'basico' THEN 80
    WHEN 'intermediario' THEN 100
    WHEN 'avancado' THEN 120
    ELSE 80
  END;
  v_mult := CASE p_dificuldade
    WHEN 'basico' THEN 2
    WHEN 'intermediario' THEN 3
    WHEN 'avancado' THEN 4
    ELSE 2
  END;
  v_seg_restantes := greatest(0, v_max_seg - ceil(p_tempo_ms::numeric / 1000)::int);
  RETURN v_base + floor(v_seg_restantes * v_mult);
END;
$$;

-- ── Temporada ativa ─────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION arena_temporada_ativa()
RETURNS arena_temporadas
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM arena_temporadas WHERE ativa = true ORDER BY inicio DESC LIMIT 1;
$$;

-- ── Liga padrão (Pedra) ─────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION arena_liga_pedra_id()
RETURNS UUID
LANGUAGE sql
STABLE
AS $$
  SELECT id FROM ligas WHERE slug = 'pedra' LIMIT 1;
$$;

-- ── Cohort: atribui ou cria grupo (~30 jogadores) ───────────────────────
CREATE OR REPLACE FUNCTION arena_obter_ou_criar_cohorte(
  p_temporada_id UUID,
  p_liga_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_cohorte_id UUID;
  v_count INT;
BEGIN
  SELECT c.id INTO v_cohorte_id
  FROM arena_cohortes c
  LEFT JOIN (
    SELECT cohorte_id, count(*) AS n
    FROM arena_ranking
    WHERE temporada_id = p_temporada_id
    GROUP BY cohorte_id
  ) r ON r.cohorte_id = c.id
  WHERE c.temporada_id = p_temporada_id
    AND c.liga_id = p_liga_id
    AND coalesce(r.n, 0) < 30
  ORDER BY c.numero
  LIMIT 1;

  IF v_cohorte_id IS NOT NULL THEN
    RETURN v_cohorte_id;
  END IF;

  SELECT coalesce(max(numero), 0) + 1 INTO v_count
  FROM arena_cohortes
  WHERE temporada_id = p_temporada_id AND liga_id = p_liga_id;

  INSERT INTO arena_cohortes (temporada_id, liga_id, numero)
  VALUES (p_temporada_id, p_liga_id, v_count)
  RETURNING id INTO v_cohorte_id;

  RETURN v_cohorte_id;
END;
$$;

-- ── Garante entrada no ranking da temporada ─────────────────────────────
CREATE OR REPLACE FUNCTION arena_garantir_ranking(p_profile_id UUID)
RETURNS arena_ranking
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_temp arena_temporadas;
  v_liga_id UUID;
  v_cohorte_id UUID;
  v_row arena_ranking;
BEGIN
  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Nenhuma temporada ativa';
  END IF;

  SELECT * INTO v_row
  FROM arena_ranking
  WHERE profile_id = p_profile_id AND temporada_id = v_temp.id;

  IF FOUND THEN
    RETURN v_row;
  END IF;

  SELECT coalesce(p.liga_arena_id, arena_liga_pedra_id()) INTO v_liga_id
  FROM profiles p WHERE p.id = p_profile_id;

  v_cohorte_id := arena_obter_ou_criar_cohorte(v_temp.id, v_liga_id);

  INSERT INTO arena_ranking (
    profile_id, temporada_id, cohorte_id, liga_id
  ) VALUES (
    p_profile_id, v_temp.id, v_cohorte_id, v_liga_id
  )
  RETURNING * INTO v_row;

  UPDATE profiles SET liga_arena_id = v_liga_id WHERE id = p_profile_id;

  RETURN v_row;
END;
$$;

-- ── Contagem de partidas competitivas hoje ──────────────────────────────
CREATE OR REPLACE FUNCTION arena_partidas_hoje_count(p_profile_id UUID)
RETURNS INT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT count(*)::int
  FROM arena_partidas
  WHERE profile_id = p_profile_id
    AND modo = 'competitivo'
    AND iniciada_em >= current_date
    AND iniciada_em < current_date + INTERVAL '1 day';
$$;

-- ── RPC: iniciar partida competitiva ────────────────────────────────────
CREATE OR REPLACE FUNCTION iniciar_arena_competitiva()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_partida_id UUID;
  v_hoje INT;
  q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN RAISE EXCEPTION 'Nenhuma temporada ativa'; END IF;

  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 5 THEN
    RAISE EXCEPTION 'Limite diário de 5 rodadas competitivas atingido';
  END IF;

  -- Partida em andamento?
  IF EXISTS (
    SELECT 1 FROM arena_partidas
    WHERE profile_id = v_uid AND finalizada_em IS NULL AND modo = 'competitivo'
  ) THEN
    RAISE EXCEPTION 'Você já tem uma partida em andamento';
  END IF;

  v_ranking := arena_garantir_ranking(v_uid);

  INSERT INTO arena_partidas (profile_id, temporada_id, modo, questoes_total)
  VALUES (v_uid, v_temp.id, 'competitivo', 8)
  RETURNING id INTO v_partida_id;

  FOR q IN
    SELECT * FROM arena_questoes(NULL, 8)
  LOOP
    v_ordem := v_ordem + 1;
    INSERT INTO arena_questoes_partida (partida_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_partida_id, q.id, v_ordem, q.dificuldade, arena_tempo_max_seg(q.dificuldade));

    v_questoes := v_questoes || jsonb_build_array(jsonb_build_object(
      'ordem', v_ordem,
      'id', q.id,
      'enunciado', q.enunciado,
      'tipo', q.tipo,
      'explicacao', q.explicacao,
      'ilustracao', q.ilustracao,
      'dificuldade', q.dificuldade,
      'tempo_max_seg', arena_tempo_max_seg(q.dificuldade),
      'alternativas', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'ordem', a.ordem
        ) ORDER BY a.ordem), '[]'::jsonb)
        FROM alternativas a WHERE a.questao_id = q.id
      )
    ));
  END LOOP;

  UPDATE arena_partidas SET questoes_total = v_ordem WHERE id = v_partida_id;

  RETURN jsonb_build_object(
    'partida_id', v_partida_id,
    'temporada_slug', v_temp.slug,
    'questoes', v_questoes
  );
END;
$$;

-- ── RPC: responder questão competitiva ──────────────────────────────────
CREATE OR REPLACE FUNCTION responder_arena_competitiva(
  p_partida_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_partida arena_partidas;
  v_qp arena_questoes_partida;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_partida FROM arena_partidas
  WHERE id = p_partida_id AND profile_id = v_uid FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Partida não encontrada'; END IF;
  IF v_partida.finalizada_em IS NOT NULL THEN RAISE EXCEPTION 'Partida já finalizada'; END IF;
  IF v_partida.modo <> 'competitivo' THEN RAISE EXCEPTION 'Partida não é competitiva'; END IF;

  IF EXISTS (
    SELECT 1 FROM arena_respostas_partida
    WHERE partida_id = p_partida_id AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_qp FROM arena_questoes_partida
  WHERE partida_id = p_partida_id AND ordem = p_ordem;

  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  v_max_ms := v_qp.tempo_max_seg * 1000;
  v_tempo_validado := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms + 2000);

  SELECT coalesce(a.correta, false) INTO v_correta
  FROM alternativas a
  WHERE a.id = p_alternativa_id AND a.questao_id = v_qp.questao_id;

  v_pontos := arena_calc_pontos(v_qp.dificuldade, v_tempo_validado, v_correta);

  INSERT INTO arena_respostas_partida (
    partida_id, questao_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_partida_id, v_qp.questao_id, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
  );

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', v_tempo_validado,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_qp.questao_id)
  );
END;
$$;

-- ── Recalcula posições do cohort ────────────────────────────────────────
CREATE OR REPLACE FUNCTION arena_atualizar_posicoes_cohorte(p_cohorte_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  WITH ranked AS (
    SELECT profile_id,
      row_number() OVER (
        ORDER BY pontos_temporada DESC,
          coalesce(tempo_total_melhor_ms, 999999999) ASC,
          melhor_rodada_pontos DESC
      ) AS pos
    FROM arena_ranking
    WHERE cohorte_id = p_cohorte_id
  )
  UPDATE arena_ranking ar
  SET posicao_cohort = r.pos
  FROM ranked r
  WHERE ar.profile_id = r.profile_id
    AND ar.cohorte_id = p_cohorte_id;
END;
$$;

-- ── RPC: finalizar partida competitiva ──────────────────────────────────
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

  v_ranking := arena_garantir_ranking(v_uid);

  -- Só a melhor rodada do dia soma ao ranking da temporada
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

-- ── RPC: ranking da arena (liga + cohort) ───────────────────────────────
CREATE OR REPLACE FUNCTION obter_ranking_arena()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_temp arena_temporadas;
  v_ranking arena_ranking;
  v_liga ligas;
  v_dias INT;
  v_hoje INT;
  v_leaderboard JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ativa', false);
  END IF;

  BEGIN
    v_ranking := arena_garantir_ranking(v_uid);
  EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('ativa', true, 'temporada', row_to_json(v_temp), 'inscrito', false);
  END;

  SELECT * INTO v_liga FROM ligas WHERE id = v_ranking.liga_id;
  v_dias := greatest(0, (v_temp.fim - current_date));

  v_hoje := arena_partidas_hoje_count(v_uid);

  SELECT coalesce(jsonb_agg(row_to_json(t) ORDER BY t.posicao), '[]'::jsonb)
  INTO v_leaderboard
  FROM (
    SELECT
      ar.posicao_cohort AS posicao,
      ar.pontos_temporada,
      ar.profile_id,
      p.username,
      p.display_name,
      p.avatar_url,
      (ar.profile_id = v_uid) AS eu
    FROM arena_ranking ar
    JOIN profiles p ON p.id = ar.profile_id
    WHERE ar.cohorte_id = v_ranking.cohorte_id
    ORDER BY ar.posicao_cohort NULLS LAST, ar.pontos_temporada DESC
    LIMIT 30
  ) t;

  RETURN jsonb_build_object(
    'ativa', true,
    'temporada', jsonb_build_object(
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'dias_restantes', v_dias
    ),
    'liga', jsonb_build_object('slug', v_liga.slug, 'nome', v_liga.nome, 'ordem', v_liga.ordem),
    'posicao', v_ranking.posicao_cohort,
    'pontos_temporada', v_ranking.pontos_temporada,
    'partidas_hoje', v_hoje,
    'partidas_restantes_hoje', greatest(0, 5 - v_hoje),
    'leaderboard', v_leaderboard
  );
END;
$$;

-- ── Badges Top 3 Arena ──────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION conceder_badges(p_profile_id UUID)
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
  v_streak INT;
  v_xp INT;
  v_arena_top3 INT;
BEGIN
  SELECT count(*) FILTER (WHERE status = 'completed') INTO v_licoes
  FROM progresso_licao WHERE profile_id = p_profile_id;

  SELECT coalesce(max(semanas_consecutivas), 0) INTO v_streak
  FROM streaks WHERE profile_id = p_profile_id;

  SELECT coalesce(xp_total, 0) INTO v_xp FROM profiles WHERE id = p_profile_id;

  SELECT count(*) INTO v_arena_top3
  FROM badges_usuario bu
  JOIN badges b2 ON b2.id = bu.badge_id
  WHERE bu.profile_id = p_profile_id AND b2.criterio->>'tipo' = 'arena_top3';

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
    ELSIF v_tipo = 'streak' AND v_streak >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'xp' AND v_xp >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_top3' AND v_arena_top3 >= v_valor THEN v_atingiu := true;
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

-- ── RPC: virada de temporada (dia 1 do mês) ─────────────────────────────
CREATE OR REPLACE FUNCTION virar_temporada_arena()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_temp arena_temporadas;
  v_nova_slug TEXT;
  v_nova_inicio DATE;
  v_nova_fim DATE;
  v_nova_id UUID;
  v_promovidos INT := 0;
  v_rebaixados INT := 0;
  c RECORD;
  r RECORD;
  v_nova_liga UUID;
  v_liga_min UUID;
  v_liga_max UUID;
  v_badge_id UUID;
  v_mes_label TEXT;
BEGIN
  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Nenhuma temporada ativa para encerrar';
  END IF;

  SELECT id INTO v_liga_min FROM ligas ORDER BY ordem ASC LIMIT 1;
  SELECT id INTO v_liga_max FROM ligas ORDER BY ordem DESC LIMIT 1;

  v_mes_label := to_char(v_temp.fim, 'MM/YYYY');

  -- Badges Top 3 por cohort
  FOR c IN
    SELECT DISTINCT cohorte_id, liga_id FROM arena_ranking WHERE temporada_id = v_temp.id
  LOOP
    FOR r IN
      SELECT ar.profile_id, ar.posicao_cohort, l.nome AS liga_nome
      FROM arena_ranking ar
      JOIN ligas l ON l.id = ar.liga_id
      WHERE ar.cohorte_id = c.cohorte_id
        AND ar.temporada_id = v_temp.id
        AND ar.posicao_cohort IS NOT NULL
        AND ar.posicao_cohort <= 3
      ORDER BY ar.posicao_cohort
    LOOP
      INSERT INTO badges (slug, nome, icone, criterio)
      VALUES (
        'arena_top3_' || v_temp.slug || '_' || r.profile_id,
        'Campeão Arena — ' || v_mes_label,
        'trophy',
        jsonb_build_object('tipo', 'arena_top3', 'valor', 1, 'temporada', v_temp.slug)
      )
      ON CONFLICT (slug) DO NOTHING;

      SELECT id INTO v_badge_id FROM badges
      WHERE slug = 'arena_top3_' || v_temp.slug || '_' || r.profile_id;

      IF v_badge_id IS NOT NULL THEN
        INSERT INTO badges_usuario (profile_id, badge_id)
        VALUES (r.profile_id, v_badge_id)
        ON CONFLICT (profile_id, badge_id) DO NOTHING;

        PERFORM criar_notificacao(
          r.profile_id, 'conquista',
          'Top ' || r.posicao_cohort || ' na Arena! 🏆',
          'Você ficou em #' || r.posicao_cohort || ' na liga ' || r.liga_nome || ' em ' || v_mes_label || '.',
          '🏆', jsonb_build_object('posicao', r.posicao_cohort, 'temporada', v_temp.slug)
        );
      END IF;
    END LOOP;
  END LOOP;

  -- Promoção / rebaixamento por cohort
  FOR c IN
    SELECT DISTINCT cohorte_id FROM arena_ranking WHERE temporada_id = v_temp.id
  LOOP
    PERFORM arena_atualizar_posicoes_cohorte(c.cohorte_id);

    FOR r IN
      SELECT ar.profile_id, ar.posicao_cohort, ar.liga_id, l.ordem AS liga_ordem
      FROM arena_ranking ar
      JOIN ligas l ON l.id = ar.liga_id
      WHERE ar.cohorte_id = c.cohorte_id AND ar.temporada_id = v_temp.id
        AND ar.posicao_cohort IS NOT NULL
    LOOP
      v_nova_liga := r.liga_id;

      IF r.posicao_cohort <= 5 THEN
        SELECT id INTO v_nova_liga FROM ligas
        WHERE ordem = least(r.liga_ordem + 1, (SELECT max(ordem) FROM ligas))
        LIMIT 1;
        v_promovidos := v_promovidos + 1;
      ELSIF r.posicao_cohort > (
        SELECT greatest(count(*) - 5, 20) FROM arena_ranking
        WHERE cohorte_id = c.cohorte_id AND temporada_id = v_temp.id
      ) THEN
        SELECT id INTO v_nova_liga FROM ligas
        WHERE ordem = greatest(r.liga_ordem - 1, (SELECT min(ordem) FROM ligas))
        LIMIT 1;
        v_rebaixados := v_rebaixados + 1;
      END IF;

      UPDATE profiles SET liga_arena_id = v_nova_liga WHERE id = r.profile_id;
    END LOOP;
  END LOOP;

  UPDATE arena_temporadas SET ativa = false WHERE id = v_temp.id;

  v_nova_inicio := date_trunc('month', v_temp.fim + INTERVAL '1 day')::date;
  v_nova_fim := (date_trunc('month', v_nova_inicio) + INTERVAL '1 month' - INTERVAL '1 day')::date;
  v_nova_slug := to_char(v_nova_inicio, 'YYYY-MM');

  INSERT INTO arena_temporadas (slug, inicio, fim, ativa)
  VALUES (v_nova_slug, v_nova_inicio, v_nova_fim, true)
  RETURNING id INTO v_nova_id;

  RETURN jsonb_build_object(
    'temporada_encerrada', v_temp.slug,
    'nova_temporada', v_nova_slug,
    'promovidos', v_promovidos,
    'rebaixados', v_rebaixados
  );
END;
$$;

-- ── RLS ─────────────────────────────────────────────────────────────────
ALTER TABLE arena_temporadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_cohortes ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_partidas ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_questoes_partida ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_respostas_partida ENABLE ROW LEVEL SECURITY;
ALTER TABLE arena_ranking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "arena_temporadas_select" ON arena_temporadas FOR SELECT USING (true);
CREATE POLICY "arena_cohortes_select" ON arena_cohortes FOR SELECT USING (true);
CREATE POLICY "arena_partidas_own" ON arena_partidas FOR SELECT USING (profile_id = auth.uid());
CREATE POLICY "arena_questoes_partida_own" ON arena_questoes_partida FOR SELECT
  USING (EXISTS (SELECT 1 FROM arena_partidas p WHERE p.id = partida_id AND p.profile_id = auth.uid()));
CREATE POLICY "arena_respostas_partida_own" ON arena_respostas_partida FOR SELECT
  USING (EXISTS (SELECT 1 FROM arena_partidas p WHERE p.id = partida_id AND p.profile_id = auth.uid()));
CREATE POLICY "arena_ranking_select" ON arena_ranking FOR SELECT USING (true);

-- ── Seed temporada ativa jun/2026 ───────────────────────────────────────
INSERT INTO arena_temporadas (slug, inicio, fim, ativa) VALUES
  ('2026-06', '2026-06-01', '2026-06-30', true)
ON CONFLICT (slug) DO UPDATE SET ativa = true, inicio = EXCLUDED.inicio, fim = EXCLUDED.fim;

-- Badge genérica para contagem arena_top3 (virada cria badges específicas)
INSERT INTO badges (slug, nome, icone, criterio) VALUES
  ('arena_campiao', 'Campeão Arena', 'trophy', '{"tipo":"arena_top3","valor":1}')
ON CONFLICT (slug) DO NOTHING;

-- ── pg_cron: virada no dia 1 às 03:00 UTC ───────────────────────────────
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
    PERFORM cron.unschedule(jobid)
    FROM cron.job
    WHERE jobname = 'virar-arena-mensal';

    PERFORM cron.schedule(
      'virar-arena-mensal',
      '0 3 1 * *',
      $$SELECT virar_temporada_arena()$$
    );
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
$cron$;

GRANT EXECUTE ON FUNCTION iniciar_arena_competitiva() TO authenticated;
GRANT EXECUTE ON FUNCTION responder_arena_competitiva(UUID, INT, UUID, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION finalizar_arena_competitiva(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION obter_ranking_arena() TO authenticated;
GRANT EXECUTE ON FUNCTION virar_temporada_arena() TO authenticated;

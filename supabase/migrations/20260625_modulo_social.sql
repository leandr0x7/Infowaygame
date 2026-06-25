-- Módulo Social + Duelo direto contra amigos (separado do ranking mensal)

-- ── Código curto do aluno (INFO-XXXX) ───────────────────────────────────
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS codigo_aluno TEXT UNIQUE;

CREATE INDEX IF NOT EXISTS idx_profiles_codigo ON profiles(codigo_aluno);

CREATE OR REPLACE FUNCTION gerar_codigo_aluno()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_codigo TEXT;
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_i INT;
BEGIN
  LOOP
    v_codigo := 'INFO-';
    FOR v_i IN 1..4 LOOP
      v_codigo := v_codigo || substr(v_chars, floor(random() * length(v_chars) + 1)::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM profiles WHERE codigo_aluno = v_codigo);
  END LOOP;
  RETURN v_codigo;
END;
$$;

-- Backfill perfis existentes
UPDATE profiles SET codigo_aluno = gerar_codigo_aluno() WHERE codigo_aluno IS NULL;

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

  INSERT INTO profiles (id, username, display_name, role, codigo_aluno)
  VALUES (
    NEW.id,
    final_username,
    coalesce(NEW.raw_user_meta_data->>'display_name', final_username),
    v_role,
    gerar_codigo_aluno()
  );

  INSERT INTO streaks (profile_id) VALUES (NEW.id);

  RETURN NEW;
END;
$$;

-- ── Amizades ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS amizades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_envio_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  usuario_recebe_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pendente',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT amizades_distintos CHECK (usuario_envio_id <> usuario_recebe_id),
  CONSTRAINT amizades_status_check CHECK (status IN ('pendente', 'aceito', 'recusado')),
  UNIQUE (usuario_envio_id, usuario_recebe_id)
);

CREATE INDEX IF NOT EXISTS idx_amizades_recebe_status
  ON amizades(usuario_recebe_id, status);

ALTER TABLE amizades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "amizades_select_participante" ON amizades
  FOR SELECT USING (
    auth.uid() IN (usuario_envio_id, usuario_recebe_id)
  );

CREATE POLICY "amizades_insert_envio" ON amizades
  FOR INSERT WITH CHECK (auth.uid() = usuario_envio_id);

CREATE POLICY "amizades_update_recebe" ON amizades
  FOR UPDATE USING (auth.uid() = usuario_recebe_id);

CREATE POLICY "amizades_delete_participante" ON amizades
  FOR DELETE USING (
    auth.uid() IN (usuario_envio_id, usuario_recebe_id)
  );

-- ── Duelo (salas PvP) ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS duelo_salas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  desafiante_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  desafiado_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trilha_slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ativo',
  vencedor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  pontos_desafiante INT NOT NULL DEFAULT 0,
  pontos_desafiado INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  iniciada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalizada_em TIMESTAMPTZ,
  CONSTRAINT duelo_salas_distintos CHECK (desafiante_id <> desafiado_id),
  CONSTRAINT duelo_salas_status_check CHECK (
    status IN ('aguardando', 'ativo', 'finalizado', 'cancelado')
  )
);

CREATE TABLE IF NOT EXISTS duelo_questoes (
  sala_id UUID NOT NULL REFERENCES duelo_salas(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  dificuldade TEXT NOT NULL,
  tempo_max_seg INT NOT NULL,
  PRIMARY KEY (sala_id, ordem)
);

CREATE TABLE IF NOT EXISTS duelo_respostas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sala_id UUID NOT NULL REFERENCES duelo_salas(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  alternativa_id UUID REFERENCES alternativas(id) ON DELETE SET NULL,
  correta BOOLEAN NOT NULL DEFAULT false,
  pontos INT NOT NULL DEFAULT 0,
  tempo_ms INT NOT NULL,
  respondida_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (sala_id, profile_id, ordem)
);

CREATE INDEX IF NOT EXISTS idx_duelo_salas_participantes
  ON duelo_salas(desafiante_id, desafiado_id, status);

ALTER TABLE duelo_salas ENABLE ROW LEVEL SECURITY;
ALTER TABLE duelo_questoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE duelo_respostas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "duelo_salas_select_participante" ON duelo_salas
  FOR SELECT USING (
    auth.uid() IN (desafiante_id, desafiado_id)
  );

CREATE POLICY "duelo_questoes_select_participante" ON duelo_questoes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM duelo_salas s
      WHERE s.id = sala_id
        AND auth.uid() IN (s.desafiante_id, s.desafiado_id)
    )
  );

CREATE POLICY "duelo_respostas_select_participante" ON duelo_respostas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM duelo_salas s
      WHERE s.id = sala_id
        AND auth.uid() IN (s.desafiante_id, s.desafiado_id)
    )
  );

-- Realtime para sync de status da sala
ALTER PUBLICATION supabase_realtime ADD TABLE duelo_salas;

-- ── Helper: amizade aceita entre dois usuários ────────────────────────────
CREATE OR REPLACE FUNCTION amizade_aceita_entre(p_a UUID, p_b UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM amizades
    WHERE status = 'aceito'
      AND (
        (usuario_envio_id = p_a AND usuario_recebe_id = p_b)
        OR (usuario_envio_id = p_b AND usuario_recebe_id = p_a)
      )
  );
$$;

-- ── RPC: buscar perfil por código ───────────────────────────────────────
CREATE OR REPLACE FUNCTION buscar_perfil_por_codigo(p_codigo TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile profiles%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  SELECT * INTO v_profile FROM profiles
  WHERE upper(trim(codigo_aluno)) = upper(trim(p_codigo));

  IF NOT FOUND THEN
    RETURN jsonb_build_object('found', false);
  END IF;

  IF v_profile.id = auth.uid() THEN
    RETURN jsonb_build_object('found', false, 'error', 'Não é possível adicionar a si mesmo');
  END IF;

  RETURN jsonb_build_object(
    'found', true,
    'id', v_profile.id,
    'display_name', v_profile.display_name,
    'avatar_url', v_profile.avatar_url,
    'username', v_profile.username
  );
END;
$$;

-- ── RPC: solicitar amizade ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION solicitar_amizade(p_codigo TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_alvo profiles%ROWTYPE;
  v_amizade amizades%ROWTYPE;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_alvo FROM profiles
  WHERE upper(trim(codigo_aluno)) = upper(trim(p_codigo));

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código não encontrado');
  END IF;

  IF v_alvo.id = v_uid THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não é possível adicionar a si mesmo');
  END IF;

  IF amizade_aceita_entre(v_uid, v_alvo.id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Vocês já são amigos');
  END IF;

  IF EXISTS (
    SELECT 1 FROM amizades
    WHERE usuario_envio_id = v_uid
      AND usuario_recebe_id = v_alvo.id
      AND status = 'pendente'
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação já enviada');
  END IF;

  -- Aceitar automaticamente se o outro já pediu
  SELECT * INTO v_amizade FROM amizades
  WHERE usuario_envio_id = v_alvo.id
    AND usuario_recebe_id = v_uid
    AND status = 'pendente';

  IF FOUND THEN
    UPDATE amizades SET status = 'aceito' WHERE id = v_amizade.id;
    RETURN jsonb_build_object(
      'success', true,
      'amizade_id', v_amizade.id,
      'status', 'aceito',
      'display_name', v_alvo.display_name
    );
  END IF;

  INSERT INTO amizades (usuario_envio_id, usuario_recebe_id, status)
  VALUES (v_uid, v_alvo.id, 'pendente')
  RETURNING * INTO v_amizade;

  RETURN jsonb_build_object(
    'success', true,
    'amizade_id', v_amizade.id,
    'status', 'pendente',
    'display_name', v_alvo.display_name
  );
END;
$$;

-- ── RPC: responder amizade ──────────────────────────────────────────────
CREATE OR REPLACE FUNCTION responder_amizade(p_amizade_id UUID, p_aceitar BOOLEAN)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_amizade amizades%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_amizade FROM amizades
  WHERE id = p_amizade_id AND usuario_recebe_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação não encontrada');
  END IF;

  IF v_amizade.status <> 'pendente' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Solicitação já respondida');
  END IF;

  UPDATE amizades
  SET status = CASE WHEN p_aceitar THEN 'aceito' ELSE 'recusado' END
  WHERE id = p_amizade_id;

  RETURN jsonb_build_object('success', true, 'status', CASE WHEN p_aceitar THEN 'aceito' ELSE 'recusado' END);
END;
$$;

-- ── RPC: listar amigos com ranking arena ────────────────────────────────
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
      p.display_name,
      p.avatar_url,
      p.username,
      p.codigo_aluno,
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

-- ── RPC: questões da arena filtradas por trilha ─────────────────────────
CREATE OR REPLACE FUNCTION arena_questoes_por_trilha(
  p_trilha_slug TEXT,
  p_limit INT DEFAULT 8
)
RETURNS TABLE (
  id UUID,
  enunciado TEXT,
  tipo questao_tipo,
  explicacao TEXT,
  ilustracao TEXT,
  dificuldade TEXT,
  alternativas JSONB
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.enunciado, q.tipo, q.explicacao, q.ilustracao, q.dificuldade,
    coalesce(
      (SELECT jsonb_agg(jsonb_build_object(
          'id', a.id, 'texto', a.texto, 'correta', a.correta, 'ordem', a.ordem
        ) ORDER BY a.ordem)
       FROM alternativas a WHERE a.questao_id = q.id),
      '[]'::jsonb
    ) AS alternativas
  FROM questoes q
  JOIN quizzes qz ON qz.id = q.quiz_id
  JOIN licoes l ON l.id = qz.licao_id
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id
  WHERE t.slug = p_trilha_slug
    AND q.tipo IN ('multipla_escolha', 'verdadeiro_falso')
    AND q.dificuldade IN ('basico', 'intermediario', 'avancado')
    AND EXISTS (SELECT 1 FROM alternativas a WHERE a.questao_id = q.id)
  ORDER BY random()
  LIMIT greatest(p_limit, 1);
$$;

-- ── RPC: criar duelo (aceite do desafiado) ──────────────────────────────
CREATE OR REPLACE FUNCTION criar_duelo(p_desafiante_id UUID, p_trilha_slug TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala_id UUID;
  v_count INT;
  q RECORD;
  v_ordem INT := 0;
  v_questoes JSONB := '[]'::jsonb;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF p_desafiante_id = v_uid THEN
    RAISE EXCEPTION 'Oponente inválido';
  END IF;

  IF NOT amizade_aceita_entre(v_uid, p_desafiante_id) THEN
    RAISE EXCEPTION 'Vocês precisam ser amigos para duelar';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM trilhas WHERE slug = p_trilha_slug AND ativo = true) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;

  SELECT count(*) INTO v_count
  FROM arena_questoes_por_trilha(p_trilha_slug, 8);

  IF v_count < 8 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para este assunto';
  END IF;

  INSERT INTO duelo_salas (desafiante_id, desafiado_id, trilha_slug, status)
  VALUES (p_desafiante_id, v_uid, p_trilha_slug, 'ativo')
  RETURNING id INTO v_sala_id;

  FOR q IN SELECT * FROM arena_questoes_por_trilha(p_trilha_slug, 8) LOOP
    v_ordem := v_ordem + 1;
    INSERT INTO duelo_questoes (sala_id, questao_id, ordem, dificuldade, tempo_max_seg)
    VALUES (v_sala_id, q.id, v_ordem, q.dificuldade, arena_tempo_max_seg(q.dificuldade));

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

  RETURN jsonb_build_object(
    'sala_id', v_sala_id,
    'trilha_slug', p_trilha_slug,
    'questoes', v_questoes,
    'desafiante_id', p_desafiante_id,
    'desafiado_id', v_uid
  );
END;
$$;

-- ── RPC: obter duelo ─────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION obter_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_questoes JSONB;
  v_oponente profiles%ROWTYPE;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas WHERE id = p_sala_id;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;

  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT * INTO v_oponente FROM profiles
  WHERE id = CASE
    WHEN v_uid = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'ordem', dq.ordem,
    'id', q.id,
    'enunciado', q.enunciado,
    'tipo', q.tipo,
    'explicacao', q.explicacao,
    'ilustracao', q.ilustracao,
    'dificuldade', dq.dificuldade,
    'tempo_max_seg', dq.tempo_max_seg,
    'alternativas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id, 'texto', a.texto, 'ordem', a.ordem
      ) ORDER BY a.ordem), '[]'::jsonb)
      FROM alternativas a WHERE a.questao_id = q.id
    )
  ) ORDER BY dq.ordem), '[]'::jsonb)
  INTO v_questoes
  FROM duelo_questoes dq
  JOIN questoes q ON q.id = dq.questao_id
  WHERE dq.sala_id = p_sala_id;

  RETURN jsonb_build_object(
    'sala_id', v_sala.id,
    'status', v_sala.status,
    'trilha_slug', v_sala.trilha_slug,
    'desafiante_id', v_sala.desafiante_id,
    'desafiado_id', v_sala.desafiado_id,
    'pontos_desafiante', v_sala.pontos_desafiante,
    'pontos_desafiado', v_sala.pontos_desafiado,
    'vencedor_id', v_sala.vencedor_id,
    'oponente', jsonb_build_object(
      'id', v_oponente.id,
      'display_name', v_oponente.display_name,
      'avatar_url', v_oponente.avatar_url
    ),
    'questoes', v_questoes,
    'minhas_respostas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'ordem', dr.ordem,
        'correta', dr.correta,
        'pontos', dr.pontos
      ) ORDER BY dr.ordem), '[]'::jsonb)
      FROM duelo_respostas dr
      WHERE dr.sala_id = p_sala_id AND dr.profile_id = v_uid
    )
  );
END;
$$;

-- ── RPC: responder duelo ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION responder_duelo(
  p_sala_id UUID,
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
  v_sala duelo_salas%ROWTYPE;
  v_dq duelo_questoes%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_sala.status <> 'ativo' THEN RAISE EXCEPTION 'Duelo não está ativo'; END IF;

  IF EXISTS (
    SELECT 1 FROM duelo_respostas
    WHERE sala_id = p_sala_id AND profile_id = v_uid AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_dq FROM duelo_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;

  IF NOT FOUND THEN RAISE EXCEPTION 'Questão não encontrada'; END IF;

  SELECT coalesce(a.correta, false) INTO v_correta
  FROM alternativas a
  WHERE a.id = p_alternativa_id AND a.questao_id = v_dq.questao_id;

  v_max_ms := v_dq.tempo_max_seg * 1000 + 2000;
  v_tempo_validado := greatest(0, least(p_tempo_ms, v_max_ms));
  v_pontos := arena_calc_pontos(v_dq.dificuldade, v_tempo_validado, v_correta);

  INSERT INTO duelo_respostas (
    sala_id, profile_id, ordem, alternativa_id, correta, pontos, tempo_ms
  ) VALUES (
    p_sala_id, v_uid, p_ordem, p_alternativa_id, v_correta, v_pontos, v_tempo_validado
  );

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE duelo_salas SET pontos_desafiante = pontos_desafiante + v_pontos
    WHERE id = p_sala_id;
  ELSE
    UPDATE duelo_salas SET pontos_desafiado = pontos_desafiado + v_pontos
    WHERE id = p_sala_id;
  END IF;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_dq.questao_id)
  );
END;
$$;

-- ── RPC: finalizar duelo ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION finalizar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_meus_pontos INT;
  v_oponente_pontos INT;
  v_acertos INT;
  v_total INT;
  v_vencedor UUID;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF v_sala.status = 'finalizado' THEN
    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'vencedor_id', v_sala.vencedor_id,
      'pontos_desafiante', v_sala.pontos_desafiante,
      'pontos_desafiado', v_sala.pontos_desafiado,
      'meus_pontos', CASE WHEN v_uid = v_sala.desafiante_id
        THEN v_sala.pontos_desafiante ELSE v_sala.pontos_desafiado END,
      'oponente_pontos', CASE WHEN v_uid = v_sala.desafiante_id
        THEN v_sala.pontos_desafiado ELSE v_sala.pontos_desafiante END
    );
  END IF;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  v_vencedor := CASE
    WHEN v_sala.pontos_desafiante > v_sala.pontos_desafiado THEN v_sala.desafiante_id
    WHEN v_sala.pontos_desafiado > v_sala.pontos_desafiante THEN v_sala.desafiado_id
    ELSE NULL
  END;

  UPDATE duelo_salas SET
    status = 'finalizado',
    finalizada_em = now(),
    vencedor_id = v_vencedor
  WHERE id = p_sala_id;

  RETURN jsonb_build_object(
    'vencedor_id', v_vencedor,
    'empate', v_vencedor IS NULL,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'pontos_desafiante', v_sala.pontos_desafiante,
    'pontos_desafiado', v_sala.pontos_desafiado,
    'acertos', v_acertos,
    'total', v_total,
    'sou_vencedor', v_vencedor = v_uid
  );
END;
$$;

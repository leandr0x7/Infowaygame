-- Sala personalizada de duelo (1x1 / 2x2 / 3x3)
-- Schema paralelo a duelo_salas — não altera PA da Arena.

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ── Tabelas ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.sala_custom (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  formato TEXT NOT NULL CHECK (formato IN ('1x1', '2x2', '3x3')),
  capacidade INT NOT NULL CHECK (capacidade IN (2, 4, 6)),
  trilha_slug TEXT NOT NULL,
  host_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'lobby'
    CHECK (status IN ('lobby', 'ativo', 'finalizado', 'cancelado')),
  vencedor_time TEXT CHECK (vencedor_time IS NULL OR vencedor_time IN ('A', 'B')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  iniciada_em TIMESTAMPTZ,
  finalizada_em TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.sala_custom_membros (
  sala_id UUID NOT NULL REFERENCES public.sala_custom(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  time_letra TEXT NOT NULL CHECK (time_letra IN ('A', 'B')),
  pronto BOOLEAN NOT NULL DEFAULT false,
  pontos INT NOT NULL DEFAULT 0,
  ordem_entrada INT NOT NULL DEFAULT 1,
  PRIMARY KEY (sala_id, profile_id)
);

CREATE TABLE IF NOT EXISTS public.sala_custom_questoes (
  sala_id UUID NOT NULL REFERENCES public.sala_custom(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  questao_id UUID NOT NULL REFERENCES public.questoes(id),
  dificuldade TEXT NOT NULL,
  tempo_max_seg INT NOT NULL DEFAULT 25,
  PRIMARY KEY (sala_id, ordem)
);

CREATE TABLE IF NOT EXISTS public.sala_custom_respostas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sala_id UUID NOT NULL REFERENCES public.sala_custom(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  alternativa_id UUID,
  correta BOOLEAN NOT NULL DEFAULT false,
  pontos INT NOT NULL DEFAULT 0,
  tempo_ms INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (sala_id, profile_id, ordem)
);

CREATE INDEX IF NOT EXISTS idx_sala_custom_codigo ON public.sala_custom (codigo);
CREATE INDEX IF NOT EXISTS idx_sala_custom_status ON public.sala_custom (status);
CREATE INDEX IF NOT EXISTS idx_sala_custom_membros_profile ON public.sala_custom_membros (profile_id);

-- ── Helpers ──────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.sala_custom_capacidade(p_formato TEXT)
RETURNS INT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_formato
    WHEN '1x1' THEN 2
    WHEN '2x2' THEN 4
    WHEN '3x3' THEN 6
    ELSE 2
  END;
$$;

CREATE OR REPLACE FUNCTION public.sala_custom_gerar_codigo()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  v_codigo TEXT;
  v_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_i INT;
BEGIN
  LOOP
    v_codigo := 'SALA-';
    FOR v_i IN 1..4 LOOP
      v_codigo := v_codigo || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    END LOOP;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM sala_custom WHERE codigo = v_codigo);
  END LOOP;
  RETURN v_codigo;
END;
$$;

CREATE OR REPLACE FUNCTION public.sala_custom_sou_membro(p_sala_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM sala_custom_membros
    WHERE sala_id = p_sala_id AND profile_id = auth.uid()
  );
$$;

-- ── RLS ──────────────────────────────────────────────────────────────────────

ALTER TABLE public.sala_custom ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sala_custom_membros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sala_custom_questoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sala_custom_respostas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS sala_custom_select_membro ON public.sala_custom;
CREATE POLICY sala_custom_select_membro ON public.sala_custom
  FOR SELECT TO authenticated
  USING (public.sala_custom_sou_membro(id));

DROP POLICY IF EXISTS sala_custom_membros_select ON public.sala_custom_membros;
CREATE POLICY sala_custom_membros_select ON public.sala_custom_membros
  FOR SELECT TO authenticated
  USING (public.sala_custom_sou_membro(sala_id));

DROP POLICY IF EXISTS sala_custom_questoes_select ON public.sala_custom_questoes;
CREATE POLICY sala_custom_questoes_select ON public.sala_custom_questoes
  FOR SELECT TO authenticated
  USING (public.sala_custom_sou_membro(sala_id));

DROP POLICY IF EXISTS sala_custom_respostas_select ON public.sala_custom_respostas;
CREATE POLICY sala_custom_respostas_select ON public.sala_custom_respostas
  FOR SELECT TO authenticated
  USING (public.sala_custom_sou_membro(sala_id));

-- Realtime
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.sala_custom;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.sala_custom_membros;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── Payload helper ───────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.sala_custom_payload(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sala sala_custom%ROWTYPE;
  v_membros JSONB;
  v_questoes JSONB;
  v_uid UUID := auth.uid();
BEGIN
  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'profile_id', m.profile_id,
    'time', m.time_letra,
    'pronto', m.pronto,
    'pontos', m.pontos,
    'ordem_entrada', m.ordem_entrada,
    'display_name', coalesce(nullif(trim(p.display_name), ''), p.username),
    'username', p.username,
    'avatar_url', p.avatar_url
  ) ORDER BY m.ordem_entrada), '[]'::jsonb)
  INTO v_membros
  FROM sala_custom_membros m
  JOIN profiles p ON p.id = m.profile_id
  WHERE m.sala_id = p_sala_id;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'ordem', sq.ordem,
    'id', q.id,
    'enunciado', q.enunciado,
    'tipo', q.tipo,
    'explicacao', q.explicacao,
    'ilustracao', q.ilustracao,
    'dificuldade', sq.dificuldade,
    'tempo_max_seg', sq.tempo_max_seg,
    'alternativas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', a.id, 'texto', a.texto, 'ordem', a.ordem
      ) ORDER BY a.ordem), '[]'::jsonb)
      FROM alternativas a WHERE a.questao_id = q.id
    )
  ) ORDER BY sq.ordem), '[]'::jsonb)
  INTO v_questoes
  FROM sala_custom_questoes sq
  JOIN questoes q ON q.id = sq.questao_id
  WHERE sq.sala_id = p_sala_id;

  RETURN jsonb_build_object(
    'sala_id', v_sala.id,
    'codigo', v_sala.codigo,
    'formato', v_sala.formato,
    'capacidade', v_sala.capacidade,
    'trilha_slug', v_sala.trilha_slug,
    'host_id', v_sala.host_id,
    'status', v_sala.status,
    'vencedor_time', v_sala.vencedor_time,
    'membros', v_membros,
    'questoes', v_questoes,
    'sou_host', v_sala.host_id = v_uid,
    'meu_time', (
      SELECT m.time_letra FROM sala_custom_membros m
      WHERE m.sala_id = p_sala_id AND m.profile_id = v_uid
    ),
    'minhas_respostas', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'ordem', r.ordem, 'correta', r.correta, 'pontos', r.pontos
      ) ORDER BY r.ordem), '[]'::jsonb)
      FROM sala_custom_respostas r
      WHERE r.sala_id = p_sala_id AND r.profile_id = v_uid
    )
  );
END;
$$;

-- ── criar_sala_custom ────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.criar_sala_custom(
  p_formato TEXT,
  p_trilha_slug TEXT,
  p_senha TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_uid UUID;
  v_sala_id UUID;
  v_codigo TEXT;
  v_cap INT;
  v_senha TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF p_formato NOT IN ('1x1', '2x2', '3x3') THEN
    RAISE EXCEPTION 'Formato inválido';
  END IF;

  v_senha := trim(p_senha);
  IF length(v_senha) < 4 THEN
    RAISE EXCEPTION 'Senha deve ter pelo menos 4 caracteres';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM trilhas WHERE slug = p_trilha_slug AND ativo = true) THEN
    RAISE EXCEPTION 'Assunto inválido';
  END IF;

  IF p_trilha_slug = 'informatica_avancada' THEN
    RAISE EXCEPTION 'Informática Avançada não está disponível em salas personalizadas';
  END IF;

  v_cap := sala_custom_capacidade(p_formato);
  v_codigo := sala_custom_gerar_codigo();

  INSERT INTO sala_custom (codigo, senha_hash, formato, capacidade, trilha_slug, host_id, status)
  VALUES (
    v_codigo,
    extensions.crypt(v_senha, extensions.gen_salt('bf')),
    p_formato,
    v_cap,
    p_trilha_slug,
    v_uid,
    'lobby'
  )
  RETURNING id INTO v_sala_id;

  INSERT INTO sala_custom_membros (sala_id, profile_id, time_letra, ordem_entrada)
  VALUES (v_sala_id, v_uid, 'A', 1);

  RETURN sala_custom_payload(v_sala_id) || jsonb_build_object('senha', v_senha);
END;
$$;

-- ── entrar_sala_custom ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.entrar_sala_custom(
  p_codigo TEXT,
  p_senha TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_count INT;
  v_count_a INT;
  v_count_b INT;
  v_time TEXT;
  v_ordem INT;
  v_codigo TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  v_codigo := upper(trim(p_codigo));

  SELECT * INTO v_sala FROM sala_custom
  WHERE codigo = v_codigo
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.status <> 'lobby' THEN RAISE EXCEPTION 'Esta sala não está aceitando jogadores'; END IF;

  IF v_sala.senha_hash <> extensions.crypt(trim(p_senha), v_sala.senha_hash) THEN
    RAISE EXCEPTION 'Senha incorreta';
  END IF;

  IF EXISTS (
    SELECT 1 FROM sala_custom_membros
    WHERE sala_id = v_sala.id AND profile_id = v_uid
  ) THEN
    RETURN sala_custom_payload(v_sala.id);
  END IF;

  SELECT count(*) INTO v_count FROM sala_custom_membros WHERE sala_id = v_sala.id;
  IF v_count >= v_sala.capacidade THEN
    RAISE EXCEPTION 'Sala cheia';
  END IF;

  SELECT count(*) FILTER (WHERE time_letra = 'A'),
         count(*) FILTER (WHERE time_letra = 'B')
  INTO v_count_a, v_count_b
  FROM sala_custom_membros WHERE sala_id = v_sala.id;

  -- Balanceia times (preenche o que tiver menos)
  IF v_count_a <= v_count_b THEN
    v_time := 'A';
  ELSE
    v_time := 'B';
  END IF;

  v_ordem := v_count + 1;

  INSERT INTO sala_custom_membros (sala_id, profile_id, time_letra, ordem_entrada)
  VALUES (v_sala.id, v_uid, v_time, v_ordem);

  RETURN sala_custom_payload(v_sala.id);
END;
$$;

-- ── sair_sala_custom ─────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.sair_sala_custom(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_count INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;

  IF v_sala.status = 'ativo' THEN
    UPDATE sala_custom SET status = 'cancelado', finalizada_em = now()
    WHERE id = p_sala_id;
    RETURN jsonb_build_object('ok', true, 'cancelado', true);
  END IF;

  IF v_sala.status <> 'lobby' THEN
    RAISE EXCEPTION 'Não é possível sair desta sala agora';
  END IF;

  DELETE FROM sala_custom_membros
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_sala.host_id = v_uid THEN
    UPDATE sala_custom SET status = 'cancelado', finalizada_em = now()
    WHERE id = p_sala_id;
    RETURN jsonb_build_object('ok', true, 'cancelado', true);
  END IF;

  SELECT count(*) INTO v_count FROM sala_custom_membros WHERE sala_id = p_sala_id;
  IF v_count = 0 THEN
    UPDATE sala_custom SET status = 'cancelado', finalizada_em = now()
    WHERE id = p_sala_id;
  END IF;

  RETURN jsonb_build_object('ok', true, 'cancelado', false);
END;
$$;

-- ── cancelar_sala_custom ─────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.cancelar_sala_custom(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.host_id <> v_uid THEN RAISE EXCEPTION 'Só o anfitrião pode cancelar'; END IF;
  IF v_sala.status NOT IN ('lobby', 'ativo') THEN
    RAISE EXCEPTION 'Sala já encerrada';
  END IF;

  UPDATE sala_custom SET status = 'cancelado', finalizada_em = now()
  WHERE id = p_sala_id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- ── iniciar_sala_custom ──────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.iniciar_sala_custom(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_count INT;
  q RECORD;
  v_ordem INT := 0;
  v_tempo INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.host_id <> v_uid THEN RAISE EXCEPTION 'Só o anfitrião pode iniciar'; END IF;
  IF v_sala.status <> 'lobby' THEN RAISE EXCEPTION 'Sala não está no lobby'; END IF;

  SELECT count(*) INTO v_count FROM sala_custom_membros WHERE sala_id = p_sala_id;
  IF v_count < v_sala.capacidade THEN
    RAISE EXCEPTION 'Aguarde todos os jogadores (% de %)', v_count, v_sala.capacidade;
  END IF;

  IF EXISTS (SELECT 1 FROM sala_custom_questoes WHERE sala_id = p_sala_id) THEN
    RAISE EXCEPTION 'Partida já iniciada';
  END IF;

  FOR q IN SELECT * FROM arena_questoes_por_trilha(v_sala.trilha_slug, 8) LOOP
    v_ordem := v_ordem + 1;
    v_tempo := arena_tempo_max_seg(q.dificuldade::text, q.tipo::text);
    INSERT INTO sala_custom_questoes (sala_id, ordem, questao_id, dificuldade, tempo_max_seg)
    VALUES (p_sala_id, v_ordem, q.id, q.dificuldade, v_tempo);
  END LOOP;

  IF v_ordem < 8 THEN
    RAISE EXCEPTION 'Não há perguntas suficientes para este assunto';
  END IF;

  UPDATE sala_custom SET status = 'ativo', iniciada_em = now()
  WHERE id = p_sala_id;

  RETURN sala_custom_payload(p_sala_id);
END;
$$;

-- ── obter_sala_custom ────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.obter_sala_custom(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF NOT sala_custom_sou_membro(p_sala_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  RETURN sala_custom_payload(p_sala_id);
END;
$$;

-- ── responder_sala_custom ────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.responder_sala_custom(
  p_sala_id UUID,
  p_ordem INT,
  p_alternativa_id UUID,
  p_tempo_ms INT,
  p_resposta_json JSONB DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_sq sala_custom_questoes%ROWTYPE;
  v_correta BOOLEAN;
  v_pontos INT;
  v_max_ms INT;
  v_tempo_validado INT;
  v_timeout BOOLEAN;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM sala_custom_membros WHERE sala_id = p_sala_id AND profile_id = v_uid
  ) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF v_sala.status <> 'ativo' THEN RAISE EXCEPTION 'Partida não está ativa'; END IF;

  IF EXISTS (
    SELECT 1 FROM sala_custom_respostas
    WHERE sala_id = p_sala_id AND profile_id = v_uid AND ordem = p_ordem
  ) THEN
    RAISE EXCEPTION 'Questão já respondida';
  END IF;

  SELECT * INTO v_sq FROM sala_custom_questoes
  WHERE sala_id = p_sala_id AND ordem = p_ordem;
  IF NOT FOUND THEN RAISE EXCEPTION 'Questão inválida'; END IF;

  v_max_ms := v_sq.tempo_max_seg * 1000;
  v_timeout := coalesce(p_resposta_json->>'timeout', 'false') = 'true';
  v_tempo_validado := least(greatest(coalesce(p_tempo_ms, 0), 0), v_max_ms + 2000);

  IF v_timeout THEN
    v_correta := false;
    v_pontos := 0;
  ELSE
    v_correta := questao_resposta_correta(v_sq.questao_id, p_alternativa_id, p_resposta_json);
    v_pontos := arena_calc_pontos(v_sq.dificuldade, v_tempo_validado, v_correta);
  END IF;

  INSERT INTO sala_custom_respostas (
    sala_id, profile_id, ordem, alternativa_id, correta, tempo_ms, pontos
  ) VALUES (
    p_sala_id, v_uid, p_ordem, p_alternativa_id, v_correta, v_tempo_validado, v_pontos
  );

  UPDATE sala_custom_membros
  SET pontos = pontos + v_pontos
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  RETURN jsonb_build_object(
    'correta', v_correta,
    'pontos', v_pontos,
    'tempo_ms', v_tempo_validado,
    'timeout', v_timeout,
    'explicacao', (SELECT explicacao FROM questoes WHERE id = v_sq.questao_id)
  );
END;
$$;

-- ── finalizar_sala_custom ────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.finalizar_sala_custom(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_membro sala_custom_membros%ROWTYPE;
  v_acertos INT;
  v_total INT;
  v_total_questoes INT;
  v_pontos_a INT;
  v_pontos_b INT;
  v_vencedor TEXT;
  v_todos_prontos BOOLEAN;
  v_ofensiva_contou BOOLEAN := false;
  v_membros JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;

  SELECT * INTO v_membro FROM sala_custom_membros
  WHERE sala_id = p_sala_id AND profile_id = v_uid;
  IF NOT FOUND THEN RAISE EXCEPTION 'Acesso negado'; END IF;

  SELECT count(*) INTO v_total_questoes FROM sala_custom_questoes WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM sala_custom_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  SELECT coalesce(sum(pontos) FILTER (WHERE time_letra = 'A'), 0),
         coalesce(sum(pontos) FILTER (WHERE time_letra = 'B'), 0)
  INTO v_pontos_a, v_pontos_b
  FROM sala_custom_membros WHERE sala_id = p_sala_id;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'profile_id', m.profile_id,
    'time', m.time_letra,
    'pronto', m.pronto,
    'pontos', m.pontos,
    'display_name', coalesce(nullif(trim(p.display_name), ''), p.username)
  ) ORDER BY m.ordem_entrada), '[]'::jsonb)
  INTO v_membros
  FROM sala_custom_membros m
  JOIN profiles p ON p.id = m.profile_id
  WHERE m.sala_id = p_sala_id;

  IF v_sala.status = 'finalizado' THEN
    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'aguardando', false,
      'vencedor_time', v_sala.vencedor_time,
      'empate', v_sala.vencedor_time IS NULL,
      'pontos_time_a', v_pontos_a,
      'pontos_time_b', v_pontos_b,
      'meus_pontos', v_membro.pontos,
      'meu_time', v_membro.time_letra,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_sala.vencedor_time IS NOT NULL AND v_sala.vencedor_time = v_membro.time_letra,
      'membros', v_membros,
      'ofensiva_contou', false
    );
  END IF;

  IF v_sala.status = 'cancelado' THEN
    RETURN jsonb_build_object(
      'cancelado', true,
      'aguardando', false,
      'membros', v_membros
    );
  END IF;

  v_ofensiva_contou := atualizar_streak(v_uid);

  UPDATE sala_custom_membros SET pronto = true
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  SELECT bool_and(pronto) INTO v_todos_prontos
  FROM sala_custom_membros WHERE sala_id = p_sala_id;

  SELECT * INTO v_membro FROM sala_custom_membros
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  SELECT coalesce(sum(pontos) FILTER (WHERE time_letra = 'A'), 0),
         coalesce(sum(pontos) FILTER (WHERE time_letra = 'B'), 0)
  INTO v_pontos_a, v_pontos_b
  FROM sala_custom_membros WHERE sala_id = p_sala_id;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'profile_id', m.profile_id,
    'time', m.time_letra,
    'pronto', m.pronto,
    'pontos', m.pontos,
    'display_name', coalesce(nullif(trim(p.display_name), ''), p.username)
  ) ORDER BY m.ordem_entrada), '[]'::jsonb)
  INTO v_membros
  FROM sala_custom_membros m
  JOIN profiles p ON p.id = m.profile_id
  WHERE m.sala_id = p_sala_id;

  IF NOT coalesce(v_todos_prontos, false) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'pontos_time_a', v_pontos_a,
      'pontos_time_b', v_pontos_b,
      'meus_pontos', v_membro.pontos,
      'meu_time', v_membro.time_letra,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'membros', v_membros,
      'ofensiva_contou', v_ofensiva_contou
    );
  END IF;

  v_vencedor := CASE
    WHEN v_pontos_a > v_pontos_b THEN 'A'
    WHEN v_pontos_b > v_pontos_a THEN 'B'
    ELSE NULL
  END;

  UPDATE sala_custom SET
    status = 'finalizado',
    finalizada_em = now(),
    vencedor_time = v_vencedor
  WHERE id = p_sala_id;

  RETURN jsonb_build_object(
    'aguardando', false,
    'vencedor_time', v_vencedor,
    'empate', v_vencedor IS NULL,
    'pontos_time_a', v_pontos_a,
    'pontos_time_b', v_pontos_b,
    'meus_pontos', v_membro.pontos,
    'meu_time', v_membro.time_letra,
    'acertos', v_acertos,
    'total', coalesce(nullif(v_total, 0), v_total_questoes),
    'sou_vencedor', v_vencedor IS NOT NULL AND v_vencedor = v_membro.time_letra,
    'membros', v_membros,
    'ofensiva_contou', v_ofensiva_contou
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.criar_sala_custom(TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.entrar_sala_custom(TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sair_sala_custom(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancelar_sala_custom(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.iniciar_sala_custom(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_sala_custom(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.responder_sala_custom(UUID, INT, UUID, INT, JSONB) TO authenticated;
GRANT EXECUTE ON FUNCTION public.finalizar_sala_custom(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.sala_custom_payload(UUID) TO authenticated;

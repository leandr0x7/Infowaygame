-- Sala personalizada: formato todos contra todos (ffa)
-- Entrada livre até a capacidade; host inicia com >= 2 jogadores; ranking individual.

ALTER TABLE public.sala_custom DROP CONSTRAINT IF EXISTS sala_custom_formato_check;
ALTER TABLE public.sala_custom
  ADD CONSTRAINT sala_custom_formato_check
  CHECK (formato IN ('1x1', '2x2', '3x3', 'ffa'));

ALTER TABLE public.sala_custom DROP CONSTRAINT IF EXISTS sala_custom_capacidade_check;
ALTER TABLE public.sala_custom
  ADD CONSTRAINT sala_custom_capacidade_check
  CHECK (capacidade IN (2, 4, 6, 20));

ALTER TABLE public.sala_custom
  ADD COLUMN IF NOT EXISTS vencedor_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL;

CREATE OR REPLACE FUNCTION public.sala_custom_capacidade(p_formato TEXT)
RETURNS INT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_formato
    WHEN '1x1' THEN 2
    WHEN '2x2' THEN 4
    WHEN '3x3' THEN 6
    WHEN 'ffa' THEN 20
    ELSE 2
  END;
$$;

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

  IF p_formato NOT IN ('1x1', '2x2', '3x3', 'ffa') THEN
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

  IF v_sala.formato = 'ffa' THEN
    v_time := 'A';
  ELSE
    SELECT count(*) FILTER (WHERE time_letra = 'A'),
           count(*) FILTER (WHERE time_letra = 'B')
    INTO v_count_a, v_count_b
    FROM sala_custom_membros WHERE sala_id = v_sala.id;

    IF v_count_a <= v_count_b THEN
      v_time := 'A';
    ELSE
      v_time := 'B';
    END IF;
  END IF;

  v_ordem := v_count + 1;

  INSERT INTO sala_custom_membros (sala_id, profile_id, time_letra, ordem_entrada)
  VALUES (v_sala.id, v_uid, v_time, v_ordem);

  RETURN sala_custom_payload(v_sala.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.trocar_time_sala_custom(
  p_sala_id UUID,
  p_time TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala sala_custom%ROWTYPE;
  v_membro sala_custom_membros%ROWTYPE;
  v_por_time INT;
  v_count_destino INT;
  v_time TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  v_time := upper(trim(p_time));
  IF v_time NOT IN ('A', 'B') THEN
    RAISE EXCEPTION 'Time inválido';
  END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.formato = 'ffa' THEN
    RAISE EXCEPTION 'Neste modo não há times';
  END IF;
  IF v_sala.status <> 'lobby' THEN
    RAISE EXCEPTION 'Só é possível trocar de time no lobby';
  END IF;

  SELECT * INTO v_membro FROM sala_custom_membros
  WHERE sala_id = p_sala_id AND profile_id = v_uid
  FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Você não está nesta sala'; END IF;

  IF v_membro.time_letra = v_time THEN
    RETURN sala_custom_payload(p_sala_id);
  END IF;

  v_por_time := v_sala.capacidade / 2;

  SELECT count(*) INTO v_count_destino
  FROM sala_custom_membros
  WHERE sala_id = p_sala_id AND time_letra = v_time;

  IF v_count_destino >= v_por_time THEN
    RAISE EXCEPTION 'Time % está cheio', v_time;
  END IF;

  UPDATE sala_custom_membros
  SET time_letra = v_time
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  RETURN sala_custom_payload(p_sala_id);
END;
$$;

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
  v_min INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;
  IF v_sala.host_id <> v_uid THEN RAISE EXCEPTION 'Só o anfitrião pode iniciar'; END IF;
  IF v_sala.status <> 'lobby' THEN RAISE EXCEPTION 'Sala não está no lobby'; END IF;

  SELECT count(*) INTO v_count FROM sala_custom_membros WHERE sala_id = p_sala_id;

  IF v_sala.formato = 'ffa' THEN
    v_min := 2;
    IF v_count < v_min THEN
      RAISE EXCEPTION 'Precisa de pelo menos % jogadores para iniciar', v_min;
    END IF;
  ELSE
    IF v_count < v_sala.capacidade THEN
      RAISE EXCEPTION 'Aguarde todos os jogadores (% de %)', v_count, v_sala.capacidade;
    END IF;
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
  v_todos_prontos BOOLEAN;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;

  -- FFA em andamento: jogador sai sem cancelar a sala para os outros
  IF v_sala.status = 'ativo' AND v_sala.formato = 'ffa' THEN
    UPDATE sala_custom_membros
    SET pronto = true
    WHERE sala_id = p_sala_id AND profile_id = v_uid;

    SELECT bool_and(pronto) INTO v_todos_prontos
    FROM sala_custom_membros WHERE sala_id = p_sala_id;

    IF coalesce(v_todos_prontos, false) THEN
      -- Deixa finalizar_sala_custom fechar o ranking se alguém chamar;
      -- se todos saíram/prontos, marca finalizado com vencedor por pontos.
      UPDATE sala_custom s SET
        status = 'finalizado',
        finalizada_em = now(),
        vencedor_profile_id = (
          SELECT m.profile_id
          FROM sala_custom_membros m
          WHERE m.sala_id = p_sala_id
          ORDER BY m.pontos DESC, m.ordem_entrada ASC
          LIMIT 1
        ),
        vencedor_time = NULL
      WHERE s.id = p_sala_id
        AND s.status = 'ativo';
    END IF;

    RETURN jsonb_build_object('ok', true, 'cancelado', false, 'saiu_partida', true);
  END IF;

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
  v_vencedor_id UUID;
  v_top_pontos INT;
  v_empate_ffa BOOLEAN;
  v_todos_prontos BOOLEAN;
  v_ofensiva_contou BOOLEAN := false;
  v_membros JSONB;
  v_eh_ffa BOOLEAN;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM sala_custom WHERE id = p_sala_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sala não encontrada'; END IF;

  v_eh_ffa := v_sala.formato = 'ffa';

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
    'ordem_entrada', m.ordem_entrada,
    'display_name', coalesce(nullif(trim(p.display_name), ''), p.username),
    'username', p.username,
    'avatar_url', p.avatar_url
  ) ORDER BY
    CASE WHEN v_eh_ffa THEN m.pontos ELSE 0 END DESC,
    m.ordem_entrada
  ), '[]'::jsonb)
  INTO v_membros
  FROM sala_custom_membros m
  JOIN profiles p ON p.id = m.profile_id
  WHERE m.sala_id = p_sala_id;

  IF v_sala.status = 'finalizado' THEN
    IF v_eh_ffa THEN
      RETURN jsonb_build_object(
        'ja_finalizado', true,
        'aguardando', false,
        'modo', 'ffa',
        'formato', v_sala.formato,
        'vencedor_time', NULL,
        'vencedor_profile_id', v_sala.vencedor_profile_id,
        'empate', v_sala.vencedor_profile_id IS NULL,
        'pontos_time_a', 0,
        'pontos_time_b', 0,
        'meus_pontos', v_membro.pontos,
        'meu_time', v_membro.time_letra,
        'acertos', v_acertos,
        'total', coalesce(nullif(v_total, 0), v_total_questoes),
        'sou_vencedor', v_sala.vencedor_profile_id IS NOT NULL
          AND v_sala.vencedor_profile_id = v_uid,
        'membros', v_membros,
        'ofensiva_contou', false
      );
    END IF;

    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'aguardando', false,
      'modo', 'times',
      'formato', v_sala.formato,
      'vencedor_time', v_sala.vencedor_time,
      'vencedor_profile_id', NULL,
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
      'modo', CASE WHEN v_eh_ffa THEN 'ffa' ELSE 'times' END,
      'formato', v_sala.formato,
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
    'ordem_entrada', m.ordem_entrada,
    'display_name', coalesce(nullif(trim(p.display_name), ''), p.username),
    'username', p.username,
    'avatar_url', p.avatar_url
  ) ORDER BY
    CASE WHEN v_eh_ffa THEN m.pontos ELSE 0 END DESC,
    m.ordem_entrada
  ), '[]'::jsonb)
  INTO v_membros
  FROM sala_custom_membros m
  JOIN profiles p ON p.id = m.profile_id
  WHERE m.sala_id = p_sala_id;

  IF NOT coalesce(v_todos_prontos, false) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'modo', CASE WHEN v_eh_ffa THEN 'ffa' ELSE 'times' END,
      'formato', v_sala.formato,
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

  IF v_eh_ffa THEN
    SELECT max(pontos) INTO v_top_pontos
    FROM sala_custom_membros WHERE sala_id = p_sala_id;

    SELECT count(*) > 1 INTO v_empate_ffa
    FROM sala_custom_membros
    WHERE sala_id = p_sala_id AND pontos = v_top_pontos;

    IF v_empate_ffa THEN
      v_vencedor_id := NULL;
    ELSE
      SELECT profile_id INTO v_vencedor_id
      FROM sala_custom_membros
      WHERE sala_id = p_sala_id
      ORDER BY pontos DESC, ordem_entrada ASC
      LIMIT 1;
    END IF;

    UPDATE sala_custom SET
      status = 'finalizado',
      finalizada_em = now(),
      vencedor_time = NULL,
      vencedor_profile_id = v_vencedor_id
    WHERE id = p_sala_id;

    RETURN jsonb_build_object(
      'aguardando', false,
      'modo', 'ffa',
      'formato', v_sala.formato,
      'vencedor_time', NULL,
      'vencedor_profile_id', v_vencedor_id,
      'empate', v_vencedor_id IS NULL,
      'pontos_time_a', 0,
      'pontos_time_b', 0,
      'meus_pontos', v_membro.pontos,
      'meu_time', v_membro.time_letra,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_vencedor_id IS NOT NULL AND v_vencedor_id = v_uid,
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
    vencedor_time = v_vencedor,
    vencedor_profile_id = NULL
  WHERE id = p_sala_id;

  RETURN jsonb_build_object(
    'aguardando', false,
    'modo', 'times',
    'formato', v_sala.formato,
    'vencedor_time', v_vencedor,
    'vencedor_profile_id', NULL,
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

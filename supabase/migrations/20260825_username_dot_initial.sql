-- Username com ponto + inicial do próximo nome (ex.: joaopedro.s)
-- Substitui sufixo numérico (joaopedro2) na alocação no app.

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS username_format;

ALTER TABLE public.profiles
  ADD CONSTRAINT username_format CHECK (
    char_length(username) BETWEEN 1 AND 20
    AND username ~ '^[a-z0-9_.]+$'
    AND username !~ '^\.'
    AND username !~ '\.$'
    AND username !~ '\.\.'
    AND (
      username !~ '\.'
      OR username ~ '^[a-z0-9_]+\.[a-z0-9_]+$'
    )
  );

CREATE OR REPLACE FUNCTION public.painel_atualizar_aluno(
  p_profile_id uuid,
  p_display_name text DEFAULT NULL,
  p_nome_completo text DEFAULT NULL,
  p_professor_nome text DEFAULT NULL,
  p_dia_semana text DEFAULT NULL,
  p_turno text DEFAULT NULL,
  p_username text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_turma uuid;
  v_before jsonb;
  v_username text;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM profiles WHERE id = p_profile_id AND role = 'student'
  ) THEN
    RAISE EXCEPTION 'Aluno não encontrado';
  END IF;

  IF p_username IS NOT NULL THEN
    v_username := lower(trim(regexp_replace(p_username, '^@+', '')));
    IF v_username IS NULL OR v_username = '' THEN
      RAISE EXCEPTION 'Username não pode ficar vazio';
    END IF;
    IF char_length(v_username) > 20
      OR v_username !~ '^[a-z0-9_.]+$'
      OR v_username ~ '^\.'
      OR v_username ~ '\.$'
      OR v_username ~ '\.\.'
    THEN
      RAISE EXCEPTION 'Username inválido (ex.: joaopedro ou joaopedro.s)';
    END IF;
    IF NOT public.username_disponivel(v_username, p_profile_id) THEN
      RAISE EXCEPTION 'Este @ já está em uso';
    END IF;
  END IF;

  SELECT to_jsonb(p) INTO v_before
  FROM profiles p WHERE p.id = p_profile_id;

  IF p_professor_nome IS NOT NULL AND p_dia_semana IS NOT NULL AND p_turno IS NOT NULL THEN
    v_turma := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
    UPDATE profiles SET
      display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
      nome_completo = coalesce(nullif(trim(p_nome_completo), ''), nome_completo),
      professor_nome = p_professor_nome,
      dia_semana = p_dia_semana,
      turno = p_turno,
      turma_id = v_turma,
      username = coalesce(v_username, username)
    WHERE id = p_profile_id;
  ELSE
    UPDATE profiles SET
      display_name = coalesce(nullif(trim(p_display_name), ''), display_name),
      nome_completo = coalesce(nullif(trim(p_nome_completo), ''), nome_completo),
      username = coalesce(v_username, username)
    WHERE id = p_profile_id;
  END IF;

  PERFORM painel_audit(
    'atualizar_aluno',
    'profile',
    p_profile_id::text,
    jsonb_build_object('antes', v_before, 'username', v_username)
  );

  RETURN (
    SELECT to_jsonb(p) FROM profiles p WHERE p.id = p_profile_id
  );
END;
$$;

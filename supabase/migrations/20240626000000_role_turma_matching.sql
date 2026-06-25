-- Role no cadastro + matching normalizado de turma + curso no perfil

-- ---------------------------------------------------------------------------
-- Perfil: curso espelhado da turma
-- ---------------------------------------------------------------------------
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS curso TEXT;

-- ---------------------------------------------------------------------------
-- Normalização (acento-insensível, trim, lowercase)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION normalize_turma_field(p_value TEXT)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT lower(
    trim(
      translate(
        coalesce(p_value, ''),
        'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
        'aaaaaeeeeiiiiooooouuuucnAAAAAEEEEIIIIOOOOOUUUUCN'
      )
    )
  );
$$;

-- ---------------------------------------------------------------------------
-- Busca turma por professor + dia + turno (comparação normalizada)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION find_turma_by_normalized_fields(
  p_professor_nome TEXT,
  p_dia_semana TEXT,
  p_turno TEXT
)
RETURNS turmas
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT t.*
  FROM turmas t
  WHERE normalize_turma_field(t.professor_nome) = normalize_turma_field(p_professor_nome)
    AND normalize_turma_field(t.dia_semana) = normalize_turma_field(p_dia_semana)
    AND normalize_turma_field(t.turno) = normalize_turma_field(p_turno)
  ORDER BY t.created_at
  LIMIT 1;
$$;

-- ---------------------------------------------------------------------------
-- Trigger: role vinda do metadata (teacher / student)
-- ---------------------------------------------------------------------------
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

  INSERT INTO profiles (id, username, display_name, role)
  VALUES (
    NEW.id,
    final_username,
    coalesce(NEW.raw_user_meta_data->>'display_name', final_username),
    v_role
  );

  INSERT INTO streaks (profile_id) VALUES (NEW.id);

  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- RPC: resgatar código — aceita turma_id OU campos normalizados
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION resgatar_codigo_convite(
  p_code TEXT,
  p_turma_id UUID DEFAULT NULL,
  p_professor_nome TEXT DEFAULT NULL,
  p_dia_semana TEXT DEFAULT NULL,
  p_turno TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_turma_id UUID;
  v_invite_id UUID;
  v_universal BOOLEAN;
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  SELECT ic.id, ic.turma_id, ic.universal
  INTO v_invite_id, v_turma_id, v_universal
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_invite_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  IF v_universal THEN
    IF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
    ELSIF p_professor_nome IS NOT NULL AND p_dia_semana IS NOT NULL AND p_turno IS NOT NULL THEN
      SELECT * INTO v_turma
      FROM find_turma_by_normalized_fields(p_professor_nome, p_dia_semana, p_turno);
    END IF;

    IF v_turma.id IS NULL THEN
      RETURN jsonb_build_object('success', false, 'error', 'Turma não encontrada — verifique professor, dia e horário');
    END IF;

    v_turma_id := v_turma.id;
  ELSIF v_turma_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código sem turma vinculada');
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
  END IF;

  UPDATE profiles
  SET
    turma_id = v_turma_id,
    dia_semana = v_turma.dia_semana,
    turno = v_turma.turno,
    professor_nome = v_turma.professor_nome,
    curso = v_turma.curso
  WHERE id = auth.uid();

  UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;

  PERFORM inicializar_progresso_aluno(auth.uid());

  RETURN jsonb_build_object('success', true, 'turma_id', v_turma_id);
END;
$$;

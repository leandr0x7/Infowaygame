-- Professor/admin altera o próprio nome no perfil.
-- Atualiza display_name + nome_completo e o professor_nome das turmas/alunos
-- ligados a esse nome, para não perder a turma.

CREATE OR REPLACE FUNCTION public.atualizar_meu_nome(p_nome text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_role text;
  v_antes text;
  v_depois text;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Só professor ou admin pode alterar o nome';
  END IF;

  v_depois := trim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g'));
  IF length(v_depois) < 2 THEN
    RAISE EXCEPTION 'Nome muito curto';
  END IF;
  IF length(v_depois) > 40 THEN
    RAISE EXCEPTION 'Nome muito longo';
  END IF;

  SELECT role, display_name INTO v_role, v_antes
  FROM profiles
  WHERE id = v_uid
  FOR UPDATE;

  IF v_role IS NULL OR v_role NOT IN ('teacher', 'admin') THEN
    RAISE EXCEPTION 'Só professor ou admin pode alterar o nome';
  END IF;

  UPDATE profiles
  SET
    display_name = v_depois,
    nome_completo = v_depois
  WHERE id = v_uid;

  IF v_antes IS NOT NULL
     AND trim(v_antes) <> ''
     AND public.normalize_turma_field(v_antes) IS DISTINCT FROM public.normalize_turma_field(v_depois)
  THEN
    UPDATE turmas
    SET professor_nome = v_depois
    WHERE public.normalize_turma_field(professor_nome) = public.normalize_turma_field(v_antes)
      AND (professor_id = v_uid OR professor_id IS NULL);

    UPDATE profiles
    SET professor_nome = v_depois
    WHERE role = 'student'
      AND public.normalize_turma_field(professor_nome) = public.normalize_turma_field(v_antes);
  END IF;

  RETURN jsonb_build_object(
    'display_name', v_depois,
    'nome_completo', v_depois
  );
END;
$$;

REVOKE ALL ON FUNCTION public.atualizar_meu_nome(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.atualizar_meu_nome(text) TO authenticated;

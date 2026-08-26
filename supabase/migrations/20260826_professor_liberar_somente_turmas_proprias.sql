-- Só turmas cujo professor_nome bate com o display_name do usuário logado
-- (sem listar/alterar turmas de outros professores, inclusive para painel_dev)

CREATE OR REPLACE FUNCTION public.professor_pode_gerir_turma(p_turma_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_nome TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN false;
  END IF;

  IF NOT (public.is_teacher_or_admin() OR public.is_painel_dev()) THEN
    RETURN false;
  END IF;

  SELECT display_name INTO v_nome FROM profiles WHERE id = v_uid;
  IF v_nome IS NULL OR trim(v_nome) = '' THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM turmas t
    WHERE t.id = p_turma_id
      AND normalize_turma_field(t.professor_nome) = normalize_turma_field(v_nome)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.professor_listar_minhas_turmas()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
  v_nome TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  IF NOT (public.is_teacher_or_admin() OR public.is_painel_dev()) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT display_name INTO v_nome FROM profiles WHERE id = v_uid;
  IF v_nome IS NULL OR trim(v_nome) = '' THEN
    RETURN '[]'::jsonb;
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.dia_semana, x.turno)
    FROM (
      SELECT
        tu.id,
        tu.professor_nome,
        tu.dia_semana,
        tu.turno,
        (SELECT count(*)::int FROM profiles p WHERE p.turma_id = tu.id AND p.role = 'student') AS alunos
      FROM turmas tu
      WHERE normalize_turma_field(tu.professor_nome) = normalize_turma_field(v_nome)
    ) x
  ), '[]'::jsonb);
END;
$$;

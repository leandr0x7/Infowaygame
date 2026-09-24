-- Aluno só troca o nome com token. Professor/admin continuam livres.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tokens_troca_nome INTEGER NOT NULL DEFAULT 0
    CHECK (tokens_troca_nome >= 0);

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
  v_tokens integer;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  v_depois := trim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g'));
  IF length(v_depois) < 2 THEN
    RAISE EXCEPTION 'Nome muito curto';
  END IF;
  IF length(v_depois) > 40 THEN
    RAISE EXCEPTION 'Nome muito longo';
  END IF;

  SELECT role, display_name, coalesce(tokens_troca_nome, 0)
  INTO v_role, v_antes, v_tokens
  FROM profiles
  WHERE id = v_uid
  FOR UPDATE;

  IF v_role IS NULL THEN
    RAISE EXCEPTION 'Perfil não encontrado';
  END IF;

  IF v_role IN ('teacher', 'admin') THEN
    NULL;
  ELSIF v_role = 'student' THEN
    IF v_tokens < 1 THEN
      RAISE EXCEPTION 'Você precisa de um token de troca de nome';
    END IF;
  ELSE
    RAISE EXCEPTION 'Só professor, admin ou aluno com token pode alterar o nome';
  END IF;

  UPDATE profiles
  SET
    display_name = v_depois,
    nome_completo = v_depois,
    tokens_troca_nome = CASE
      WHEN v_role = 'student' THEN greatest(0, v_tokens - 1)
      ELSE tokens_troca_nome
    END
  WHERE id = v_uid;

  IF v_role IN ('teacher', 'admin')
     AND v_antes IS NOT NULL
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
    'nome_completo', v_depois,
    'tokens_troca_nome', CASE
      WHEN v_role = 'student' THEN greatest(0, v_tokens - 1)
      ELSE v_tokens
    END
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.atualizar_meu_nome(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.profiles_proteger_troca_nome()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.tokens_troca_nome IS DISTINCT FROM OLD.tokens_troca_nome THEN
    IF NEW.tokens_troca_nome = OLD.tokens_troca_nome - 1
       AND NEW.display_name IS DISTINCT FROM OLD.display_name THEN
      NULL;
    ELSIF NEW.tokens_troca_nome > OLD.tokens_troca_nome
       AND (public.is_teacher_or_admin() OR public.is_painel_dev()) THEN
      NULL;
    ELSIF public.is_teacher_or_admin() OR public.is_painel_dev() THEN
      NULL;
    ELSE
      RAISE EXCEPTION 'Tokens de troca de nome só mudam com o token ou pelo painel';
    END IF;
  END IF;

  IF OLD.role = 'student'
     AND (
       NEW.display_name IS DISTINCT FROM OLD.display_name
       OR NEW.nome_completo IS DISTINCT FROM OLD.nome_completo
     )
     AND NOT (
       NEW.tokens_troca_nome = OLD.tokens_troca_nome - 1
       AND OLD.tokens_troca_nome >= 1
     )
     AND NOT (public.is_teacher_or_admin() OR public.is_painel_dev())
  THEN
    RAISE EXCEPTION 'Você precisa de um token de troca de nome';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_proteger_troca_nome ON public.profiles;
CREATE TRIGGER trg_profiles_proteger_troca_nome
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.profiles_proteger_troca_nome();

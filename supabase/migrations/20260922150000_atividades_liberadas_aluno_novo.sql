-- Quem entra na turma depois herda o recorte "Liberar até a aula":
-- atividades já liberadas e marcadas como entregues.

ALTER TABLE public.turmas
  ADD COLUMN IF NOT EXISTS atividades_marcadas_ate INT;

COMMENT ON COLUMN public.turmas.atividades_marcadas_ate IS
  'ordem_global máxima marcada pelo professor (Liberar até a aula). Alunos novos da turma herdam.';

UPDATE public.turmas t
SET atividades_marcadas_ate = s.max_ord
FROM (
  SELECT (ar.respostas_json->>'turma_id')::uuid AS turma_id,
         MAX((ar.respostas_json->>'ordem_global_max')::int) AS max_ord
  FROM public.atividade_respostas ar
  WHERE ar.respostas_json->>'origem' = 'professor'
    AND ar.respostas_json->>'turma_id' ~ '^[0-9a-fA-F-]{36}$'
    AND ar.respostas_json->>'ordem_global_max' ~ '^[0-9]+$'
  GROUP BY 1
) s
WHERE t.id = s.turma_id
  AND (t.atividades_marcadas_ate IS NULL OR t.atividades_marcadas_ate < s.max_ord);

CREATE OR REPLACE FUNCTION public.aplicar_atividades_liberadas_da_turma(p_profile_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_turma uuid;
  v_ate int;
  v_role text;
  v_aid uuid;
  v_por uuid;
BEGIN
  SELECT turma_id, role::text INTO v_turma, v_role
  FROM profiles
  WHERE id = p_profile_id;

  IF v_turma IS NULL OR v_role IS DISTINCT FROM 'student' THEN
    RETURN;
  END IF;

  SELECT atividades_marcadas_ate INTO v_ate
  FROM turmas
  WHERE id = v_turma;

  IF v_ate IS NULL THEN
    RETURN;
  END IF;

  PERFORM set_config('infoplay.aplicar_atividades_turma', '1', true);

  SELECT al.liberado_por INTO v_por
  FROM atividade_liberacoes al
  WHERE al.turma_id = v_turma
  LIMIT 1;

  IF v_por IS NULL THEN
    SELECT p.id INTO v_por
    FROM profiles p
    JOIN turmas t ON normalize_turma_field(t.professor_nome) = normalize_turma_field(p.display_name)
    WHERE t.id = v_turma
      AND p.role IN ('teacher', 'admin')
    LIMIT 1;
  END IF;

  IF v_por IS NULL THEN
    v_por := p_profile_id;
  END IF;

  FOR v_aid IN
    SELECT id
    FROM atividades
    WHERE ordem_global IS NOT NULL
      AND ordem_global <= v_ate
  LOOP
    INSERT INTO atividade_liberacoes (atividade_id, turma_id, profile_id, liberado_por)
    SELECT v_aid, v_turma, NULL, v_por
    WHERE NOT EXISTS (
      SELECT 1
      FROM atividade_liberacoes
      WHERE atividade_id = v_aid
        AND turma_id = v_turma
    );

    INSERT INTO atividade_respostas (profile_id, atividade_id, respostas_json, concluida_em)
    SELECT
      p_profile_id,
      v_aid,
      jsonb_build_object(
        'origem', 'professor',
        'motivo', 'turma_liberada_aluno_novo',
        'turma_id', v_turma,
        'ordem_global_max', v_ate
      ),
      now()
    WHERE NOT EXISTS (
      SELECT 1
      FROM atividade_respostas
      WHERE profile_id = p_profile_id
        AND atividade_id = v_aid
    );
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_aplicar_atividades_liberadas_turma()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.role::text = 'student' AND NEW.turma_id IS NOT NULL THEN
    IF TG_OP = 'INSERT' OR OLD.turma_id IS DISTINCT FROM NEW.turma_id THEN
      PERFORM public.aplicar_atividades_liberadas_da_turma(NEW.id);
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_aplicar_atividades_liberadas_turma ON public.profiles;
CREATE TRIGGER trg_aplicar_atividades_liberadas_turma
  AFTER INSERT OR UPDATE OF turma_id, role
  ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_aplicar_atividades_liberadas_turma();

CREATE OR REPLACE FUNCTION public.trg_atividade_resposta_intervalo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RETURN NEW;
  END IF;

  IF current_setting('infoplay.aplicar_atividades_turma', true) = '1' THEN
    RETURN NEW;
  END IF;

  IF NEW.profile_id IS DISTINCT FROM auth.uid()
     AND NOT public.is_teacher_or_admin()
     AND NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Não autorizado a responder por outro aluno';
  END IF;

  IF NOT public.atividade_esta_liberada(NEW.profile_id, NEW.atividade_id)
     AND NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Atividade ainda não liberada (aguarde o intervalo de 3 dias)';
  END IF;

  RETURN NEW;
END;
$function$;

DO $$
DECLARE
  def text;
  old_bit text := $old$
  SELECT coalesce(array_agg(id), ARRAY[]::uuid[])
  INTO v_alunos
  FROM profiles
  WHERE turma_id = p_turma_id AND role = 'student';
$old$;
  new_bit text := $new$
  SELECT coalesce(array_agg(id), ARRAY[]::uuid[])
  INTO v_alunos
  FROM profiles
  WHERE turma_id = p_turma_id AND role = 'student';

  UPDATE public.turmas
  SET atividades_marcadas_ate = GREATEST(coalesce(atividades_marcadas_ate, 0), p_ordem_global_max)
  WHERE id = p_turma_id;
$new$;
BEGIN
  def := pg_get_functiondef(
    'public.professor_liberar_e_marcar_ate_aula(uuid, integer, text)'::regprocedure
  );
  IF position(old_bit in def) > 0 THEN
    EXECUTE replace(def, old_bit, new_bit);
  ELSIF def LIKE '%atividades_marcadas_ate%' THEN
    NULL;
  ELSE
    RAISE EXCEPTION 'Não achei o bloco para gravar atividades_marcadas_ate';
  END IF;
END
$$;

-- Alunos que já estão na turma e ainda não tinham o recorte.
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT p.id
    FROM profiles p
    JOIN turmas t ON t.id = p.turma_id
    WHERE p.role = 'student'
      AND t.atividades_marcadas_ate IS NOT NULL
  LOOP
    PERFORM public.aplicar_atividades_liberadas_da_turma(r.id);
  END LOOP;
END
$$;

REVOKE ALL ON FUNCTION public.aplicar_atividades_liberadas_da_turma(uuid) FROM PUBLIC;

-- Professor e admin jogam a Competição sem o teto de 3 rodadas por dia.
-- Alunos continuam com o limite.

DO $$
DECLARE
  def text;
  old_bit text := $old$
  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 3 THEN
    RAISE EXCEPTION 'Limite diário de 3 rodadas competitivas atingido';
  END IF;
$old$;
  new_bit text := $new$
  v_hoje := arena_partidas_hoje_count(v_uid);
  IF v_hoje >= 3 AND NOT public.is_teacher_or_admin() THEN
    RAISE EXCEPTION 'Limite diário de 3 rodadas competitivas atingido';
  END IF;
$new$;
BEGIN
  def := pg_get_functiondef('public.iniciar_arena_competitiva()'::regprocedure);
  IF position(old_bit in def) > 0 THEN
    EXECUTE replace(def, old_bit, new_bit);
  ELSIF def LIKE '%AND NOT public.is_teacher_or_admin()%' THEN
    NULL;
  ELSE
    RAISE EXCEPTION 'Não achei o bloco de limite diário em iniciar_arena_competitiva';
  END IF;
END
$$;

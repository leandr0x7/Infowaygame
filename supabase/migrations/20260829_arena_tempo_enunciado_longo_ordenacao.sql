-- Tempo Arena: ordenação = 40s; enunciados com mais de 3 linhas = 40s.

CREATE OR REPLACE FUNCTION public.arena_enunciado_linhas(p_enunciado text)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT greatest(
    coalesce(
      array_length(
        regexp_split_to_array(trim(coalesce(p_enunciado, '')), E'\\r?\\n'),
        1
      ),
      1
    ),
    -- Soft-wrap aproximado (mobile ~48 chars/linha no enunciado)
    greatest(1, ceil(length(coalesce(p_enunciado, ''))::numeric / 48.0)::int)
  );
$$;

CREATE OR REPLACE FUNCTION public.arena_enunciado_e_grande(p_enunciado text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT public.arena_enunciado_linhas(p_enunciado) > 3;
$$;

CREATE OR REPLACE FUNCTION public.arena_tempo_max_seg(
  p_dificuldade text,
  p_tipo text DEFAULT NULL,
  p_enunciado text DEFAULT NULL
)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN p_tipo = 'ordenacao_blocos' THEN 40
    WHEN public.arena_enunciado_e_grande(p_enunciado) THEN 40
    WHEN p_tipo = 'multipla_selecao' THEN 32
    WHEN p_dificuldade = 'avancado' THEN 30
    ELSE 25
  END;
$$;

GRANT EXECUTE ON FUNCTION public.arena_enunciado_linhas(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_enunciado_e_grande(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.arena_tempo_max_seg(text, text, text) TO authenticated;

-- Passa enunciado nos sorteios para aplicar a regra de enunciado longo
DO $$
DECLARE
  def text;
BEGIN
  def := pg_get_functiondef('public.iniciar_arena_competitiva()'::regprocedure);
  def := replace(
    def,
    'arena_tempo_max_seg(v_q.dificuldade::text, v_q.tipo::text)',
    'arena_tempo_max_seg(v_q.dificuldade::text, v_q.tipo::text, v_q.enunciado)'
  );
  EXECUTE def;

  def := pg_get_functiondef(
    (SELECT p.oid FROM pg_proc p
     JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.proname = 'criar_duelo'
     ORDER BY p.oid DESC LIMIT 1)::regprocedure
  );
  def := replace(
    def,
    'arena_tempo_max_seg(q.dificuldade::text, q.tipo::text)',
    'arena_tempo_max_seg(q.dificuldade::text, q.tipo::text, q.enunciado)'
  );
  EXECUTE def;

  def := pg_get_functiondef('public.iniciar_sala_custom(uuid)'::regprocedure);
  def := replace(
    def,
    'arena_tempo_max_seg(q.dificuldade::text, q.tipo::text)',
    'arena_tempo_max_seg(q.dificuldade::text, q.tipo::text, q.enunciado)'
  );
  EXECUTE def;
END $$;

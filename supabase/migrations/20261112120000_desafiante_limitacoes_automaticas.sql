-- Limitações automáticas para QUALQUER Desafiante (20 partidas/dia + pontuação reduzida).
-- Jogador oculto do ranking também é avaliado: calcula a posição dele entre os alunos visíveis + ele mesmo.

CREATE OR REPLACE FUNCTION public.arena_eh_desafiante(p_profile_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_temp_id uuid;
  v_role text;
  v_pa int;
  v_pos_aluno int;
BEGIN
  SELECT id INTO v_temp_id FROM arena_temporadas WHERE ativa = true ORDER BY inicio DESC LIMIT 1;
  IF v_temp_id IS NULL THEN RETURN false; END IF;

  SELECT p.role::text, greatest(0, coalesce(ar.pontos_temporada, 0))
  INTO v_role, v_pa
  FROM profiles p
  LEFT JOIN arena_ranking ar ON ar.profile_id = p.id AND ar.temporada_id = v_temp_id
  WHERE p.id = p_profile_id;

  IF v_role IS DISTINCT FROM 'student' OR v_pa < 2100 THEN RETURN false; END IF;

  SELECT x.apos INTO v_pos_aluno
  FROM (
    SELECT g.id AS pid, row_number() OVER (
      ORDER BY greatest(0, coalesce(gar.pontos_temporada, 0)) DESC,
        coalesce(gar.tempo_total_melhor_ms, 999999999) ASC,
        coalesce(gar.melhor_rodada_pontos, 0) DESC,
        g.display_name ASC
    )::int AS apos
    FROM profiles g
    LEFT JOIN arena_ranking gar ON gar.profile_id = g.id AND gar.temporada_id = v_temp_id
    WHERE g.role = 'student' AND (NOT g.ranking_oculto OR g.id = p_profile_id)
  ) x
  WHERE x.pid = p_profile_id;

  RETURN public.arena_patente_slug(
    v_pa,
    coalesce(public.obter_posicao_ranking_arena(p_profile_id), 9999),
    public.arena_lendario_ativo(),
    v_pos_aluno,
    v_role,
    public.arena_lendario_eh_aluno()
  ) = 'desafiante';
END;
$function$;

-- Pontuação reduzida: dificuldade alta marcada no painel OU patente Desafiante.
CREATE OR REPLACE FUNCTION public.arena_dificuldade_alta_ativa(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT coalesce((
    SELECT p.arena_dificuldade = 'alto'
      AND (
        p.arena_dificuldade_alto_pa IS NULL
        OR coalesce((
          SELECT ar.pontos_temporada
          FROM arena_ranking ar
          JOIN arena_temporadas t ON t.id = ar.temporada_id AND t.ativa = true
          WHERE ar.profile_id = p.id
        ), 0) >= p.arena_dificuldade_alto_pa
      )
    FROM profiles p
    WHERE p.id = p_profile_id
  ), false) OR public.arena_eh_desafiante(p_profile_id);
$function$;

REVOKE EXECUTE ON FUNCTION public.arena_eh_desafiante(uuid), public.arena_dificuldade_alta_ativa(uuid) FROM PUBLIC, anon, authenticated;

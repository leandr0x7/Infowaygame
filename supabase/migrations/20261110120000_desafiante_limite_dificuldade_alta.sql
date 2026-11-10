-- 1) Desafiante: no máximo 20 rodadas ranqueadas por dia (demais patentes seguem sem limite).
-- 2) Nível de dificuldade "alto" por jogador (definido no painel): acertos valem metade dos pontos.
--    Pode valer sempre ou só a partir de X PA na temporada. Penalidade de erro não muda.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS arena_dificuldade text NOT NULL DEFAULT 'normal',
  ADD COLUMN IF NOT EXISTS arena_dificuldade_alto_pa integer;

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_arena_dificuldade_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_arena_dificuldade_check
  CHECK (arena_dificuldade IN ('normal', 'alto'));
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_arena_dificuldade_alto_pa_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_arena_dificuldade_alto_pa_check
  CHECK (arena_dificuldade_alto_pa IS NULL OR arena_dificuldade_alto_pa >= 0);

COMMENT ON COLUMN public.profiles.arena_dificuldade IS
  'Ranqueada: normal | alto (acertos valem metade). Definido no painel.';
COMMENT ON COLUMN public.profiles.arena_dificuldade_alto_pa IS
  'Se preenchido, o nível alto só vale quando o PA da temporada chega a este valor.';

-- Dificuldade alta valendo agora?
CREATE OR REPLACE FUNCTION public.arena_dificuldade_alta_ativa(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
  ), false);
$$;

-- É Desafiante agora? (mesma regra da patente: aluno, 2.100+ PA, 1º–3º aluno; 2º–4º se o Lendário for aluno)
CREATE OR REPLACE FUNCTION public.arena_eh_desafiante(p_profile_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
  WHERE p.id = p_profile_id AND NOT p.ranking_oculto;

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
    WHERE g.role = 'student' AND NOT g.ranking_oculto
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
$$;

REVOKE ALL ON FUNCTION public.arena_dificuldade_alta_ativa(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.arena_eh_desafiante(uuid) FROM PUBLIC, anon, authenticated;

-- Cota diária da Ranqueada: Desafiante 20, demais sem limite
CREATE OR REPLACE FUNCTION public.arena_competicao_cota_hoje(p_profile_id uuid)
RETURNS integer
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE WHEN public.arena_eh_desafiante(p_profile_id) THEN 20 ELSE 1000000 END;
$$;

-- Pontos por questão: dificuldade alta corta os acertos pela metade (4/6/8 → 2/3/4)
CREATE OR REPLACE FUNCTION public.arena_calc_pontos(p_dificuldade text, p_tempo_ms integer, p_correta boolean)
RETURNS integer
LANGUAGE plpgsql
STABLE
SET search_path TO 'public'
AS $$
DECLARE
  v_base INT := public.arena_calc_pontos_base(p_dificuldade, p_tempo_ms, p_correta);
  v_fator INT; v_partidas INT; v_escudo TIMESTAMPTZ;
BEGIN
  IF v_base > 0 AND public.arena_dificuldade_alta_ativa(auth.uid()) THEN
    v_base := greatest(1, v_base / 2);
  END IF;
  SELECT mult_pa_fator, mult_pa_partidas, escudo_pa_ate INTO v_fator, v_partidas, v_escudo
  FROM profiles WHERE id = auth.uid();
  IF v_base > 0 AND coalesce(v_partidas, 0) > 0 THEN RETURN v_base * greatest(1, v_fator); END IF;
  IF v_base < 0 AND v_escudo IS NOT NULL AND v_escudo > now() THEN RETURN 0; END IF;
  RETURN v_base;
END;
$$;

-- Painel: lista traz a dificuldade de cada jogador
CREATE OR REPLACE FUNCTION public.painel_listar_ranking_arena(
  p_busca TEXT DEFAULT NULL,
  p_limit INT DEFAULT 50
)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp arena_temporadas;
  v_uid UUID := auth.uid();
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'temporada', NULL,
      'itens', '[]'::jsonb
    );
  END IF;

  RETURN jsonb_build_object(
    'temporada', jsonb_build_object(
      'id', v_temp.id,
      'slug', v_temp.slug,
      'inicio', v_temp.inicio,
      'fim', v_temp.fim,
      'ativa', v_temp.ativa
    ),
    'itens', coalesce((
      SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.eu DESC, x.posicao)
      FROM (
        SELECT
          row_number() OVER (
            ORDER BY coalesce(ar.pontos_temporada, 0) DESC,
              coalesce(ar.tempo_total_melhor_ms, 999999999) ASC,
              coalesce(ar.melhor_rodada_pontos, 0) DESC,
              p.display_name ASC
          )::int AS posicao,
          p.id AS profile_id,
          p.username,
          p.display_name,
          p.avatar_url,
          p.role,
          p.turma_id,
          p.professor_nome,
          p.dia_semana,
          p.turno,
          coalesce(ar.pontos_temporada, 0)::int AS pontos_temporada,
          coalesce(ar.partidas_jogadas, 0)::int AS partidas_jogadas,
          coalesce(ar.melhor_rodada_pontos, 0)::int AS melhor_rodada_pontos,
          (ar.profile_id IS NOT NULL) AS tem_ranking,
          p.ranking_oculto,
          p.arena_dificuldade,
          p.arena_dificuldade_alto_pa,
          (
            p.arena_dificuldade = 'alto'
            AND (p.arena_dificuldade_alto_pa IS NULL OR coalesce(ar.pontos_temporada, 0) >= p.arena_dificuldade_alto_pa)
          ) AS dificuldade_alta_ativa,
          (p.id = v_uid) AS eu
        FROM profiles p
        LEFT JOIN arena_ranking ar
          ON ar.profile_id = p.id AND ar.temporada_id = v_temp.id
        WHERE p.role IN ('student', 'teacher', 'admin')
          AND (
            p_busca IS NULL OR length(trim(p_busca)) = 0
            OR p.display_name ILIKE '%' || trim(p_busca) || '%'
            OR p.username ILIKE '%' || trim(p_busca) || '%'
            OR p.nome_completo ILIKE '%' || trim(p_busca) || '%'
            OR p.id::text ILIKE '%' || trim(p_busca) || '%'
          )
        ORDER BY (p.id = v_uid) DESC,
          coalesce(ar.pontos_temporada, 0) DESC,
          p.display_name ASC
        LIMIT greatest(1, least(coalesce(p_limit, 50), 300))
      ) x
    ), '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_set_arena_dificuldade(
  p_profile_id uuid,
  p_nivel text,
  p_a_partir_pa integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_username text;
  v_pa int := CASE WHEN p_nivel = 'alto' AND p_a_partir_pa > 0 THEN p_a_partir_pa ELSE NULL END;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF p_nivel NOT IN ('normal', 'alto') THEN
    RAISE EXCEPTION 'Nível inválido (use normal ou alto)';
  END IF;

  UPDATE profiles
  SET arena_dificuldade = p_nivel, arena_dificuldade_alto_pa = v_pa
  WHERE id = p_profile_id
  RETURNING username INTO v_username;

  IF v_username IS NULL THEN
    RAISE EXCEPTION 'Perfil não encontrado';
  END IF;

  PERFORM painel_audit(
    'set_arena_dificuldade',
    'profiles',
    p_profile_id::text,
    jsonb_build_object('username', v_username, 'nivel', p_nivel, 'a_partir_pa', v_pa)
  );

  RETURN jsonb_build_object('profile_id', p_profile_id, 'username', v_username, 'nivel', p_nivel, 'a_partir_pa', v_pa);
END;
$$;

REVOKE ALL ON FUNCTION public.painel_set_arena_dificuldade(uuid, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.painel_set_arena_dificuldade(uuid, text, integer) TO authenticated;

-- Samuel Benedito: alto desde já. Geisy Kely: alto a partir de 4.000 PA.
UPDATE public.profiles SET arena_dificuldade = 'alto', arena_dificuldade_alto_pa = NULL
WHERE id = 'cc4ab301-1675-4cb2-aff3-4460c9a3ef5a';
UPDATE public.profiles SET arena_dificuldade = 'alto', arena_dificuldade_alto_pa = 4000
WHERE id = '8503cb8e-0b72-4012-be68-52c6f682088f';

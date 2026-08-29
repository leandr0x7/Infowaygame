CREATE OR REPLACE FUNCTION public.clan_papel_rank(p_papel text)
RETURNS integer
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE p_papel
    WHEN 'lider' THEN 4
    WHEN 'vice_lider' THEN 3
    WHEN 'anciao' THEN 2
    ELSE 1
  END;
$$;

CREATE OR REPLACE FUNCTION public.clan_papel_do_membro(
  p_clan_id uuid,
  p_profile_id uuid
)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT cm.papel
  FROM clan_membros cm
  JOIN clans c ON c.id = cm.clan_id AND c.ativo = true
  WHERE cm.clan_id = p_clan_id AND cm.profile_id = p_profile_id
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.clan_pode_gerenciar(
  p_clan_id uuid,
  p_profile_id uuid DEFAULT auth.uid(),
  p_min_papel text DEFAULT 'anciao'
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT coalesce(
    clan_papel_rank(clan_papel_do_membro(p_clan_id, p_profile_id))
      >= clan_papel_rank(p_min_papel),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.clan_json_membro(cm clan_membros)
RETURNS jsonb
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'profile_id', cm.profile_id,
    'papel', cm.papel,
    'username', p.username,
    'display_name', p.display_name,
    'avatar_url', p.avatar_url,
    'entrou_em', cm.entrou_em
  )
  FROM profiles p
  WHERE p.id = cm.profile_id;
$$;

CREATE OR REPLACE FUNCTION public.clan_assert_liberado()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  IF NOT clan_area_liberada() THEN
    RAISE EXCEPTION 'clan_em_breve';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_assert_sem_clan(p_profile_id uuid DEFAULT auth.uid())
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM clan_membros WHERE profile_id = p_profile_id) THEN
    RAISE EXCEPTION 'Você já está em um clã';
  END IF;
END;
$$;

-- ── clan_criar (avatar + descrição + privacidade) ───────────────────────────

DROP FUNCTION IF EXISTS public.clan_criar(text, text);

CREATE OR REPLACE FUNCTION public.clan_criar(
  p_nome text,
  p_tag text,
  p_descricao text DEFAULT NULL,
  p_avatar_url text DEFAULT NULL,
  p_privacidade text DEFAULT 'fechado'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid;
  v_clan clans%ROWTYPE;
  v_nome text := trim(p_nome);
  v_tag text := upper(trim(coalesce(p_tag, '')));
  v_escola text := clan_escola_chave();
  v_priv text := coalesce(nullif(trim(p_privacidade), ''), 'fechado');
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  PERFORM clan_assert_liberado();
  PERFORM clan_assert_sem_clan(v_uid);

  IF v_tag !~ '^[A-Z0-9]{2,5}$' THEN
    RAISE EXCEPTION 'Tag do clã: 2 a 5 letras ou números';
  END IF;

  IF char_length(v_nome) < 3 OR char_length(v_nome) > 32 THEN
    RAISE EXCEPTION 'Nome do clã: 3 a 32 caracteres';
  END IF;

  IF v_priv NOT IN ('aberto', 'fechado') THEN
    RAISE EXCEPTION 'Privacidade inválida';
  END IF;

  IF p_descricao IS NOT NULL AND char_length(trim(p_descricao)) > 200 THEN
    RAISE EXCEPTION 'Descrição: máximo 200 caracteres';
  END IF;

  INSERT INTO clans (escola_chave, nome, tag, lider_id, descricao, avatar_url, privacidade)
  VALUES (
    v_escola,
    v_nome,
    v_tag,
    v_uid,
    nullif(trim(p_descricao), ''),
    nullif(trim(p_avatar_url), ''),
    v_priv
  )
  RETURNING * INTO v_clan;

  INSERT INTO clan_membros (clan_id, profile_id, papel)
  VALUES (v_clan.id, v_uid, 'lider');

  IF EXISTS (SELECT 1 FROM arena_temporada_ativa()) THEN
    PERFORM clan_garantir_ranking(v_clan.id, (SELECT id FROM arena_temporada_ativa()));
  END IF;

  RETURN jsonb_build_object(
    'id', v_clan.id,
    'nome', v_clan.nome,
    'tag', v_clan.tag,
    'papel', 'lider'
  );
END;
$$;

-- ── obter_meu_clan (campos novos) ───────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.obter_meu_clan()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid;
  v_clan clans%ROWTYPE;
  v_papel text;
  v_temp arena_temporadas;
  v_rank clan_ranking_temporada%ROWTYPE;
  v_membros jsonb;
  v_solicitacoes jsonb;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT c.* INTO v_clan
  FROM clan_membros cm
  JOIN clans c ON c.id = cm.clan_id AND c.ativo = true
  WHERE cm.profile_id = v_uid;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('clan', null, 'area_liberada', clan_area_liberada());
  END IF;

  SELECT cm.papel INTO v_papel
  FROM clan_membros cm
  WHERE cm.profile_id = v_uid AND cm.clan_id = v_clan.id;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF FOUND THEN
    v_rank := clan_garantir_ranking(v_clan.id, v_temp.id);
  END IF;

  SELECT coalesce(jsonb_agg(
    jsonb_build_object(
      'profile_id', cm.profile_id,
      'papel', cm.papel,
      'username', p.username,
      'display_name', p.display_name,
      'avatar_url', p.avatar_url,
      'entrou_em', cm.entrou_em
    )
    ORDER BY clan_papel_rank(cm.papel) DESC, cm.entrou_em
  ), '[]'::jsonb)
  INTO v_membros
  FROM clan_membros cm
  JOIN profiles p ON p.id = cm.profile_id
  WHERE cm.clan_id = v_clan.id;

  IF clan_pode_gerenciar(v_clan.id, v_uid, 'anciao') THEN
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', s.id,
      'profile_id', s.profile_id,
      'username', p.username,
      'display_name', p.display_name,
      'avatar_url', p.avatar_url,
      'mensagem', s.mensagem,
      'criado_em', s.criado_em
    ) ORDER BY s.criado_em), '[]'::jsonb)
    INTO v_solicitacoes
    FROM clan_solicitacoes s
    JOIN profiles p ON p.id = s.profile_id
    WHERE s.clan_id = v_clan.id AND s.status = 'pendente';
  ELSE
    v_solicitacoes := '[]'::jsonb;
  END IF;

  RETURN jsonb_build_object(
    'clan', jsonb_build_object(
      'id', v_clan.id,
      'nome', v_clan.nome,
      'tag', v_clan.tag,
      'descricao', v_clan.descricao,
      'avatar_url', v_clan.avatar_url,
      'privacidade', v_clan.privacidade,
      'lider_id', v_clan.lider_id,
      'max_membros', v_clan.max_membros,
      'membros_total', jsonb_array_length(v_membros),
      'pontos_temporada', coalesce(v_rank.pontos, 0),
      'vitorias', coalesce(v_rank.vitorias, 0),
      'derrotas', coalesce(v_rank.derrotas, 0),
      'papel', v_papel
    ),
    'membros', v_membros,
    'solicitacoes_pendentes', v_solicitacoes,
    'area_liberada', clan_area_liberada()
  );
END;
$$;

-- ── Buscar / listar clãs ────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.clan_buscar(
  p_busca text DEFAULT NULL,
  p_limite integer DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_lim integer := greatest(1, least(coalesce(p_limite, 20), 50));
  v_temp_id uuid;
  v_uid uuid := auth.uid();
BEGIN
  PERFORM clan_assert_liberado();

  SELECT id INTO v_temp_id FROM arena_temporada_ativa();

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.pontos DESC, x.nome)
    FROM (
      SELECT
        c.id,
        c.nome,
        c.tag,
        c.descricao,
        c.avatar_url,
        c.privacidade,
        c.max_membros,
        (SELECT count(*)::int FROM clan_membros cm WHERE cm.clan_id = c.id) AS membros,
        coalesce(crt.pontos, 0) AS pontos,
        coalesce(crt.vitorias, 0) AS vitorias,
        EXISTS (
          SELECT 1 FROM clan_solicitacoes s
          WHERE s.clan_id = c.id AND s.profile_id = v_uid AND s.status = 'pendente'
        ) AS solicitacao_pendente,
        (v_uid IS NOT NULL AND clan_id_do_perfil(v_uid) = c.id) AS sou_membro
      FROM clans c
      LEFT JOIN clan_ranking_temporada crt
        ON crt.clan_id = c.id AND crt.temporada_id = v_temp_id
      WHERE c.ativo = true
        AND c.escola_chave = clan_escola_chave()
        AND (
          p_busca IS NULL OR length(trim(p_busca)) = 0
          OR c.nome ILIKE '%' || trim(p_busca) || '%'
          OR c.tag ILIKE '%' || upper(trim(p_busca)) || '%'
        )
      ORDER BY coalesce(crt.pontos, 0) DESC, c.nome
      LIMIT v_lim
    ) x
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_obter(p_clan_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_clan clans%ROWTYPE;
  v_uid uuid := auth.uid();
  v_temp_id uuid;
  v_rank clan_ranking_temporada%ROWTYPE;
  v_membros jsonb;
BEGIN
  PERFORM clan_assert_liberado();

  SELECT * INTO v_clan FROM clans WHERE id = p_clan_id AND ativo = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Clã não encontrado'; END IF;

  SELECT id INTO v_temp_id FROM arena_temporada_ativa();
  IF v_temp_id IS NOT NULL THEN
    v_rank := clan_garantir_ranking(v_clan.id, v_temp_id);
  END IF;

  SELECT coalesce(jsonb_agg(
    jsonb_build_object(
      'profile_id', cm.profile_id,
      'papel', cm.papel,
      'username', p.username,
      'display_name', p.display_name,
      'avatar_url', p.avatar_url,
      'entrou_em', cm.entrou_em
    )
    ORDER BY clan_papel_rank(cm.papel) DESC, cm.entrou_em
  ), '[]'::jsonb)
  INTO v_membros
  FROM clan_membros cm
  JOIN profiles p ON p.id = cm.profile_id
  WHERE cm.clan_id = v_clan.id;

  RETURN jsonb_build_object(
    'id', v_clan.id,
    'nome', v_clan.nome,
    'tag', v_clan.tag,
    'descricao', v_clan.descricao,
    'avatar_url', v_clan.avatar_url,
    'privacidade', v_clan.privacidade,
    'lider_id', v_clan.lider_id,
    'max_membros', v_clan.max_membros,
    'membros_total', jsonb_array_length(v_membros),
    'pontos_temporada', coalesce(v_rank.pontos, 0),
    'vitorias', coalesce(v_rank.vitorias, 0),
    'derrotas', coalesce(v_rank.derrotas, 0),
    'membros', v_membros,
    'sou_membro', v_uid IS NOT NULL AND clan_id_do_perfil(v_uid) = v_clan.id,
    'solicitacao_pendente', EXISTS (
      SELECT 1 FROM clan_solicitacoes s
      WHERE s.clan_id = v_clan.id AND s.profile_id = v_uid AND s.status = 'pendente'
    ),
    'meu_papel', clan_papel_do_membro(v_clan.id, v_uid)
  );
END;
$$;

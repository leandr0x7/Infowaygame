-- Clãs: hierarquia, avatar, privacidade, solicitações de entrada e gestão.

DROP FUNCTION IF EXISTS public.clan_criar(text, text);

-- ── Colunas em clans ────────────────────────────────────────────────────────

ALTER TABLE public.clans
  ADD COLUMN IF NOT EXISTS avatar_url text,
  ADD COLUMN IF NOT EXISTS descricao text,
  ADD COLUMN IF NOT EXISTS privacidade text NOT NULL DEFAULT 'fechado';

ALTER TABLE public.clans
  DROP CONSTRAINT IF EXISTS clans_descricao_len;

ALTER TABLE public.clans
  ADD CONSTRAINT clans_descricao_len
    CHECK (descricao IS NULL OR char_length(trim(descricao)) <= 200);

ALTER TABLE public.clans
  DROP CONSTRAINT IF EXISTS clans_privacidade_check;

ALTER TABLE public.clans
  ADD CONSTRAINT clans_privacidade_check
    CHECK (privacidade IN ('aberto', 'fechado'));

COMMENT ON COLUMN public.clans.avatar_url IS 'URL do emblema do clã (presets DiceBear ou URL externa).';
COMMENT ON COLUMN public.clans.privacidade IS 'aberto = entrar direto se houver vaga; fechado = solicitar entrada.';

-- ── Papéis expandidos ───────────────────────────────────────────────────────

ALTER TABLE public.clan_membros
  DROP CONSTRAINT IF EXISTS clan_membros_papel_check;

ALTER TABLE public.clan_membros
  ADD CONSTRAINT clan_membros_papel_check
    CHECK (papel IN ('lider', 'vice_lider', 'anciao', 'membro'));

-- ── Solicitações de entrada ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.clan_solicitacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clan_id uuid NOT NULL REFERENCES public.clans(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mensagem text,
  status text NOT NULL DEFAULT 'pendente',
  respondido_por uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  respondido_em timestamptz,
  criado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT clan_solicitacoes_mensagem_len
    CHECK (mensagem IS NULL OR char_length(trim(mensagem)) <= 200),
  CONSTRAINT clan_solicitacoes_status_check
    CHECK (status IN ('pendente', 'aprovada', 'rejeitada', 'cancelada'))
);

CREATE UNIQUE INDEX IF NOT EXISTS clan_solicitacoes_pendente_uniq
  ON public.clan_solicitacoes (clan_id, profile_id)
  WHERE status = 'pendente';

CREATE INDEX IF NOT EXISTS clan_solicitacoes_clan_pendente_idx
  ON public.clan_solicitacoes (clan_id)
  WHERE status = 'pendente';

ALTER TABLE public.clan_solicitacoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS clan_solicitacoes_select ON public.clan_solicitacoes;
CREATE POLICY clan_solicitacoes_select ON public.clan_solicitacoes
  FOR SELECT TO authenticated
  USING (
    profile_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM clan_membros cm
      WHERE cm.clan_id = clan_solicitacoes.clan_id
        AND cm.profile_id = auth.uid()
        AND cm.papel IN ('lider', 'vice_lider', 'anciao')
    )
  );

-- ── Helpers de hierarquia ───────────────────────────────────────────────────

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

-- ── Entrada / saída ─────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.clan_entrar(p_clan_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan clans%ROWTYPE;
  v_total int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM clan_assert_liberado();
  PERFORM clan_assert_sem_clan(v_uid);

  SELECT * INTO v_clan FROM clans WHERE id = p_clan_id AND ativo = true FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Clã não encontrado'; END IF;

  IF v_clan.privacidade <> 'aberto' THEN
    RAISE EXCEPTION 'Este clã é fechado. Solicite entrada.';
  END IF;

  SELECT count(*)::int INTO v_total FROM clan_membros WHERE clan_id = v_clan.id;
  IF v_total >= v_clan.max_membros THEN
    RAISE EXCEPTION 'Clã cheio';
  END IF;

  INSERT INTO clan_membros (clan_id, profile_id, papel)
  VALUES (v_clan.id, v_uid, 'membro');

  RETURN jsonb_build_object('ok', true, 'clan_id', v_clan.id);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_solicitar_entrada(
  p_clan_id uuid,
  p_mensagem text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan clans%ROWTYPE;
  v_id uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM clan_assert_liberado();
  PERFORM clan_assert_sem_clan(v_uid);

  SELECT * INTO v_clan FROM clans WHERE id = p_clan_id AND ativo = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Clã não encontrado'; END IF;

  IF v_clan.privacidade = 'aberto' THEN
    RAISE EXCEPTION 'Clã aberto: use Entrar diretamente';
  END IF;

  IF EXISTS (
    SELECT 1 FROM clan_solicitacoes
    WHERE clan_id = p_clan_id AND profile_id = v_uid AND status = 'pendente'
  ) THEN
    RAISE EXCEPTION 'Solicitação já enviada';
  END IF;

  IF p_mensagem IS NOT NULL AND char_length(trim(p_mensagem)) > 200 THEN
    RAISE EXCEPTION 'Mensagem: máximo 200 caracteres';
  END IF;

  INSERT INTO clan_solicitacoes (clan_id, profile_id, mensagem)
  VALUES (p_clan_id, v_uid, nullif(trim(p_mensagem), ''))
  RETURNING id INTO v_id;

  RETURN jsonb_build_object('ok', true, 'solicitacao_id', v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_cancelar_solicitacao(p_clan_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  UPDATE clan_solicitacoes SET status = 'cancelada', respondido_em = now()
  WHERE clan_id = p_clan_id AND profile_id = v_uid AND status = 'pendente';

  IF NOT FOUND THEN RAISE EXCEPTION 'Nenhuma solicitação pendente'; END IF;

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_responder_solicitacao(
  p_solicitacao_id uuid,
  p_aceitar boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_sol clan_solicitacoes%ROWTYPE;
  v_clan clans%ROWTYPE;
  v_total int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sol FROM clan_solicitacoes WHERE id = p_solicitacao_id FOR UPDATE;
  IF NOT FOUND OR v_sol.status <> 'pendente' THEN
    RAISE EXCEPTION 'Solicitação inválida';
  END IF;

  IF NOT clan_pode_gerenciar(v_sol.clan_id, v_uid, 'anciao') THEN
    RAISE EXCEPTION 'Sem permissão';
  END IF;

  SELECT * INTO v_clan FROM clans WHERE id = v_sol.clan_id AND ativo = true FOR UPDATE;

  IF NOT p_aceitar THEN
    UPDATE clan_solicitacoes SET
      status = 'rejeitada',
      respondido_por = v_uid,
      respondido_em = now()
    WHERE id = p_solicitacao_id;
    RETURN jsonb_build_object('ok', true, 'aceito', false);
  END IF;

  IF EXISTS (SELECT 1 FROM clan_membros WHERE profile_id = v_sol.profile_id) THEN
    UPDATE clan_solicitacoes SET status = 'rejeitada', respondido_por = v_uid, respondido_em = now()
    WHERE id = p_solicitacao_id;
    RAISE EXCEPTION 'Jogador já está em outro clã';
  END IF;

  SELECT count(*)::int INTO v_total FROM clan_membros WHERE clan_id = v_clan.id;
  IF v_total >= v_clan.max_membros THEN
    RAISE EXCEPTION 'Clã cheio';
  END IF;

  INSERT INTO clan_membros (clan_id, profile_id, papel)
  VALUES (v_clan.id, v_sol.profile_id, 'membro');

  UPDATE clan_solicitacoes SET
    status = 'aprovada',
    respondido_por = v_uid,
    respondido_em = now()
  WHERE id = p_solicitacao_id;

  UPDATE clan_solicitacoes SET status = 'cancelada', respondido_em = now()
  WHERE profile_id = v_sol.profile_id AND status = 'pendente' AND id <> p_solicitacao_id;

  RETURN jsonb_build_object('ok', true, 'aceito', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_sair()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan_id uuid;
  v_papel text;
  v_novo_lider uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT cm.clan_id, cm.papel INTO v_clan_id, v_papel
  FROM clan_membros cm
  JOIN clans c ON c.id = cm.clan_id AND c.ativo = true
  WHERE cm.profile_id = v_uid;

  IF v_clan_id IS NULL THEN RAISE EXCEPTION 'Você não está em um clã'; END IF;

  IF v_papel = 'lider' THEN
    SELECT cm.profile_id INTO v_novo_lider
    FROM clan_membros cm
    WHERE cm.clan_id = v_clan_id AND cm.profile_id <> v_uid
    ORDER BY clan_papel_rank(cm.papel) DESC, cm.entrou_em
    LIMIT 1;

    IF v_novo_lider IS NULL THEN
      DELETE FROM clans WHERE id = v_clan_id;
      RETURN jsonb_build_object('ok', true, 'clan_dissolvido', true);
    END IF;

    UPDATE clan_membros SET papel = 'lider' WHERE clan_id = v_clan_id AND profile_id = v_novo_lider;
    UPDATE clans SET lider_id = v_novo_lider WHERE id = v_clan_id;
  END IF;

  DELETE FROM clan_membros WHERE profile_id = v_uid;

  RETURN jsonb_build_object('ok', true, 'clan_dissolvido', false);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_expulsar(p_profile_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan_id uuid;
  v_meu_papel text;
  v_alvo_papel text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF p_profile_id = v_uid THEN RAISE EXCEPTION 'Use sair do clã'; END IF;

  SELECT cm.clan_id, cm.papel INTO v_clan_id, v_meu_papel
  FROM clan_membros cm WHERE cm.profile_id = v_uid;

  IF v_clan_id IS NULL THEN RAISE EXCEPTION 'Você não está em um clã'; END IF;

  SELECT cm.papel INTO v_alvo_papel
  FROM clan_membros cm
  WHERE cm.clan_id = v_clan_id AND cm.profile_id = p_profile_id;

  IF v_alvo_papel IS NULL THEN RAISE EXCEPTION 'Membro não encontrado'; END IF;

  IF clan_papel_rank(v_meu_papel) <= clan_papel_rank(v_alvo_papel) THEN
    RAISE EXCEPTION 'Sem permissão para expulsar este membro';
  END IF;

  IF NOT clan_pode_gerenciar(v_clan_id, v_uid, 'vice_lider') THEN
    RAISE EXCEPTION 'Sem permissão';
  END IF;

  DELETE FROM clan_membros WHERE clan_id = v_clan_id AND profile_id = p_profile_id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- ── Hierarquia e configurações ──────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.clan_alterar_papel(
  p_profile_id uuid,
  p_papel text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan_id uuid;
  v_alvo_papel text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF p_papel NOT IN ('vice_lider', 'anciao', 'membro') THEN
    RAISE EXCEPTION 'Papel inválido';
  END IF;

  SELECT cm.clan_id INTO v_clan_id FROM clan_membros cm WHERE cm.profile_id = v_uid;
  IF v_clan_id IS NULL THEN RAISE EXCEPTION 'Você não está em um clã'; END IF;

  IF NOT clan_pode_gerenciar(v_clan_id, v_uid, 'lider') THEN
    RAISE EXCEPTION 'Só o líder pode alterar cargos';
  END IF;

  IF p_profile_id = v_uid THEN
    RAISE EXCEPTION 'Use transferir liderança';
  END IF;

  SELECT cm.papel INTO v_alvo_papel
  FROM clan_membros cm
  WHERE cm.clan_id = v_clan_id AND cm.profile_id = p_profile_id;

  IF v_alvo_papel IS NULL THEN RAISE EXCEPTION 'Membro não encontrado'; END IF;
  IF v_alvo_papel = 'lider' THEN RAISE EXCEPTION 'Não é possível rebaixar o líder'; END IF;

  UPDATE clan_membros SET papel = p_papel
  WHERE clan_id = v_clan_id AND profile_id = p_profile_id;

  RETURN jsonb_build_object('ok', true, 'papel', p_papel);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_transferir_lideranca(p_profile_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan_id uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT cm.clan_id INTO v_clan_id
  FROM clan_membros cm
  WHERE cm.profile_id = v_uid AND cm.papel = 'lider';

  IF v_clan_id IS NULL THEN RAISE EXCEPTION 'Só o líder pode transferir'; END IF;

  IF NOT EXISTS (
    SELECT 1 FROM clan_membros WHERE clan_id = v_clan_id AND profile_id = p_profile_id
  ) THEN
    RAISE EXCEPTION 'Membro não encontrado';
  END IF;

  UPDATE clan_membros SET papel = 'membro' WHERE clan_id = v_clan_id AND profile_id = v_uid;
  UPDATE clan_membros SET papel = 'lider' WHERE clan_id = v_clan_id AND profile_id = p_profile_id;
  UPDATE clans SET lider_id = p_profile_id WHERE id = v_clan_id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_atualizar(
  p_nome text DEFAULT NULL,
  p_tag text DEFAULT NULL,
  p_descricao text DEFAULT NULL,
  p_avatar_url text DEFAULT NULL,
  p_privacidade text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan clans%ROWTYPE;
  v_tag text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT c.* INTO v_clan
  FROM clans c
  JOIN clan_membros cm ON cm.clan_id = c.id
  WHERE cm.profile_id = v_uid AND cm.papel = 'lider' AND c.ativo = true;

  IF NOT FOUND THEN RAISE EXCEPTION 'Só o líder pode editar o clã'; END IF;

  v_tag := CASE WHEN p_tag IS NOT NULL THEN upper(trim(p_tag)) ELSE v_clan.tag END;

  IF v_tag !~ '^[A-Z0-9]{2,5}$' THEN
    RAISE EXCEPTION 'Tag inválida';
  END IF;

  IF p_nome IS NOT NULL AND (char_length(trim(p_nome)) < 3 OR char_length(trim(p_nome)) > 32) THEN
    RAISE EXCEPTION 'Nome inválido';
  END IF;

  IF p_descricao IS NOT NULL AND char_length(trim(p_descricao)) > 200 THEN
    RAISE EXCEPTION 'Descrição longa demais';
  END IF;

  IF p_privacidade IS NOT NULL AND p_privacidade NOT IN ('aberto', 'fechado') THEN
    RAISE EXCEPTION 'Privacidade inválida';
  END IF;

  UPDATE clans SET
    nome = coalesce(nullif(trim(p_nome), ''), nome),
    tag = v_tag,
    descricao = CASE
      WHEN p_descricao IS NULL THEN descricao
      ELSE nullif(trim(p_descricao), '')
    END,
    avatar_url = CASE
      WHEN p_avatar_url IS NULL THEN avatar_url
      ELSE nullif(trim(p_avatar_url), '')
    END,
    privacidade = coalesce(p_privacidade, privacidade)
  WHERE id = v_clan.id
  RETURNING * INTO v_clan;

  RETURN to_jsonb(v_clan);
END;
$$;

-- ranking com avatar
CREATE OR REPLACE FUNCTION public.listar_ranking_clans(p_limite integer DEFAULT 20)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_temp arena_temporadas;
  v_lim integer := greatest(1, least(coalesce(p_limite, 20), 50));
BEGIN
  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ranking', '[]'::jsonb);
  END IF;

  RETURN jsonb_build_object(
    'temporada_slug', v_temp.slug,
    'ranking', coalesce((
      SELECT jsonb_agg(row_to_json(r) ORDER BY r.posicao)
      FROM (
        SELECT
          row_number() OVER (ORDER BY crt.pontos DESC, crt.vitorias DESC, c.nome) AS posicao,
          c.id,
          c.nome,
          c.tag,
          c.avatar_url,
          crt.pontos,
          crt.vitorias,
          crt.derrotas,
          (SELECT count(*)::int FROM clan_membros cm WHERE cm.clan_id = c.id) AS membros
        FROM clan_ranking_temporada crt
        JOIN clans c ON c.id = crt.clan_id AND c.ativo = true
        WHERE crt.temporada_id = v_temp.id
          AND c.escola_chave = clan_escola_chave()
        ORDER BY crt.pontos DESC, crt.vitorias DESC, c.nome
        LIMIT v_lim
      ) r
    ), '[]'::jsonb)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.clan_criar(text, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_buscar(text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_obter(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_entrar(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_solicitar_entrada(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_cancelar_solicitacao(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_responder_solicitacao(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_sair() TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_expulsar(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_alterar_papel(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_transferir_lideranca(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_atualizar(text, text, text, text, text) TO authenticated;

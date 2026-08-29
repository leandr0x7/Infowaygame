-- Clãs: estrutura + pontuação por duelos entre clãs diferentes (mesma escola).
-- Duelos entre membros do mesmo clã NÃO contam.
-- Área bloqueada em areas_app até liberação no Super Painel.

INSERT INTO public.areas_app (chave, titulo, descricao, bloqueado, ordem)
VALUES (
  'clan',
  'Clãs',
  'Crie um clã com amigos e dispute contra outros clãs da escola. Pontos vêm de vitórias em duelos entre clãs.',
  true,
  4
)
ON CONFLICT (chave) DO NOTHING;

-- ── Tabelas ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.clans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  escola_chave text NOT NULL DEFAULT 'infoway',
  nome text NOT NULL,
  tag text NOT NULL,
  lider_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  max_membros integer NOT NULL DEFAULT 8 CHECK (max_membros BETWEEN 2 AND 16),
  criado_em timestamptz NOT NULL DEFAULT now(),
  ativo boolean NOT NULL DEFAULT true,
  CONSTRAINT clans_tag_format CHECK (tag ~ '^[A-Z0-9]{2,5}$'),
  CONSTRAINT clans_nome_len CHECK (char_length(trim(nome)) BETWEEN 3 AND 32),
  UNIQUE (escola_chave, tag)
);

CREATE UNIQUE INDEX IF NOT EXISTS clans_escola_nome_lower_idx
  ON public.clans (escola_chave, lower(trim(nome)));

COMMENT ON TABLE public.clans IS
  'Clãs da escola. Pontuação vem de duelos 1x1 entre clãs diferentes.';

CREATE TABLE IF NOT EXISTS public.clan_membros (
  clan_id uuid NOT NULL REFERENCES public.clans(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  papel text NOT NULL DEFAULT 'membro' CHECK (papel IN ('lider', 'membro')),
  entrou_em timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id),
  UNIQUE (clan_id, profile_id)
);

CREATE INDEX IF NOT EXISTS clan_membros_clan_idx ON public.clan_membros (clan_id);

CREATE TABLE IF NOT EXISTS public.clan_ranking_temporada (
  clan_id uuid NOT NULL REFERENCES public.clans(id) ON DELETE CASCADE,
  temporada_id uuid NOT NULL REFERENCES public.arena_temporadas(id) ON DELETE CASCADE,
  pontos integer NOT NULL DEFAULT 0 CHECK (pontos >= 0),
  vitorias integer NOT NULL DEFAULT 0 CHECK (vitorias >= 0),
  derrotas integer NOT NULL DEFAULT 0 CHECK (derrotas >= 0),
  PRIMARY KEY (clan_id, temporada_id)
);

CREATE TABLE IF NOT EXISTS public.clan_duelo_registros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sala_id uuid NOT NULL UNIQUE REFERENCES public.duelo_salas(id) ON DELETE CASCADE,
  temporada_id uuid NOT NULL REFERENCES public.arena_temporadas(id) ON DELETE CASCADE,
  vencedor_clan_id uuid NOT NULL REFERENCES public.clans(id) ON DELETE CASCADE,
  perdedor_clan_id uuid NOT NULL REFERENCES public.clans(id) ON DELETE CASCADE,
  vencedor_profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  perdedor_profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pontos_clan integer NOT NULL DEFAULT 1 CHECK (pontos_clan > 0),
  registrado_em timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT clan_duelo_clans_distintos CHECK (vencedor_clan_id <> perdedor_clan_id)
);

CREATE INDEX IF NOT EXISTS clan_duelo_registros_temporada_idx
  ON public.clan_duelo_registros (temporada_id, registrado_em DESC);

ALTER TABLE public.clans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clan_membros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clan_ranking_temporada ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clan_duelo_registros ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS clans_select ON public.clans;
CREATE POLICY clans_select ON public.clans
  FOR SELECT TO authenticated
  USING (ativo = true);

DROP POLICY IF EXISTS clan_membros_select ON public.clan_membros;
CREATE POLICY clan_membros_select ON public.clan_membros
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS clan_ranking_select ON public.clan_ranking_temporada;
CREATE POLICY clan_ranking_select ON public.clan_ranking_temporada
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS clan_duelo_registros_select ON public.clan_duelo_registros;
CREATE POLICY clan_duelo_registros_select ON public.clan_duelo_registros
  FOR SELECT TO authenticated
  USING (true);

-- ── Helpers ─────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.clan_escola_chave()
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT 'infoway'::text;
$$;

CREATE OR REPLACE FUNCTION public.clan_area_liberada()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT NOT coalesce(
    (SELECT bloqueado FROM areas_app WHERE chave = 'clan'),
    true
  );
$$;

CREATE OR REPLACE FUNCTION public.clan_id_do_perfil(p_profile_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT cm.clan_id
  FROM clan_membros cm
  JOIN clans c ON c.id = cm.clan_id AND c.ativo = true
  WHERE cm.profile_id = p_profile_id
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.clan_garantir_ranking(
  p_clan_id uuid,
  p_temporada_id uuid
)
RETURNS clan_ranking_temporada
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_row clan_ranking_temporada;
BEGIN
  INSERT INTO clan_ranking_temporada (clan_id, temporada_id)
  VALUES (p_clan_id, p_temporada_id)
  ON CONFLICT (clan_id, temporada_id) DO NOTHING;

  SELECT * INTO v_row
  FROM clan_ranking_temporada
  WHERE clan_id = p_clan_id AND temporada_id = p_temporada_id;

  RETURN v_row;
END;
$$;

-- ── Pontuação: vitória em duelo entre clãs diferentes ───────────────────────

CREATE OR REPLACE FUNCTION public.clan_registrar_vitoria_duelo(p_sala_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_sala duelo_salas%ROWTYPE;
  v_temp arena_temporadas;
  v_clan_vencedor uuid;
  v_clan_perdedor uuid;
  v_vencedor uuid;
  v_perdedor uuid;
  v_pontos integer := 1;
BEGIN
  IF p_sala_id IS NULL THEN
    RETURN jsonb_build_object('contabilizado', false, 'motivo', 'sala_invalida');
  END IF;

  IF EXISTS (SELECT 1 FROM clan_duelo_registros WHERE sala_id = p_sala_id) THEN
    RETURN jsonb_build_object('contabilizado', false, 'motivo', 'ja_registrado');
  END IF;

  SELECT * INTO v_sala FROM duelo_salas WHERE id = p_sala_id;
  IF NOT FOUND OR v_sala.status <> 'finalizado' OR v_sala.vencedor_id IS NULL THEN
    RETURN jsonb_build_object('contabilizado', false, 'motivo', 'duelo_sem_vencedor');
  END IF;

  SELECT * INTO v_temp FROM arena_temporada_ativa();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('contabilizado', false, 'motivo', 'sem_temporada');
  END IF;

  v_vencedor := v_sala.vencedor_id;
  v_perdedor := CASE
    WHEN v_vencedor = v_sala.desafiante_id THEN v_sala.desafiado_id
    ELSE v_sala.desafiante_id
  END;

  v_clan_vencedor := clan_id_do_perfil(v_vencedor);
  v_clan_perdedor := clan_id_do_perfil(v_perdedor);

  IF v_clan_vencedor IS NULL OR v_clan_perdedor IS NULL THEN
    RETURN jsonb_build_object('contabilizado', false, 'motivo', 'jogador_sem_clan');
  END IF;

  IF v_clan_vencedor = v_clan_perdedor THEN
    RETURN jsonb_build_object('contabilizado', false, 'motivo', 'mesmo_clan');
  END IF;

  INSERT INTO clan_duelo_registros (
    sala_id,
    temporada_id,
    vencedor_clan_id,
    perdedor_clan_id,
    vencedor_profile_id,
    perdedor_profile_id,
    pontos_clan
  ) VALUES (
    p_sala_id,
    v_temp.id,
    v_clan_vencedor,
    v_clan_perdedor,
    v_vencedor,
    v_perdedor,
    v_pontos
  );

  PERFORM clan_garantir_ranking(v_clan_vencedor, v_temp.id);
  PERFORM clan_garantir_ranking(v_clan_perdedor, v_temp.id);

  UPDATE clan_ranking_temporada SET
    pontos = pontos + v_pontos,
    vitorias = vitorias + 1
  WHERE clan_id = v_clan_vencedor AND temporada_id = v_temp.id;

  UPDATE clan_ranking_temporada SET
    derrotas = derrotas + 1
  WHERE clan_id = v_clan_perdedor AND temporada_id = v_temp.id;

  RETURN jsonb_build_object(
    'contabilizado', true,
    'vencedor_clan_id', v_clan_vencedor,
    'perdedor_clan_id', v_clan_perdedor,
    'pontos', v_pontos
  );
END;
$$;

REVOKE ALL ON FUNCTION public.clan_registrar_vitoria_duelo(uuid) FROM PUBLIC;

-- ── RPCs (criação bloqueada enquanto area_app.clan.bloqueado) ───────────────

CREATE OR REPLACE FUNCTION public.clan_criar(
  p_nome text,
  p_tag text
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
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF NOT clan_area_liberada() THEN
    RAISE EXCEPTION 'clan_em_breve';
  END IF;

  IF EXISTS (SELECT 1 FROM clan_membros WHERE profile_id = v_uid) THEN
    RAISE EXCEPTION 'Você já está em um clã';
  END IF;

  IF v_tag !~ '^[A-Z0-9]{2,5}$' THEN
    RAISE EXCEPTION 'Tag do clã: 2 a 5 letras ou números';
  END IF;

  IF char_length(v_nome) < 3 OR char_length(v_nome) > 32 THEN
    RAISE EXCEPTION 'Nome do clã: 3 a 32 caracteres';
  END IF;

  INSERT INTO clans (escola_chave, nome, tag, lider_id)
  VALUES (v_escola, v_nome, v_tag, v_uid)
  RETURNING * INTO v_clan;

  INSERT INTO clan_membros (clan_id, profile_id, papel)
  VALUES (v_clan.id, v_uid, 'lider');

  IF EXISTS (SELECT 1 FROM arena_temporada_ativa()) THEN
    PERFORM clan_garantir_ranking(
      v_clan.id,
      (SELECT id FROM arena_temporada_ativa())
    );
  END IF;

  RETURN jsonb_build_object(
    'id', v_clan.id,
    'nome', v_clan.nome,
    'tag', v_clan.tag,
    'papel', 'lider'
  );
END;
$$;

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

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'profile_id', cm.profile_id,
    'papel', cm.papel,
    'username', p.username,
    'display_name', p.display_name,
    'entrou_em', cm.entrou_em
  ) ORDER BY (cm.papel = 'lider') DESC, cm.entrou_em), '[]'::jsonb)
  INTO v_membros
  FROM clan_membros cm
  JOIN profiles p ON p.id = cm.profile_id
  WHERE cm.clan_id = v_clan.id;

  RETURN jsonb_build_object(
    'clan', jsonb_build_object(
      'id', v_clan.id,
      'nome', v_clan.nome,
      'tag', v_clan.tag,
      'lider_id', v_clan.lider_id,
      'max_membros', v_clan.max_membros,
      'membros_total', jsonb_array_length(v_membros),
      'pontos_temporada', coalesce(v_rank.pontos, 0),
      'vitorias', coalesce(v_rank.vitorias, 0),
      'derrotas', coalesce(v_rank.derrotas, 0),
      'papel', v_papel
    ),
    'membros', v_membros,
    'area_liberada', clan_area_liberada()
  );
END;
$$;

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

GRANT EXECUTE ON FUNCTION public.clan_area_liberada() TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_criar(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.obter_meu_clan() TO authenticated;
GRANT EXECUTE ON FUNCTION public.listar_ranking_clans(integer) TO authenticated;

-- ── Duelo: contabiliza pontos do clã ao finalizar ───────────────────────────

CREATE OR REPLACE FUNCTION public.finalizar_duelo(p_sala_id UUID)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_meus_pontos INT;
  v_oponente_pontos INT;
  v_acertos INT;
  v_total INT;
  v_total_questoes INT;
  v_vencedor UUID;
  v_ofensiva_contou BOOLEAN := false;
  v_clan jsonb;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*) INTO v_total_questoes FROM duelo_questoes WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  IF v_sala.status = 'finalizado' THEN
    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'aguardando', false,
      'vencedor_id', v_sala.vencedor_id,
      'empate', v_sala.vencedor_id IS NULL,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_sala.vencedor_id = v_uid,
      'ofensiva_contou', false
    );
  END IF;

  v_ofensiva_contou := atualizar_streak(v_uid);

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE duelo_salas SET desafiante_pronto = true WHERE id = p_sala_id;
  ELSE
    UPDATE duelo_salas SET desafiado_pronto = true WHERE id = p_sala_id;
  END IF;

  SELECT * INTO v_sala FROM duelo_salas WHERE id = p_sala_id;

  IF NOT (v_sala.desafiante_pronto AND v_sala.desafiado_pronto) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'ofensiva_contou', v_ofensiva_contou
    );
  END IF;

  v_vencedor := CASE
    WHEN v_sala.pontos_desafiante > v_sala.pontos_desafiado THEN v_sala.desafiante_id
    WHEN v_sala.pontos_desafiado > v_sala.pontos_desafiante THEN v_sala.desafiado_id
    ELSE NULL
  END;

  UPDATE duelo_salas SET
    status = 'finalizado',
    finalizada_em = now(),
    vencedor_id = v_vencedor
  WHERE id = p_sala_id;

  v_clan := clan_registrar_vitoria_duelo(p_sala_id);

  RETURN jsonb_build_object(
    'aguardando', false,
    'vencedor_id', v_vencedor,
    'empate', v_vencedor IS NULL,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', coalesce(nullif(v_total, 0), v_total_questoes),
    'sou_vencedor', v_vencedor = v_uid,
    'ofensiva_contou', v_ofensiva_contou,
    'clan_pontos', v_clan
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.finalizar_duelo(uuid) TO authenticated;

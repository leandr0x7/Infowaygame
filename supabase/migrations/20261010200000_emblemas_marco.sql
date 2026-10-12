-- Emblemas de marco: 1º a 1k / 10k / 20k PA. Um só ao lado do nome; galeria no perfil.
-- Auto: ao cruzar o limiar, se ninguém tiver o emblema ainda. Painel pode conceder/remover.

CREATE TABLE IF NOT EXISTS public.emblemas_marco (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  descricao TEXT NOT NULL,
  pa_marco INT NOT NULL CHECK (pa_marco > 0),
  icone_path TEXT NOT NULL,
  ordem INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.emblemas_marco_usuario (
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  emblema_id UUID NOT NULL REFERENCES public.emblemas_marco(id) ON DELETE CASCADE,
  concedido_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  concedido_por UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  automatico BOOLEAN NOT NULL DEFAULT false,
  visivel_perfil BOOLEAN NOT NULL DEFAULT true,
  ativo_nome BOOLEAN NOT NULL DEFAULT false,
  PRIMARY KEY (profile_id, emblema_id)
);

-- Só um dono por emblema (primeiro a conquistar / único titular)
CREATE UNIQUE INDEX IF NOT EXISTS emblemas_marco_um_titular_uidx
  ON public.emblemas_marco_usuario (emblema_id);

-- Só um emblema ativo ao lado do nome por perfil
CREATE UNIQUE INDEX IF NOT EXISTS emblemas_marco_um_ativo_nome_uidx
  ON public.emblemas_marco_usuario (profile_id)
  WHERE ativo_nome = true;

CREATE INDEX IF NOT EXISTS emblemas_marco_usuario_profile_idx
  ON public.emblemas_marco_usuario (profile_id);

ALTER TABLE public.emblemas_marco ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emblemas_marco_usuario ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS emblemas_marco_select ON public.emblemas_marco;
CREATE POLICY emblemas_marco_select ON public.emblemas_marco
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS emblemas_marco_usuario_select ON public.emblemas_marco_usuario;
CREATE POLICY emblemas_marco_usuario_select ON public.emblemas_marco_usuario
  FOR SELECT TO authenticated USING (true);

INSERT INTO public.emblemas_marco (slug, nome, descricao, pa_marco, icone_path, ordem) VALUES
  (
    'primeiro_1k',
    'Primeiro jogador a chegar a 1.000 pontos',
    'Primeiro jogador a chegar a 1.000 pontos de Arena na temporada.',
    1000,
    '/badges/emblema-1k.png',
    1
  ),
  (
    'primeiro_10k',
    'Primeiro jogador a chegar a 10.000 pontos',
    'Primeiro jogador a chegar a 10.000 pontos de Arena na temporada.',
    10000,
    '/badges/emblema-10k.png',
    2
  ),
  (
    'primeiro_20k',
    'Primeiro jogador a chegar a 20.000 pontos',
    'Primeiro jogador a chegar a 20.000 pontos de Arena na temporada.',
    20000,
    '/badges/emblema-20k.png',
    3
  )
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  pa_marco = EXCLUDED.pa_marco,
  icone_path = EXCLUDED.icone_path,
  ordem = EXCLUDED.ordem;

-- ── Conceder (interno) ──────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.conceder_emblema_marco(
  p_slug TEXT,
  p_profile_id UUID,
  p_por UUID DEFAULT NULL,
  p_automatico BOOLEAN DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_emb public.emblemas_marco%ROWTYPE;
  v_msg TEXT;
BEGIN
  SELECT * INTO v_emb FROM public.emblemas_marco WHERE slug = p_slug;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Emblema inválido';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.emblemas_marco_usuario WHERE emblema_id = v_emb.id
  ) THEN
    RAISE EXCEPTION 'Este emblema já tem um titular';
  END IF;

  -- Só um emblema ao lado do nome
  UPDATE public.emblemas_marco_usuario
  SET ativo_nome = false
  WHERE profile_id = p_profile_id
    AND ativo_nome = true;

  INSERT INTO public.emblemas_marco_usuario (
    profile_id, emblema_id, concedido_por, automatico, visivel_perfil, ativo_nome
  ) VALUES (
    p_profile_id, v_emb.id, p_por, p_automatico, true, true
  );

  v_msg := format(
    E'Parabéns! Você recebeu a tag «%s» — primeiro jogador a chegar a %s pontos de Arena.\n\nData do marco: %s.\n\nVocê pode ativar ou desativar essa conquista no seu perfil (abaixo dos amigos) quando quiser.\n\nContinue assim: a Arena é de quem não para! 🚀',
    v_emb.nome,
    trim(to_char(v_emb.pa_marco, '999G999')),
    to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY')
  );

  PERFORM public.criar_notificacao(
    p_profile_id,
    'conquista',
    '🏆 Nova tag de marco!',
    v_msg,
    '🏆',
    jsonb_build_object(
      'emblema_slug', v_emb.slug,
      'href', '/perfil',
      'hash', 'emblemas-marco',
      'pa_marco', v_emb.pa_marco,
      'data_marco', to_char(now() AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY')
    )
  );

  RETURN jsonb_build_object(
    'ok', true,
    'slug', v_emb.slug,
    'profile_id', p_profile_id
  );
END;
$$;

-- Auto ao cruzar limiar (só se ninguém tiver ainda)
CREATE OR REPLACE FUNCTION public.tentar_conceder_emblemas_marco_auto(
  p_profile_id UUID,
  p_pa_antes INT,
  p_pa_depois INT
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  r RECORD;
BEGIN
  IF p_pa_depois IS NULL OR p_pa_antes IS NULL THEN RETURN; END IF;
  IF p_pa_depois <= p_pa_antes THEN RETURN; END IF;

  FOR r IN
    SELECT e.slug, e.pa_marco
    FROM public.emblemas_marco e
    WHERE p_pa_antes < e.pa_marco
      AND p_pa_depois >= e.pa_marco
      AND NOT EXISTS (
        SELECT 1 FROM public.emblemas_marco_usuario u WHERE u.emblema_id = e.id
      )
    ORDER BY e.pa_marco
  LOOP
    BEGIN
      PERFORM public.conceder_emblema_marco(r.slug, p_profile_id, NULL, true);
    EXCEPTION WHEN unique_violation OR others THEN
      -- corrida: outro já pegou
      NULL;
    END;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_arena_ranking_emblemas_marco()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.pontos_temporada IS DISTINCT FROM OLD.pontos_temporada THEN
    PERFORM public.tentar_conceder_emblemas_marco_auto(
      NEW.profile_id,
      greatest(0, coalesce(OLD.pontos_temporada, 0)),
      greatest(0, coalesce(NEW.pontos_temporada, 0))
    );
  ELSIF TG_OP = 'INSERT' THEN
    PERFORM public.tentar_conceder_emblemas_marco_auto(
      NEW.profile_id,
      0,
      greatest(0, coalesce(NEW.pontos_temporada, 0))
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS arena_ranking_emblemas_marco ON public.arena_ranking;
CREATE TRIGGER arena_ranking_emblemas_marco
  AFTER INSERT OR UPDATE OF pontos_temporada ON public.arena_ranking
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_arena_ranking_emblemas_marco();

-- ── RPCs aluno ──────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.listar_meus_emblemas_marco(p_profile_id UUID DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := coalesce(p_profile_id, auth.uid());
  v_viewer UUID := auth.uid();
BEGIN
  IF v_viewer IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Perfil inválido'; END IF;

  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id', e.id,
      'slug', e.slug,
      'nome', e.nome,
      'descricao', e.descricao,
      'pa_marco', e.pa_marco,
      'icone_path', e.icone_path,
      'ordem', e.ordem,
      'concedido_em', u.concedido_em,
      'visivel_perfil', u.visivel_perfil,
      'ativo_nome', u.ativo_nome,
      'automatico', u.automatico
    ) ORDER BY e.ordem)
    FROM public.emblemas_marco_usuario u
    JOIN public.emblemas_marco e ON e.id = u.emblema_id
    WHERE u.profile_id = v_uid
      AND (v_uid = v_viewer OR u.visivel_perfil = true)
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.definir_emblema_marco_nome(p_emblema_id UUID)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  IF p_emblema_id IS NULL THEN
    UPDATE public.emblemas_marco_usuario
    SET ativo_nome = false
    WHERE profile_id = v_uid AND ativo_nome = true;
    RETURN true;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.emblemas_marco_usuario
    WHERE profile_id = v_uid AND emblema_id = p_emblema_id
  ) THEN
    RAISE EXCEPTION 'Você não tem este emblema';
  END IF;

  UPDATE public.emblemas_marco_usuario
  SET ativo_nome = false
  WHERE profile_id = v_uid AND ativo_nome = true;

  UPDATE public.emblemas_marco_usuario
  SET ativo_nome = true, visivel_perfil = true
  WHERE profile_id = v_uid AND emblema_id = p_emblema_id;

  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.definir_emblema_marco_visivel(
  p_emblema_id UUID,
  p_visivel BOOLEAN
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  UPDATE public.emblemas_marco_usuario
  SET
    visivel_perfil = coalesce(p_visivel, true),
    ativo_nome = CASE WHEN coalesce(p_visivel, true) THEN ativo_nome ELSE false END
  WHERE profile_id = v_uid AND emblema_id = p_emblema_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Você não tem este emblema';
  END IF;
  RETURN true;
END;
$$;

-- ── RPCs painel ─────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.painel_listar_emblemas_marco()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id', e.id,
      'slug', e.slug,
      'nome', e.nome,
      'descricao', e.descricao,
      'pa_marco', e.pa_marco,
      'icone_path', e.icone_path,
      'ordem', e.ordem,
      'titular', CASE WHEN u.profile_id IS NULL THEN NULL ELSE jsonb_build_object(
        'profile_id', u.profile_id,
        'username', p.username,
        'display_name', coalesce(nullif(trim(p.display_name), ''), p.username),
        'concedido_em', u.concedido_em,
        'automatico', u.automatico
      ) END
    ) ORDER BY e.ordem)
    FROM public.emblemas_marco e
    LEFT JOIN public.emblemas_marco_usuario u ON u.emblema_id = e.id
    LEFT JOIN public.profiles p ON p.id = u.profile_id
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_buscar_perfis_emblema(p_q TEXT)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_q TEXT := lower(trim(coalesce(p_q, '')));
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF char_length(v_q) < 1 THEN
    RETURN '[]'::jsonb;
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'id', p.id,
      'username', p.username,
      'display_name', coalesce(nullif(trim(p.display_name), ''), p.username),
      'role', p.role,
      'avatar_url', p.avatar_url
    ) ORDER BY p.username)
    FROM (
      SELECT id, username, display_name, role, avatar_url
      FROM public.profiles
      WHERE lower(username) LIKE '%' || v_q || '%'
         OR lower(coalesce(display_name, '')) LIKE '%' || v_q || '%'
      ORDER BY username
      LIMIT 20
    ) p
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_conceder_emblema_marco(
  p_slug TEXT,
  p_profile_id UUID
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  IF p_profile_id IS NULL THEN
    RAISE EXCEPTION 'Escolha um usuário';
  END IF;
  RETURN public.conceder_emblema_marco(p_slug, p_profile_id, auth.uid(), false);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_remover_emblema_marco(p_slug TEXT)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_emb_id UUID;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT id INTO v_emb_id FROM public.emblemas_marco WHERE slug = p_slug;
  IF v_emb_id IS NULL THEN
    RAISE EXCEPTION 'Emblema inválido';
  END IF;

  DELETE FROM public.emblemas_marco_usuario WHERE emblema_id = v_emb_id;
  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.listar_emblemas_marco_ativos_nome()
RETURNS jsonb
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT coalesce((
    SELECT jsonb_agg(jsonb_build_object(
      'profile_id', u.profile_id,
      'slug', e.slug,
      'nome', e.nome,
      'icone_path', e.icone_path,
      'pa_marco', e.pa_marco
    ))
    FROM public.emblemas_marco_usuario u
    JOIN public.emblemas_marco e ON e.id = u.emblema_id
    WHERE u.ativo_nome = true
  ), '[]'::jsonb);
$$;

GRANT EXECUTE ON FUNCTION public.listar_meus_emblemas_marco(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.definir_emblema_marco_nome(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.definir_emblema_marco_visivel(UUID, BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.listar_emblemas_marco_ativos_nome() TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_listar_emblemas_marco() TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_buscar_perfis_emblema(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_conceder_emblema_marco(TEXT, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_remover_emblema_marco(TEXT) TO authenticated;

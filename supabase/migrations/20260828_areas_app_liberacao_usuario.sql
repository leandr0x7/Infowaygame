-- Liberação de áreas: global (todos) ou por usuários selecionados.

ALTER TABLE public.areas_app
  ADD COLUMN IF NOT EXISTS modo_liberacao text NOT NULL DEFAULT 'bloqueado'
    CHECK (modo_liberacao IN ('todos', 'bloqueado', 'selecionados'));

COMMENT ON COLUMN public.areas_app.modo_liberacao IS
  'todos = liberado para todos; bloqueado = ninguém; selecionados = só perfis em areas_app_liberacao_usuario.';

UPDATE public.areas_app
SET modo_liberacao = CASE WHEN bloqueado THEN 'bloqueado' ELSE 'todos' END
WHERE modo_liberacao IS NULL OR modo_liberacao = 'bloqueado';

CREATE TABLE IF NOT EXISTS public.areas_app_liberacao_usuario (
  chave text NOT NULL REFERENCES public.areas_app(chave) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  liberado_em timestamptz NOT NULL DEFAULT now(),
  liberado_por uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  PRIMARY KEY (chave, profile_id)
);

CREATE INDEX IF NOT EXISTS areas_app_liberacao_usuario_profile_idx
  ON public.areas_app_liberacao_usuario (profile_id);

COMMENT ON TABLE public.areas_app_liberacao_usuario IS
  'Whitelist: alunos com acesso quando areas_app.modo_liberacao = selecionados.';

ALTER TABLE public.areas_app_liberacao_usuario ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS areas_app_liberacao_usuario_select_own ON public.areas_app_liberacao_usuario;
CREATE POLICY areas_app_liberacao_usuario_select_own
  ON public.areas_app_liberacao_usuario
  FOR SELECT TO authenticated
  USING (profile_id = auth.uid());

-- Sincroniza coluna legada bloqueado com modo_liberacao
CREATE OR REPLACE FUNCTION public.areas_app_sync_bloqueado()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.bloqueado := (NEW.modo_liberacao <> 'todos');
  NEW.atualizado_em := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS areas_app_sync_bloqueado_trg ON public.areas_app;
CREATE TRIGGER areas_app_sync_bloqueado_trg
  BEFORE INSERT OR UPDATE OF modo_liberacao ON public.areas_app
  FOR EACH ROW
  EXECUTE FUNCTION public.areas_app_sync_bloqueado();

UPDATE public.areas_app SET modo_liberacao = modo_liberacao;

-- Área bloqueada para um perfil? (usado no app e em clan_area_liberada)
CREATE OR REPLACE FUNCTION public.area_bloqueada_para(
  p_chave text,
  p_profile_id uuid DEFAULT auth.uid()
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_area public.areas_app%ROWTYPE;
BEGIN
  IF p_profile_id IS NULL THEN
    RETURN true;
  END IF;

  SELECT * INTO v_area FROM areas_app WHERE chave = p_chave;
  IF NOT FOUND THEN
    RETURN true;
  END IF;

  IF v_area.modo_liberacao = 'todos' OR NOT v_area.bloqueado THEN
    RETURN false;
  END IF;

  IF v_area.modo_liberacao = 'selecionados' THEN
    RETURN NOT EXISTS (
      SELECT 1 FROM areas_app_liberacao_usuario
      WHERE chave = p_chave AND profile_id = p_profile_id
    );
  END IF;

  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.area_bloqueada_para(text, uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.clan_area_liberada()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT NOT public.area_bloqueada_para('clan', auth.uid());
$$;

-- Lista áreas com bloqueio efetivo para o usuário logado
CREATE OR REPLACE FUNCTION public.listar_areas_app_usuario()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN coalesce((
    SELECT jsonb_agg(
      jsonb_build_object(
        'chave', a.chave,
        'titulo', a.titulo,
        'descricao', a.descricao,
        'bloqueado', public.area_bloqueada_para(a.chave, auth.uid()),
        'modo_liberacao', a.modo_liberacao,
        'ordem', a.ordem,
        'atualizado_em', a.atualizado_em
      )
      ORDER BY a.ordem, a.chave
    )
    FROM areas_app a
  ), '[]'::jsonb);
END;
$$;

GRANT EXECUTE ON FUNCTION public.listar_areas_app_usuario() TO authenticated;

-- ── Super Painel ────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.painel_listar_areas_config()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(
      jsonb_build_object(
        'chave', a.chave,
        'titulo', a.titulo,
        'descricao', a.descricao,
        'bloqueado', a.bloqueado,
        'modo_liberacao', a.modo_liberacao,
        'ordem', a.ordem,
        'atualizado_em', a.atualizado_em,
        'usuarios_liberados', (
          SELECT count(*)::int
          FROM areas_app_liberacao_usuario u
          WHERE u.chave = a.chave
        ),
        'usuarios', coalesce((
          SELECT jsonb_agg(
            jsonb_build_object(
              'profile_id', u.profile_id,
              'username', p.username,
              'display_name', p.display_name,
              'liberado_em', u.liberado_em
            )
            ORDER BY p.display_name
          )
          FROM areas_app_liberacao_usuario u
          JOIN profiles p ON p.id = u.profile_id
          WHERE u.chave = a.chave
        ), '[]'::jsonb)
      )
      ORDER BY a.ordem, a.chave
    )
    FROM areas_app a
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_definir_area_modo(
  p_chave text,
  p_modo text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_row public.areas_app%ROWTYPE;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF p_modo NOT IN ('todos', 'bloqueado', 'selecionados') THEN
    RAISE EXCEPTION 'Modo inválido';
  END IF;

  UPDATE public.areas_app
  SET modo_liberacao = p_modo
  WHERE chave = p_chave
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'area_invalida';
  END IF;

  IF p_modo = 'todos' THEN
    DELETE FROM areas_app_liberacao_usuario WHERE chave = p_chave;
  ELSIF p_modo = 'bloqueado' THEN
    DELETE FROM areas_app_liberacao_usuario WHERE chave = p_chave;
  END IF;

  PERFORM public.painel_audit(
    'definir_area_modo',
    'area',
    p_chave,
    jsonb_build_object('modo_liberacao', p_modo, 'bloqueado', v_row.bloqueado)
  );

  RETURN to_jsonb(v_row);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_area_liberar_usuario(
  p_chave text,
  p_profile_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM areas_app WHERE chave = p_chave) THEN
    RAISE EXCEPTION 'area_invalida';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = p_profile_id) THEN
    RAISE EXCEPTION 'Usuário não encontrado';
  END IF;

  UPDATE public.areas_app
  SET modo_liberacao = 'selecionados'
  WHERE chave = p_chave;

  INSERT INTO areas_app_liberacao_usuario (chave, profile_id, liberado_por)
  VALUES (p_chave, p_profile_id, v_uid)
  ON CONFLICT (chave, profile_id) DO UPDATE
    SET liberado_em = now(),
        liberado_por = EXCLUDED.liberado_por;

  PERFORM public.painel_audit(
    'area_liberar_usuario',
    'area',
    p_chave,
    jsonb_build_object('profile_id', p_profile_id)
  );

  RETURN jsonb_build_object('ok', true, 'chave', p_chave, 'profile_id', p_profile_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.painel_area_revogar_usuario(
  p_chave text,
  p_profile_id uuid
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

  DELETE FROM areas_app_liberacao_usuario
  WHERE chave = p_chave AND profile_id = p_profile_id;

  PERFORM public.painel_audit(
    'area_revogar_usuario',
    'area',
    p_chave,
    jsonb_build_object('profile_id', p_profile_id)
  );

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.definir_area_bloqueada(
  p_chave TEXT,
  p_bloqueado BOOLEAN
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.areas_app%ROWTYPE;
  v_modo text := CASE WHEN p_bloqueado THEN 'bloqueado' ELSE 'todos' END;
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'nao_autorizado';
  END IF;

  UPDATE public.areas_app
  SET modo_liberacao = v_modo
  WHERE chave = p_chave
  RETURNING * INTO v_row;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'area_invalida';
  END IF;

  IF v_modo = 'todos' OR v_modo = 'bloqueado' THEN
    DELETE FROM areas_app_liberacao_usuario WHERE chave = p_chave;
  END IF;

  PERFORM public.painel_audit(
    'definir_area_bloqueada',
    'area',
    p_chave,
    jsonb_build_object('bloqueado', v_row.bloqueado, 'modo_liberacao', v_row.modo_liberacao)
  );

  RETURN to_jsonb(v_row);
END;
$$;

GRANT EXECUTE ON FUNCTION public.painel_listar_areas_config() TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_definir_area_modo(text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_area_liberar_usuario(text, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.painel_area_revogar_usuario(text, uuid) TO authenticated;

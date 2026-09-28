-- Convites de clã: membro chama alguém; o convidado aceita ou recusa.

CREATE TABLE IF NOT EXISTS public.clan_convites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clan_id UUID NOT NULL REFERENCES public.clans(id) ON DELETE CASCADE,
  convidado_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  convidado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pendente'
    CHECK (status IN ('pendente', 'aceito', 'recusado', 'cancelado')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  respondido_em TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS clan_convites_pendente_uniq
  ON public.clan_convites (clan_id, convidado_id)
  WHERE status = 'pendente';

CREATE INDEX IF NOT EXISTS clan_convites_convidado_pendente_idx
  ON public.clan_convites (convidado_id)
  WHERE status = 'pendente';

ALTER TABLE public.clan_convites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS clan_convites_select ON public.clan_convites;
CREATE POLICY clan_convites_select ON public.clan_convites
  FOR SELECT USING (
    convidado_id = auth.uid()
    OR convidado_por = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.clan_membros cm
      WHERE cm.clan_id = clan_convites.clan_id
        AND cm.profile_id = auth.uid()
    )
  );

CREATE OR REPLACE FUNCTION public.clan_entrar_como_membro(p_clan_id uuid, p_profile_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_clan clans%ROWTYPE;
  v_total int;
BEGIN
  SELECT * INTO v_clan FROM clans WHERE id = p_clan_id AND ativo = true FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Clã não encontrado';
  END IF;

  SELECT count(*)::int INTO v_total FROM clan_membros WHERE clan_id = v_clan.id;
  IF v_total >= v_clan.max_membros THEN
    RAISE EXCEPTION 'Clã cheio';
  END IF;

  IF EXISTS (SELECT 1 FROM clan_membros WHERE profile_id = p_profile_id) THEN
    RAISE EXCEPTION 'Essa pessoa já está em um clã';
  END IF;

  INSERT INTO clan_membros (clan_id, profile_id, papel)
  VALUES (v_clan.id, p_profile_id, 'membro');

  UPDATE clan_solicitacoes
  SET status = 'cancelada', respondido_em = now()
  WHERE profile_id = p_profile_id AND status = 'pendente';

  UPDATE clan_convites
  SET status = 'cancelado', respondido_em = now()
  WHERE convidado_id = p_profile_id
    AND status = 'pendente'
    AND clan_id <> v_clan.id;

  IF EXISTS (SELECT 1 FROM arena_temporada_ativa()) THEN
    PERFORM clan_garantir_ranking(v_clan.id, (SELECT id FROM arena_temporada_ativa()));
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_convidar(p_profile_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan_id uuid;
  v_clan clans%ROWTYPE;
  v_nome text;
  v_tag text;
  v_invite_id uuid;
  v_pendentes int;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM clan_assert_liberado();

  IF p_profile_id IS NULL OR p_profile_id = v_uid THEN
    RAISE EXCEPTION 'Não dá para convidar esta conta';
  END IF;

  SELECT cm.clan_id INTO v_clan_id
  FROM clan_membros cm
  WHERE cm.profile_id = v_uid;
  IF v_clan_id IS NULL THEN
    RAISE EXCEPTION 'Você precisa estar em um clã para convidar';
  END IF;

  SELECT * INTO v_clan FROM clans WHERE id = v_clan_id AND ativo = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Clã não encontrado'; END IF;

  IF EXISTS (SELECT 1 FROM clan_membros WHERE profile_id = p_profile_id) THEN
    RAISE EXCEPTION 'Essa pessoa já está em um clã';
  END IF;

  IF EXISTS (
    SELECT 1 FROM clan_convites
    WHERE clan_id = v_clan_id AND convidado_id = p_profile_id AND status = 'pendente'
  ) THEN
    RAISE EXCEPTION 'Convite já enviado';
  END IF;

  SELECT count(*)::int INTO v_pendentes
  FROM clan_convites
  WHERE clan_id = v_clan_id AND status = 'pendente';
  IF v_pendentes >= 40 THEN
    RAISE EXCEPTION 'Muitos convites pendentes. Aguarde respostas.';
  END IF;

  INSERT INTO clan_convites (clan_id, convidado_id, convidado_por)
  VALUES (v_clan_id, p_profile_id, v_uid)
  RETURNING id INTO v_invite_id;

  SELECT display_name INTO v_nome FROM profiles WHERE id = v_uid;
  v_tag := v_clan.tag;

  PERFORM criar_notificacao(
    p_profile_id,
    'convite_clan',
    'Convite para o clã [' || v_tag || ']',
    coalesce(v_nome, 'Alguém') || ' chamou você para o clã ' || v_clan.nome || '.',
    '🛡️',
    jsonb_build_object(
      'convite_id', v_invite_id,
      'clan_id', v_clan.id,
      'clan_nome', v_clan.nome,
      'clan_tag', v_clan.tag,
      'convidado_por', v_uid,
      'href', '/cla/' || v_clan.id::text
    )
  );

  RETURN jsonb_build_object(
    'ok', true,
    'convite_id', v_invite_id,
    'clan_id', v_clan.id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_estado_convite_perfil(p_profile_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_meu_clan uuid;
  v_alvo_clan uuid;
  v_convite uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT clan_id INTO v_meu_clan FROM clan_membros WHERE profile_id = v_uid;
  SELECT clan_id INTO v_alvo_clan FROM clan_membros WHERE profile_id = p_profile_id;

  IF v_meu_clan IS NOT NULL THEN
    SELECT id INTO v_convite
    FROM clan_convites
    WHERE clan_id = v_meu_clan
      AND convidado_id = p_profile_id
      AND status = 'pendente'
    LIMIT 1;
  END IF;

  RETURN jsonb_build_object(
    'sou_eu', v_uid = p_profile_id,
    'tenho_clan', v_meu_clan IS NOT NULL,
    'alvo_no_clan', v_alvo_clan IS NOT NULL,
    'mesmo_clan', v_meu_clan IS NOT NULL AND v_meu_clan = v_alvo_clan,
    'convite_pendente_id', v_convite,
    'pode_convidar',
      v_meu_clan IS NOT NULL
      AND v_uid <> p_profile_id
      AND v_alvo_clan IS NULL
      AND v_convite IS NULL
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_listar_amigos_para_convidar()
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_clan_id uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM clan_assert_liberado();

  SELECT clan_id INTO v_clan_id FROM clan_membros WHERE profile_id = v_uid;
  IF v_clan_id IS NULL THEN
    RAISE EXCEPTION 'Você precisa estar em um clã';
  END IF;

  RETURN coalesce((
    SELECT jsonb_agg(row_to_json(x)::jsonb ORDER BY x.display_name)
    FROM (
      SELECT
        p.id,
        p.username,
        p.display_name,
        p.avatar_url,
        (cm.clan_id IS NOT NULL) AS ja_em_clan,
        (cm.clan_id = v_clan_id) AS mesmo_clan,
        cv.id AS convite_pendente_id
      FROM amizades a
      JOIN profiles p ON p.id = CASE
        WHEN a.usuario_envio_id = v_uid THEN a.usuario_recebe_id
        ELSE a.usuario_envio_id
      END
      LEFT JOIN clan_membros cm ON cm.profile_id = p.id
      LEFT JOIN clan_convites cv
        ON cv.clan_id = v_clan_id
       AND cv.convidado_id = p.id
       AND cv.status = 'pendente'
      WHERE a.status = 'aceito'
        AND (a.usuario_envio_id = v_uid OR a.usuario_recebe_id = v_uid)
      ORDER BY p.display_name
      LIMIT 80
    ) x
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_cancelar_convite(p_convite_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row clan_convites%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_row FROM clan_convites WHERE id = p_convite_id FOR UPDATE;
  IF NOT FOUND OR v_row.status <> 'pendente' THEN
    RAISE EXCEPTION 'Convite não encontrado';
  END IF;

  IF v_row.convidado_por <> v_uid
     AND NOT EXISTS (
       SELECT 1 FROM clan_membros
       WHERE clan_id = v_row.clan_id AND profile_id = v_uid
     )
  THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  UPDATE clan_convites
  SET status = 'cancelado', respondido_em = now()
  WHERE id = p_convite_id;

  DELETE FROM notificacoes
  WHERE tipo = 'convite_clan'
    AND profile_id = v_row.convidado_id
    AND data->>'convite_id' = p_convite_id::text;

  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.clan_responder_convite(
  p_convite_id uuid,
  p_aceitar boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_row clan_convites%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  PERFORM clan_assert_liberado();

  SELECT * INTO v_row FROM clan_convites WHERE id = p_convite_id FOR UPDATE;
  IF NOT FOUND OR v_row.convidado_id <> v_uid OR v_row.status <> 'pendente' THEN
    RAISE EXCEPTION 'Convite não encontrado';
  END IF;

  IF p_aceitar THEN
    PERFORM clan_entrar_como_membro(v_row.clan_id, v_uid);
    UPDATE clan_convites
    SET status = 'aceito', respondido_em = now()
    WHERE id = p_convite_id;

    UPDATE notificacoes
    SET
      lida = true,
      data = coalesce(data, '{}'::jsonb) || jsonb_build_object('respondido', 'aceito')
    WHERE profile_id = v_uid
      AND tipo = 'convite_clan'
      AND data->>'convite_id' = p_convite_id::text;
  ELSE
    UPDATE clan_convites
    SET status = 'recusado', respondido_em = now()
    WHERE id = p_convite_id;

    DELETE FROM notificacoes
    WHERE profile_id = v_uid
      AND tipo = 'convite_clan'
      AND data->>'convite_id' = p_convite_id::text;
  END IF;

  RETURN jsonb_build_object(
    'ok', true,
    'status', CASE WHEN p_aceitar THEN 'aceito' ELSE 'recusado' END
  );
END;
$$;

REVOKE ALL ON FUNCTION public.clan_entrar_como_membro(uuid, uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.clan_convidar(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.clan_estado_convite_perfil(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.clan_listar_amigos_para_convidar() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.clan_cancelar_convite(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.clan_responder_convite(uuid, boolean) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.clan_convidar(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_estado_convite_perfil(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_listar_amigos_para_convidar() TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_cancelar_convite(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.clan_responder_convite(uuid, boolean) TO authenticated;

NOTIFY pgrst, 'reload schema';

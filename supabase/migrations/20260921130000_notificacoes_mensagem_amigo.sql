-- Mensagens de amigos geram notificação no sino.
-- Tipo `mensagem` entra no contador vermelho (importante).

ALTER TYPE public.tipo_notificacao ADD VALUE IF NOT EXISTS 'mensagem';

CREATE OR REPLACE FUNCTION public.notificar_mensagem_amigo()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_username text;
  v_nome text;
  v_preview text;
  v_existente uuid;
BEGIN
  IF NEW.remetente_id = NEW.destinatario_id THEN
    RETURN NEW;
  END IF;

  SELECT p.username,
         coalesce(nullif(trim(p.display_name), ''), p.username)
    INTO v_username, v_nome
  FROM profiles p
  WHERE p.id = NEW.remetente_id;

  IF v_username IS NULL THEN
    RETURN NEW;
  END IF;

  v_preview := left(btrim(coalesce(NEW.texto, '')), 80);
  IF v_preview = '' THEN
    v_preview := 'Nova mensagem';
  END IF;

  SELECT n.id INTO v_existente
  FROM notificacoes n
  WHERE n.profile_id = NEW.destinatario_id
    AND n.tipo = 'mensagem'
    AND n.lida = false
    AND n.data->>'remetente_id' = NEW.remetente_id::text
  ORDER BY n.created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF v_existente IS NOT NULL THEN
    UPDATE notificacoes SET
      titulo = v_nome,
      mensagem = v_preview,
      icone = '💬',
      data = jsonb_build_object(
        'remetente_id', NEW.remetente_id,
        'username', v_username,
        'href', '/amigos?tab=mensagens&chat=' || v_username
      ),
      created_at = now()
    WHERE id = v_existente;
  ELSE
    PERFORM criar_notificacao(
      NEW.destinatario_id,
      'mensagem',
      v_nome,
      v_preview,
      '💬',
      jsonb_build_object(
        'remetente_id', NEW.remetente_id,
        'username', v_username,
        'href', '/amigos?tab=mensagens&chat=' || v_username
      )
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notificar_mensagem_amigo ON public.mensagens_amigos;
CREATE TRIGGER trg_notificar_mensagem_amigo
  AFTER INSERT ON public.mensagens_amigos
  FOR EACH ROW
  EXECUTE FUNCTION public.notificar_mensagem_amigo();

CREATE OR REPLACE FUNCTION public.marcar_notificacoes_mensagem_lidas(p_remetente_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  UPDATE notificacoes
  SET lida = true
  WHERE profile_id = auth.uid()
    AND tipo = 'mensagem'
    AND lida = false
    AND data->>'remetente_id' = p_remetente_id::text;
END;
$$;

REVOKE ALL ON FUNCTION public.marcar_notificacoes_mensagem_lidas(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.marcar_notificacoes_mensagem_lidas(uuid) TO authenticated;

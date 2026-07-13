-- Convite de duelo: texto específico para pedido de revanche

DROP FUNCTION IF EXISTS public.notificar_desafio_duelo(UUID, TEXT, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.notificar_desafio_duelo(
  p_para_id UUID,
  p_de_nome TEXT,
  p_trilha_nome TEXT,
  p_convite_id TEXT,
  p_revanche BOOLEAN DEFAULT false
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  DELETE FROM notificacoes
  WHERE profile_id = p_para_id
    AND tipo = 'desafio_duelo'
    AND lida = false
    AND data->>'de_id' = auth.uid()::text;

  RETURN criar_notificacao(
    p_para_id,
    'desafio_duelo',
    CASE
      WHEN p_revanche THEN p_de_nome || ' pediu revanche!'
      ELSE p_de_nome || ' te desafiou!'
    END,
    CASE
      WHEN p_revanche THEN 'Aceite a revanche na Arena em ' || p_trilha_nome || '.'
      ELSE 'Aceite o duelo na Arena em ' || p_trilha_nome || '.'
    END,
    '⚔️',
    jsonb_build_object(
      'convite_id', p_convite_id,
      'de_id', auth.uid(),
      'de_nome', p_de_nome,
      'trilha_nome', p_trilha_nome,
      'revanche', COALESCE(p_revanche, false)
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.notificar_desafio_duelo(UUID, TEXT, TEXT, TEXT, BOOLEAN) TO authenticated;

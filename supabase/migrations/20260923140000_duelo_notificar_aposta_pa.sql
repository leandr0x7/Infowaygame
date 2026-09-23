-- Convite de duelo: texto e payload com aposta de PA.

DROP FUNCTION IF EXISTS public.notificar_desafio_duelo(UUID, TEXT, TEXT, TEXT, BOOLEAN);

CREATE OR REPLACE FUNCTION public.notificar_desafio_duelo(
  p_para_id UUID,
  p_de_nome TEXT,
  p_trilha_nome TEXT,
  p_convite_id TEXT,
  p_revanche BOOLEAN DEFAULT false,
  p_aposta_pa INTEGER DEFAULT 0
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'pg_temp'
AS $$
DECLARE
  v_aposta INT := greatest(0, coalesce(p_aposta_pa, 0));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  DELETE FROM public.notificacoes
  WHERE profile_id = p_para_id
    AND tipo = 'desafio_duelo'
    AND lida = false
    AND data->>'de_id' = auth.uid()::text;

  RETURN public.criar_notificacao(
    p_para_id,
    'desafio_duelo',
    CASE
      WHEN p_revanche THEN p_de_nome || ' pediu revanche!'
      ELSE p_de_nome || ' te desafiou!'
    END,
    CASE
      WHEN v_aposta > 0 AND p_revanche THEN
        'Aceite a revanche na Arena em ' || p_trilha_nome || ' — vale ' || v_aposta || ' PA.'
      WHEN v_aposta > 0 THEN
        'Aceite o duelo na Arena em ' || p_trilha_nome || ' — vale ' || v_aposta || ' PA. Quem ganhar leva os pontos.'
      WHEN p_revanche THEN
        'Aceite a revanche na Arena em ' || p_trilha_nome || '.'
      ELSE
        'Aceite o duelo na Arena em ' || p_trilha_nome || '.'
    END,
    '⚔️',
    jsonb_build_object(
      'convite_id', p_convite_id,
      'de_id', auth.uid(),
      'de_nome', p_de_nome,
      'trilha_nome', p_trilha_nome,
      'revanche', coalesce(p_revanche, false),
      'aposta_pa', v_aposta
    )
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.notificar_desafio_duelo(UUID, TEXT, TEXT, TEXT, BOOLEAN, INTEGER) TO authenticated;

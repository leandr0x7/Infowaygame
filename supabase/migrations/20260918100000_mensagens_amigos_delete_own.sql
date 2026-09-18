-- Remetente pode apagar a própria mensagem no chat entre amigos.

DROP POLICY IF EXISTS mensagens_amigos_delete ON public.mensagens_amigos;
CREATE POLICY mensagens_amigos_delete ON public.mensagens_amigos
  FOR DELETE TO authenticated
  USING (auth.uid() = remetente_id);

GRANT DELETE ON public.mensagens_amigos TO authenticated;

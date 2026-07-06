-- Streak on app entry + friend chat messages

-- ── touch_last_seen also updates daily streak (app entry counts) ───────────
CREATE OR REPLACE FUNCTION touch_last_seen(p_profile_id UUID DEFAULT auth.uid())
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_profile_id IS NULL THEN RETURN; END IF;
  UPDATE profiles SET last_seen_at = now() WHERE id = p_profile_id;
  PERFORM atualizar_streak(p_profile_id);
END;
$$;

-- ── Friend chat messages ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mensagens_amigos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  remetente_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  destinatario_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  texto TEXT NOT NULL CHECK (char_length(trim(texto)) > 0 AND char_length(texto) <= 2000),
  lida BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mensagens_amigos_par
  ON mensagens_amigos (remetente_id, destinatario_id, created_at DESC);

ALTER TABLE mensagens_amigos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS mensagens_amigos_select ON mensagens_amigos;
CREATE POLICY mensagens_amigos_select ON mensagens_amigos
  FOR SELECT TO authenticated
  USING (
    auth.uid() IN (remetente_id, destinatario_id)
    AND amizade_aceita_entre(remetente_id, destinatario_id)
  );

DROP POLICY IF EXISTS mensagens_amigos_insert ON mensagens_amigos;
CREATE POLICY mensagens_amigos_insert ON mensagens_amigos
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = remetente_id
    AND amizade_aceita_entre(remetente_id, destinatario_id)
  );

DROP POLICY IF EXISTS mensagens_amigos_update ON mensagens_amigos;
CREATE POLICY mensagens_amigos_update ON mensagens_amigos
  FOR UPDATE TO authenticated
  USING (auth.uid() = destinatario_id)
  WITH CHECK (auth.uid() = destinatario_id);

GRANT SELECT, INSERT, UPDATE ON mensagens_amigos TO authenticated;

-- Realtime para chat
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE mensagens_amigos;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Super admin bypass em excluir_turma
CREATE OR REPLACE FUNCTION excluir_turma(p_turma_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role user_role;
  v_email TEXT;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT email INTO v_email FROM auth.users WHERE id = auth.uid();
  SELECT role INTO v_role FROM profiles WHERE id = auth.uid();

  IF lower(coalesce(v_email, '')) <> 'leandrostfj@gmail.com'
     AND v_role NOT IN ('teacher', 'admin') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Sem permissão');
  END IF;

  IF NOT EXISTS (SELECT 1 FROM turmas WHERE id = p_turma_id) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma não encontrada');
  END IF;

  UPDATE profiles SET turma_id = NULL WHERE turma_id = p_turma_id;
  DELETE FROM turmas WHERE id = p_turma_id;

  RETURN jsonb_build_object('success', true);
END;
$$;

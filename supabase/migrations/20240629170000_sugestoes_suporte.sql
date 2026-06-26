-- Sugestões enviadas pelos alunos na página de suporte

CREATE TABLE IF NOT EXISTS sugestoes_sistema (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  categoria TEXT NOT NULL,
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT sugestoes_categoria_check CHECK (
    categoria IN ('animacoes', 'avatares', 'competicao', 'assuntos', 'social', 'geral')
  ),
  CONSTRAINT sugestoes_titulo_len CHECK (char_length(trim(titulo)) >= 3),
  CONSTRAINT sugestoes_mensagem_len CHECK (char_length(trim(mensagem)) >= 10)
);

CREATE INDEX IF NOT EXISTS idx_sugestoes_profile ON sugestoes_sistema(profile_id, created_at DESC);

ALTER TABLE sugestoes_sistema ENABLE ROW LEVEL SECURITY;

CREATE POLICY "sugestoes_insert_own" ON sugestoes_sistema
  FOR INSERT WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "sugestoes_select_own" ON sugestoes_sistema
  FOR SELECT USING (auth.uid() = profile_id);

CREATE OR REPLACE FUNCTION enviar_sugestao_sistema(
  p_categoria TEXT,
  p_titulo TEXT,
  p_mensagem TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  IF p_categoria NOT IN ('animacoes', 'avatares', 'competicao', 'assuntos', 'social', 'geral') THEN
    RETURN jsonb_build_object('success', false, 'error', 'Categoria inválida');
  END IF;

  IF char_length(trim(p_titulo)) < 3 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Título muito curto');
  END IF;

  IF char_length(trim(p_mensagem)) < 10 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Mensagem muito curta');
  END IF;

  INSERT INTO sugestoes_sistema (profile_id, categoria, titulo, mensagem)
  VALUES (v_uid, p_categoria, trim(p_titulo), trim(p_mensagem));

  RETURN jsonb_build_object('success', true);
END;
$$;

GRANT EXECUTE ON FUNCTION enviar_sugestao_sistema(TEXT, TEXT, TEXT) TO authenticated;

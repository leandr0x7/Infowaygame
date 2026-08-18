-- Documentos livres do Word Online (Computador). Fora da Arena e de atividades.

CREATE TABLE IF NOT EXISTS public.documentos_word (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL DEFAULT 'Documento sem título',
  html TEXT NOT NULL DEFAULT '<p><br></p>',
  layout JSONB NOT NULL DEFAULT '{"mode":"mobile","orientation":"portrait","margins":"normal"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documentos_word_profile
  ON public.documentos_word (profile_id, updated_at DESC);

ALTER TABLE public.documentos_word ENABLE ROW LEVEL SECURITY;

CREATE POLICY documentos_word_own
  ON public.documentos_word
  FOR ALL
  TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

COMMENT ON TABLE public.documentos_word IS
  'Word Online: documentos livres do aluno. Não entra na Arena nem em atividades.';

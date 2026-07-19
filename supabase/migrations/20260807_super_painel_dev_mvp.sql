-- Super Painel Dev (leandrostfj@gmail.com)
-- Audit, alunos, liberacoes/marcar atividades, codigos bonus_pontos

CREATE OR REPLACE FUNCTION public.is_painel_dev()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_email text;
BEGIN
  SELECT lower(email) INTO v_email
  FROM auth.users
  WHERE id = auth.uid();

  RETURN coalesce(v_email, '') = 'leandrostfj@gmail.com';
END;
$$;

REVOKE ALL ON FUNCTION public.is_painel_dev() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_painel_dev() TO authenticated;

CREATE TABLE IF NOT EXISTS public.painel_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  acao TEXT NOT NULL,
  alvo_tipo TEXT,
  alvo_id TEXT,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS painel_audit_log_created_idx
  ON public.painel_audit_log (created_at DESC);

ALTER TABLE public.painel_audit_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS painel_audit_select_dev ON public.painel_audit_log;
CREATE POLICY painel_audit_select_dev ON public.painel_audit_log
  FOR SELECT TO authenticated
  USING (public.is_painel_dev());

CREATE OR REPLACE FUNCTION public.painel_audit(
  p_acao TEXT,
  p_alvo_tipo TEXT DEFAULT NULL,
  p_alvo_id TEXT DEFAULT NULL,
  p_payload JSONB DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  INSERT INTO public.painel_audit_log (actor_id, acao, alvo_tipo, alvo_id, payload_json)
  VALUES (auth.uid(), p_acao, p_alvo_tipo, p_alvo_id, coalesce(p_payload, '{}'::jsonb));
END;
$$;

REVOKE ALL ON FUNCTION public.painel_audit(TEXT, TEXT, TEXT, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.painel_audit(TEXT, TEXT, TEXT, JSONB) TO authenticated;

-- Liberacoes manuais (bypass 7 dias)
CREATE TABLE IF NOT EXISTS public.atividade_liberacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  atividade_id UUID NOT NULL REFERENCES public.atividades(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  liberado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT atividade_liberacoes_alvo_chk CHECK (
    (turma_id IS NOT NULL AND profile_id IS NULL)
    OR (turma_id IS NULL AND profile_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS atividade_liberacoes_atividade_idx
  ON public.atividade_liberacoes (atividade_id);

ALTER TABLE public.atividade_liberacoes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS atividade_liberacoes_select ON public.atividade_liberacoes;
CREATE POLICY atividade_liberacoes_select ON public.atividade_liberacoes
  FOR SELECT TO authenticated
  USING (
    public.is_painel_dev()
    OR profile_id = auth.uid()
    OR (
      turma_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM profiles p
        WHERE p.id = auth.uid() AND p.turma_id = atividade_liberacoes.turma_id
      )
    )
  );

-- Codigos / QR
CREATE TABLE IF NOT EXISTS public.painel_codigos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo TEXT NOT NULL UNIQUE,
  tipo TEXT NOT NULL DEFAULT 'bonus_pontos'
    CHECK (tipo IN ('bonus_pontos')),
  pontos INT NOT NULL CHECK (pontos > 0 AND pontos <= 500),
  mensagem_sucesso TEXT NOT NULL DEFAULT 'Parabéns! Você recebeu pontos na Arena.',
  mensagem_login TEXT,
  max_usos INT,
  max_por_aluno INT NOT NULL DEFAULT 1,
  ativo BOOLEAN NOT NULL DEFAULT true,
  expira_em TIMESTAMPTZ,
  criado_por UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.painel_codigos_resgates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  codigo_id UUID NOT NULL REFERENCES public.painel_codigos(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  pontos_aplicados INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (codigo_id, profile_id)
);

CREATE INDEX IF NOT EXISTS painel_codigos_resgates_codigo_idx
  ON public.painel_codigos_resgates (codigo_id);

ALTER TABLE public.painel_codigos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.painel_codigos_resgates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS painel_codigos_dev ON public.painel_codigos;
CREATE POLICY painel_codigos_dev ON public.painel_codigos
  FOR ALL TO authenticated
  USING (public.is_painel_dev())
  WITH CHECK (public.is_painel_dev());

DROP POLICY IF EXISTS painel_codigos_resgates_dev ON public.painel_codigos_resgates;
CREATE POLICY painel_codigos_resgates_dev ON public.painel_codigos_resgates
  FOR SELECT TO authenticated
  USING (public.is_painel_dev() OR profile_id = auth.uid());

-- Liberacao no helper de 7 dias
CREATE OR REPLACE FUNCTION public.atividade_esta_liberada(
  p_profile_id UUID,
  p_atividade_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_ordem INT;
  v_prev_id UUID;
  v_prev_concluida TIMESTAMPTZ;
  v_turma UUID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM atividade_respostas ar
    WHERE ar.profile_id = p_profile_id AND ar.atividade_id = p_atividade_id
  ) THEN
    RETURN true;
  END IF;

  SELECT turma_id INTO v_turma FROM profiles WHERE id = p_profile_id;

  IF EXISTS (
    SELECT 1 FROM atividade_liberacoes al
    WHERE al.atividade_id = p_atividade_id
      AND (
        al.profile_id = p_profile_id
        OR (al.turma_id IS NOT NULL AND al.turma_id = v_turma)
      )
  ) THEN
    RETURN true;
  END IF;

  SELECT a.ordem_global INTO v_ordem
  FROM atividades a
  WHERE a.id = p_atividade_id AND a.ativo = true;

  IF v_ordem IS NULL THEN
    RETURN false;
  END IF;

  SELECT a.id INTO v_prev_id
  FROM atividades a
  WHERE a.ativo = true AND a.ordem_global < v_ordem
  ORDER BY a.ordem_global DESC
  LIMIT 1;

  IF v_prev_id IS NULL THEN
    RETURN true;
  END IF;

  SELECT ar.concluida_em INTO v_prev_concluida
  FROM atividade_respostas ar
  WHERE ar.profile_id = p_profile_id AND ar.atividade_id = v_prev_id;

  IF v_prev_concluida IS NULL THEN
    RETURN false;
  END IF;

  RETURN now() >= (v_prev_concluida + INTERVAL '7 days');
END;
$$;

-- Trigger: Dev pode inserir resposta por outro aluno
CREATE OR REPLACE FUNCTION public.trg_atividade_resposta_intervalo()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RETURN NEW;
  END IF;

  IF NEW.profile_id IS DISTINCT FROM auth.uid()
     AND NOT public.is_teacher_or_admin()
     AND NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Não autorizado a responder por outro aluno';
  END IF;

  IF NOT public.atividade_esta_liberada(NEW.profile_id, NEW.atividade_id)
     AND NOT public.is_painel_dev() THEN
    RAISE EXCEPTION 'Atividade ainda não liberada (aguarde o intervalo de 7 dias)';
  END IF;

  RETURN NEW;
END;
$$;

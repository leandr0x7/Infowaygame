-- Código universal de convite + campos de matrícula + atividades semanais

-- ---------------------------------------------------------------------------
-- Convite universal (INFO2026 para todos os alunos)
-- ---------------------------------------------------------------------------
ALTER TABLE invite_codes
  ALTER COLUMN turma_id DROP NOT NULL;

ALTER TABLE invite_codes
  ADD COLUMN IF NOT EXISTS universal BOOLEAN NOT NULL DEFAULT false;

-- Perfil: dados informados no cadastro (espelham a turma escolhida)
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS dia_semana TEXT,
  ADD COLUMN IF NOT EXISTS turno TEXT,
  ADD COLUMN IF NOT EXISTS professor_nome TEXT;

-- ---------------------------------------------------------------------------
-- Atividades (tarefas abertas da apostila)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS atividades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  prompt TEXT NOT NULL,
  modulo_id UUID REFERENCES modulos(id) ON DELETE CASCADE,
  licao_id UUID REFERENCES licoes(id) ON DELETE SET NULL,
  semana INT NOT NULL CHECK (semana >= 1),
  ordem INT NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_atividades_semana ON atividades(semana, ordem);
CREATE INDEX IF NOT EXISTS idx_atividades_modulo ON atividades(modulo_id);

CREATE TABLE IF NOT EXISTS atividade_respostas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  atividade_id UUID NOT NULL REFERENCES atividades(id) ON DELETE CASCADE,
  resposta_texto TEXT NOT NULL,
  concluida_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, atividade_id)
);

CREATE INDEX IF NOT EXISTS idx_atividade_respostas_profile
  ON atividade_respostas(profile_id);

-- ---------------------------------------------------------------------------
-- RPC: validar código (suporta universal)
-- ---------------------------------------------------------------------------
DROP FUNCTION IF EXISTS public.validar_codigo_convite(TEXT);

CREATE OR REPLACE FUNCTION validar_codigo_convite(p_code TEXT)
RETURNS TABLE (valido BOOLEAN, turma_nome TEXT, universal BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    (ic.ativo AND ic.uses_count < ic.max_uses
     AND (ic.expires_at IS NULL OR ic.expires_at > now())) AS valido,
    CASE
      WHEN ic.universal THEN 'Código válido — selecione sua turma abaixo'
      ELSE t.nome
    END AS turma_nome,
    ic.universal
  FROM invite_codes ic
  LEFT JOIN turmas t ON t.id = ic.turma_id
  WHERE upper(ic.code) = upper(trim(p_code))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::TEXT, false;
  END IF;
END;
$$;

-- ---------------------------------------------------------------------------
-- RPC: resgatar código (universal exige turma escolhida)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION resgatar_codigo_convite(
  p_code TEXT,
  p_turma_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_turma_id UUID;
  v_invite_id UUID;
  v_universal BOOLEAN;
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  SELECT ic.id, ic.turma_id, ic.universal
  INTO v_invite_id, v_turma_id, v_universal
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_invite_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  IF v_universal THEN
    IF p_turma_id IS NULL THEN
      RETURN jsonb_build_object('success', false, 'error', 'Selecione sua turma');
    END IF;

    SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
    IF v_turma.id IS NULL THEN
      RETURN jsonb_build_object('success', false, 'error', 'Turma inválida');
    END IF;

    v_turma_id := p_turma_id;
  ELSIF v_turma_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código sem turma vinculada');
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
  END IF;

  UPDATE profiles
  SET
    turma_id = v_turma_id,
    dia_semana = v_turma.dia_semana,
    turno = v_turma.turno,
    professor_nome = v_turma.professor_nome
  WHERE id = auth.uid();

  UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;

  PERFORM inicializar_progresso_aluno(auth.uid());

  RETURN jsonb_build_object('success', true, 'turma_id', v_turma_id);
END;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
ALTER TABLE atividades ENABLE ROW LEVEL SECURITY;
ALTER TABLE atividade_respostas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "atividades_select_authenticated"
  ON atividades FOR SELECT
  TO authenticated
  USING (ativo = true);

CREATE POLICY "atividades_manage_teacher"
  ON atividades FOR ALL
  USING (is_teacher_or_admin());

CREATE POLICY "atividade_respostas_select_own"
  ON atividade_respostas FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid() OR is_teacher_or_admin());

CREATE POLICY "atividade_respostas_insert_own"
  ON atividade_respostas FOR INSERT
  TO authenticated
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "atividade_respostas_update_own"
  ON atividade_respostas FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

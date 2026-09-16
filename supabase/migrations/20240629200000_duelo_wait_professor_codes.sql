-- Duelo: aguardar oponente antes de finalizar
-- Convites: audience student|teacher + código PROF2026

-- O histórico original cria o módulo social depois desta migration. Declarar
-- as tabelas-base aqui permite replay limpo; políticas, índices e Realtime
-- continuam centralizados na migration canônica do módulo social.
CREATE TABLE IF NOT EXISTS duelo_salas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  desafiante_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  desafiado_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  trilha_slug TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ativo',
  vencedor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  pontos_desafiante INT NOT NULL DEFAULT 0,
  pontos_desafiado INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  iniciada_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalizada_em TIMESTAMPTZ,
  CONSTRAINT duelo_salas_distintos CHECK (desafiante_id <> desafiado_id),
  CONSTRAINT duelo_salas_status_check CHECK (
    status IN ('aguardando', 'ativo', 'finalizado', 'cancelado')
  )
);

CREATE TABLE IF NOT EXISTS duelo_questoes (
  sala_id UUID NOT NULL REFERENCES duelo_salas(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  dificuldade TEXT NOT NULL,
  tempo_max_seg INT NOT NULL,
  PRIMARY KEY (sala_id, ordem)
);

CREATE TABLE IF NOT EXISTS duelo_respostas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sala_id UUID NOT NULL REFERENCES duelo_salas(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ordem INT NOT NULL,
  alternativa_id UUID REFERENCES alternativas(id) ON DELETE SET NULL,
  correta BOOLEAN NOT NULL DEFAULT false,
  pontos INT NOT NULL DEFAULT 0,
  tempo_ms INT NOT NULL,
  respondida_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (sala_id, profile_id, ordem)
);

-- ── Duelo: flags de prontidão ─────────────────────────────────────────────
ALTER TABLE duelo_salas
  ADD COLUMN IF NOT EXISTS desafiante_pronto BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS desafiado_pronto BOOLEAN NOT NULL DEFAULT false;

-- ── Convites: audience (student = INFO2026, teacher = PROF2026) ───────────
ALTER TABLE invite_codes
  ADD COLUMN IF NOT EXISTS audience TEXT NOT NULL DEFAULT 'student';

ALTER TABLE invite_codes
  DROP CONSTRAINT IF EXISTS invite_codes_audience_check;

ALTER TABLE invite_codes
  ADD CONSTRAINT invite_codes_audience_check
  CHECK (audience IN ('student', 'teacher'));

-- INFO2026 = código universal da ESCOLA (turma_id NULL, audience student)
UPDATE invite_codes SET
  turma_id = NULL,
  universal = true,
  audience = 'student',
  ativo = true
WHERE upper(code) = 'INFO2026';

INSERT INTO invite_codes (turma_id, code, max_uses, universal, audience)
VALUES (NULL, 'PROF2026', 100, true, 'teacher')
ON CONFLICT (code) DO UPDATE SET
  turma_id = NULL,
  universal = true,
  audience = 'teacher',
  ativo = true,
  max_uses = GREATEST(invite_codes.max_uses, 100);

-- ── RPC: validar código (filtra por audience) ─────────────────────────────
CREATE OR REPLACE FUNCTION validar_codigo_convite(
  p_code TEXT,
  p_audience TEXT DEFAULT 'student'
)
RETURNS TABLE (valido BOOLEAN, turma_nome TEXT, universal BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    (ic.ativo AND ic.uses_count < ic.max_uses
     AND (ic.expires_at IS NULL OR ic.expires_at > now())
     AND ic.audience = p_audience) AS valido,
    CASE
      WHEN ic.audience = 'teacher' THEN 'Código válido — cadastro de professor'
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

GRANT EXECUTE ON FUNCTION validar_codigo_convite(TEXT, TEXT) TO anon, authenticated;

-- ── RPC: listar nomes de professores (turmas) ─────────────────────────────
CREATE OR REPLACE FUNCTION listar_nomes_professores()
RETURNS JSONB
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(
    jsonb_agg(DISTINCT professor_nome ORDER BY professor_nome),
    '[]'::jsonb
  )
  FROM turmas
  WHERE professor_nome IS NOT NULL AND trim(professor_nome) <> '';
$$;

GRANT EXECUTE ON FUNCTION listar_nomes_professores() TO anon, authenticated;

-- ── RPC: alunos do professor (mesmo professor_nome nas turmas) ────────────
CREATE OR REPLACE FUNCTION listar_alunos_do_professor()
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_nome TEXT;
  v_result JSONB;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT display_name INTO v_nome FROM profiles WHERE id = v_uid;
  IF v_nome IS NULL OR trim(v_nome) = '' THEN
    RETURN '[]'::jsonb;
  END IF;

  SELECT coalesce(jsonb_agg(p.id ORDER BY p.display_name), '[]'::jsonb)
  INTO v_result
  FROM profiles p
  LEFT JOIN turmas t ON t.id = p.turma_id
  WHERE p.role = 'student'
    AND normalize_turma_field(coalesce(p.professor_nome, t.professor_nome))
      = normalize_turma_field(v_nome);

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION listar_alunos_do_professor() TO authenticated;

-- ── RPC: resgatar código (student ou teacher) ─────────────────────────────
CREATE OR REPLACE FUNCTION resgatar_codigo_convite(
  p_code TEXT,
  p_turma_id UUID DEFAULT NULL,
  p_professor_nome TEXT DEFAULT NULL,
  p_dia_semana TEXT DEFAULT NULL,
  p_turno TEXT DEFAULT NULL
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
  v_audience TEXT;
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Perfil não encontrado');
  END IF;

  SELECT ic.id, ic.turma_id, ic.universal, ic.audience
  INTO v_invite_id, v_turma_id, v_universal, v_audience
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_invite_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  IF v_audience = 'teacher' THEN
    UPDATE profiles SET role = 'teacher' WHERE id = auth.uid();
    UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;
    RETURN jsonb_build_object('success', true, 'role', 'teacher');
  END IF;

  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  IF v_universal THEN
    IF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
    ELSIF p_professor_nome IS NOT NULL AND p_dia_semana IS NOT NULL AND p_turno IS NOT NULL THEN
      v_turma_id := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
      SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    ELSE
      RETURN jsonb_build_object('success', false, 'error', 'Selecione professor, dia e horário');
    END IF;
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
  END IF;

  IF v_turma.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma não encontrada');
  END IF;

  UPDATE profiles SET
    turma_id = v_turma.id,
    curso = v_turma.curso,
    dia_semana = v_turma.dia_semana,
    turno = v_turma.turno,
    professor_nome = v_turma.professor_nome
  WHERE id = auth.uid();

  UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;

  PERFORM inicializar_progresso_aluno(auth.uid());

  RETURN jsonb_build_object(
    'success', true,
    'turma_nome', v_turma.nome,
    'turma_id', v_turma.id
  );
END;
$$;

-- ── RPC: resgatar sem sessão (signup API / service_role) ──────────────────
CREATE OR REPLACE FUNCTION resgatar_codigo_convite_para_usuario(
  p_user_id UUID,
  p_code TEXT,
  p_turma_id UUID DEFAULT NULL,
  p_professor_nome TEXT DEFAULT NULL,
  p_dia_semana TEXT DEFAULT NULL,
  p_turno TEXT DEFAULT NULL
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
  v_audience TEXT;
  v_profile profiles%ROWTYPE;
  v_turma turmas%ROWTYPE;
  v_retry INT := 0;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Usuário inválido');
  END IF;

  LOOP
    SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
    EXIT WHEN FOUND OR v_retry >= 5;
    PERFORM pg_sleep(0.2);
    v_retry := v_retry + 1;
  END LOOP;

  IF NOT FOUND THEN
    INSERT INTO profiles (id, username, display_name, role, codigo_aluno)
    VALUES (
      p_user_id,
      'aluno' || substr(replace(p_user_id::text, '-', ''), 1, 8),
      'Aluno',
      'student',
      gerar_codigo_aluno()
    )
    ON CONFLICT (id) DO NOTHING;

    SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('success', false, 'error', 'Perfil não encontrado');
    END IF;
  END IF;

  SELECT ic.id, ic.turma_id, ic.universal, ic.audience
  INTO v_invite_id, v_turma_id, v_universal, v_audience
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_invite_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  IF v_audience = 'teacher' THEN
    UPDATE profiles SET role = 'teacher' WHERE id = p_user_id;
    UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;
    RETURN jsonb_build_object('success', true, 'role', 'teacher');
  END IF;

  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  IF v_universal THEN
    IF p_turma_id IS NOT NULL THEN
      SELECT * INTO v_turma FROM turmas WHERE id = p_turma_id;
    ELSIF p_professor_nome IS NOT NULL AND p_dia_semana IS NOT NULL AND p_turno IS NOT NULL THEN
      v_turma_id := obter_ou_criar_turma(p_professor_nome, p_dia_semana, p_turno);
      SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
    ELSE
      RETURN jsonb_build_object('success', false, 'error', 'Selecione professor, dia e horário');
    END IF;
  ELSE
    SELECT * INTO v_turma FROM turmas WHERE id = v_turma_id;
  END IF;

  IF v_turma.id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma não encontrada');
  END IF;

  UPDATE profiles SET
    turma_id = v_turma.id,
    curso = v_turma.curso,
    dia_semana = v_turma.dia_semana,
    turno = v_turma.turno,
    professor_nome = v_turma.professor_nome
  WHERE id = p_user_id;

  UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;

  PERFORM inicializar_progresso_aluno(p_user_id);

  RETURN jsonb_build_object(
    'success', true,
    'turma_nome', v_turma.nome,
    'turma_id', v_turma.id
  );
END;
$$;

-- ── RPC: finalizar duelo (aguarda oponente) ───────────────────────────────
CREATE OR REPLACE FUNCTION finalizar_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_meus_pontos INT;
  v_oponente_pontos INT;
  v_acertos INT;
  v_total INT;
  v_total_questoes INT;
  v_vencedor UUID;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas
  WHERE id = p_sala_id FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*) INTO v_total_questoes FROM duelo_questoes WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  IF v_sala.status = 'finalizado' THEN
    RETURN jsonb_build_object(
      'ja_finalizado', true,
      'aguardando', false,
      'vencedor_id', v_sala.vencedor_id,
      'empate', v_sala.vencedor_id IS NULL,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes),
      'sou_vencedor', v_sala.vencedor_id = v_uid
    );
  END IF;

  IF v_uid = v_sala.desafiante_id THEN
    UPDATE duelo_salas SET desafiante_pronto = true WHERE id = p_sala_id;
  ELSE
    UPDATE duelo_salas SET desafiado_pronto = true WHERE id = p_sala_id;
  END IF;

  SELECT * INTO v_sala FROM duelo_salas WHERE id = p_sala_id;

  IF NOT (v_sala.desafiante_pronto AND v_sala.desafiado_pronto) THEN
    RETURN jsonb_build_object(
      'aguardando', true,
      'meus_pontos', v_meus_pontos,
      'oponente_pontos', v_oponente_pontos,
      'acertos', v_acertos,
      'total', coalesce(nullif(v_total, 0), v_total_questoes)
    );
  END IF;

  v_vencedor := CASE
    WHEN v_sala.pontos_desafiante > v_sala.pontos_desafiado THEN v_sala.desafiante_id
    WHEN v_sala.pontos_desafiado > v_sala.pontos_desafiante THEN v_sala.desafiado_id
    ELSE NULL
  END;

  UPDATE duelo_salas SET
    status = 'finalizado',
    finalizada_em = now(),
    vencedor_id = v_vencedor
  WHERE id = p_sala_id;

  RETURN jsonb_build_object(
    'aguardando', false,
    'vencedor_id', v_vencedor,
    'empate', v_vencedor IS NULL,
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', coalesce(nullif(v_total, 0), v_total_questoes),
    'sou_vencedor', v_vencedor = v_uid
  );
END;
$$;

-- ── RPC: status do duelo (poll / realtime complement) ─────────────────────
CREATE OR REPLACE FUNCTION obter_status_duelo(p_sala_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_sala duelo_salas%ROWTYPE;
  v_meus_pontos INT;
  v_oponente_pontos INT;
  v_acertos INT;
  v_total INT;
  v_total_questoes INT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;

  SELECT * INTO v_sala FROM duelo_salas WHERE id = p_sala_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Duelo não encontrado'; END IF;
  IF v_uid NOT IN (v_sala.desafiante_id, v_sala.desafiado_id) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*) INTO v_total_questoes FROM duelo_questoes WHERE sala_id = p_sala_id;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM duelo_respostas
  WHERE sala_id = p_sala_id AND profile_id = v_uid;

  IF v_uid = v_sala.desafiante_id THEN
    v_meus_pontos := v_sala.pontos_desafiante;
    v_oponente_pontos := v_sala.pontos_desafiado;
  ELSE
    v_meus_pontos := v_sala.pontos_desafiado;
    v_oponente_pontos := v_sala.pontos_desafiante;
  END IF;

  RETURN jsonb_build_object(
    'status', v_sala.status,
    'desafiante_pronto', v_sala.desafiante_pronto,
    'desafiado_pronto', v_sala.desafiado_pronto,
    'aguardando', v_sala.status = 'ativo'
      AND (
        (v_uid = v_sala.desafiante_id AND v_sala.desafiante_pronto AND NOT v_sala.desafiado_pronto)
        OR (v_uid = v_sala.desafiado_id AND v_sala.desafiado_pronto AND NOT v_sala.desafiante_pronto)
      ),
    'finalizado', v_sala.status = 'finalizado',
    'vencedor_id', v_sala.vencedor_id,
    'empate', v_sala.vencedor_id IS NULL AND v_sala.status = 'finalizado',
    'meus_pontos', v_meus_pontos,
    'oponente_pontos', v_oponente_pontos,
    'acertos', v_acertos,
    'total', coalesce(nullif(v_total, 0), v_total_questoes),
    'sou_vencedor', v_sala.vencedor_id = v_uid
  );
END;
$$;

GRANT EXECUTE ON FUNCTION obter_status_duelo(UUID) TO authenticated;

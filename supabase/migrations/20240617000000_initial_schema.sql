-- Infoway Duolingo — Schema inicial
-- Premissas: auth por código de turma, ofensiva semanal, ranking por XP semanal

-- Enums
CREATE TYPE user_role AS ENUM ('student', 'teacher', 'admin');
CREATE TYPE licao_status AS ENUM ('locked', 'available', 'completed');
CREATE TYPE licao_tipo AS ENUM ('lesson', 'review', 'boss');
CREATE TYPE questao_tipo AS ENUM ('multipla_escolha', 'verdadeiro_falso');
CREATE TYPE xp_fonte AS ENUM ('quiz', 'bonus_streak', 'daily');

-- Turmas
CREATE TABLE turmas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  ano_letivo TEXT NOT NULL DEFAULT to_char(now(), 'YYYY'),
  professor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Códigos de convite
CREATE TABLE invite_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID NOT NULL REFERENCES turmas(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  max_uses INT NOT NULL DEFAULT 50,
  uses_count INT NOT NULL DEFAULT 0,
  expires_at TIMESTAMPTZ,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT invite_uses_valid CHECK (uses_count <= max_uses)
);

-- Perfis (1:1 com auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT,
  role user_role NOT NULL DEFAULT 'student',
  turma_id UUID REFERENCES turmas(id) ON DELETE SET NULL,
  xp_total INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT username_format CHECK (username ~ '^[a-z0-9_]{3,20}$')
);

-- Trilhas didáticas
CREATE TABLE trilhas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  descricao TEXT,
  icone TEXT DEFAULT 'book',
  ordem INT NOT NULL DEFAULT 0,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE modulos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trilha_id UUID NOT NULL REFERENCES trilhas(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  subtitulo TEXT,
  ordem INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE licoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  modulo_id UUID NOT NULL REFERENCES modulos(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  tipo licao_tipo NOT NULL DEFAULT 'lesson',
  ordem INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  licao_id UUID NOT NULL UNIQUE REFERENCES licoes(id) ON DELETE CASCADE,
  xp_base INT NOT NULL DEFAULT 20,
  tempo_estimado_min INT NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE questoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  enunciado TEXT NOT NULL,
  tipo questao_tipo NOT NULL DEFAULT 'multipla_escolha',
  ordem INT NOT NULL DEFAULT 0,
  explicacao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE alternativas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  texto TEXT NOT NULL,
  correta BOOLEAN NOT NULL DEFAULT false,
  ordem INT NOT NULL DEFAULT 0
);

-- Progresso e gamificação
CREATE TABLE progresso_licao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  licao_id UUID NOT NULL REFERENCES licoes(id) ON DELETE CASCADE,
  status licao_status NOT NULL DEFAULT 'locked',
  melhor_nota NUMERIC(5,2),
  tentativas INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, licao_id)
);

CREATE TABLE tentativas_quiz (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  iniciado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  finalizado_em TIMESTAMPTZ,
  acertos INT,
  total INT,
  xp_ganho INT DEFAULT 0
);

CREATE TABLE respostas_aluno (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tentativa_id UUID NOT NULL REFERENCES tentativas_quiz(id) ON DELETE CASCADE,
  questao_id UUID NOT NULL REFERENCES questoes(id) ON DELETE CASCADE,
  alternativa_id UUID REFERENCES alternativas(id) ON DELETE SET NULL,
  correta BOOLEAN NOT NULL DEFAULT false,
  UNIQUE (tentativa_id, questao_id)
);

CREATE TABLE xp_eventos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  fonte xp_fonte NOT NULL,
  referencia_id UUID,
  xp INT NOT NULL CHECK (xp > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE streaks (
  profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  semanas_consecutivas INT NOT NULL DEFAULT 0,
  ultima_semana_ativa TEXT,
  recorde INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  icone TEXT NOT NULL DEFAULT 'award',
  criterio JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE badges_usuario (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  desbloqueado_em TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, badge_id)
);

CREATE TABLE ligas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL,
  ordem INT NOT NULL DEFAULT 0
);

CREATE TABLE ranking_semanal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  liga_id UUID REFERENCES ligas(id) ON DELETE SET NULL,
  semana_inicio DATE NOT NULL,
  xp_semana INT NOT NULL DEFAULT 0,
  posicao INT,
  promovido BOOLEAN DEFAULT false,
  rebaixado BOOLEAN DEFAULT false,
  UNIQUE (profile_id, semana_inicio)
);

-- Índices
CREATE INDEX idx_profiles_turma ON profiles(turma_id);
CREATE INDEX idx_profiles_xp ON profiles(xp_total DESC);
CREATE INDEX idx_xp_eventos_profile_created ON xp_eventos(profile_id, created_at DESC);
CREATE INDEX idx_progresso_profile ON progresso_licao(profile_id);
CREATE INDEX idx_licoes_modulo_ordem ON licoes(modulo_id, ordem);
CREATE INDEX idx_questoes_quiz ON questoes(quiz_id, ordem);

-- Helper: verifica se usuário é professor/admin
CREATE OR REPLACE FUNCTION is_teacher_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('teacher', 'admin')
  );
$$;

-- Trigger: criar profile ao registrar
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
  suffix INT := 0;
BEGIN
  base_username := lower(regexp_replace(
    coalesce(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    '[^a-z0-9_]', '', 'g'
  ));
  IF length(base_username) < 3 THEN
    base_username := 'aluno';
  END IF;
  base_username := left(base_username, 16);
  final_username := base_username;

  WHILE EXISTS (SELECT 1 FROM profiles WHERE username = final_username) LOOP
    suffix := suffix + 1;
    final_username := base_username || suffix::text;
  END LOOP;

  INSERT INTO profiles (id, username, display_name)
  VALUES (
    NEW.id,
    final_username,
    coalesce(NEW.raw_user_meta_data->>'display_name', final_username)
  );

  INSERT INTO streaks (profile_id) VALUES (NEW.id);

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- RPC: validar código de convite (público, sem expor dados sensíveis)
CREATE OR REPLACE FUNCTION validar_codigo_convite(p_code TEXT)
RETURNS TABLE (valido BOOLEAN, turma_nome TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    (ic.ativo AND ic.uses_count < ic.max_uses
     AND (ic.expires_at IS NULL OR ic.expires_at > now())) AS valido,
    t.nome AS turma_nome
  FROM invite_codes ic
  JOIN turmas t ON t.id = ic.turma_id
  WHERE upper(ic.code) = upper(trim(p_code))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::TEXT;
  END IF;
END;
$$;

-- RPC: resgatar código após cadastro
CREATE OR REPLACE FUNCTION resgatar_codigo_convite(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_turma_id UUID;
  v_invite_id UUID;
  v_profile profiles%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Não autenticado');
  END IF;

  SELECT * INTO v_profile FROM profiles WHERE id = auth.uid();
  IF v_profile.turma_id IS NOT NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Turma já vinculada');
  END IF;

  SELECT ic.id, ic.turma_id INTO v_invite_id, v_turma_id
  FROM invite_codes ic
  WHERE upper(ic.code) = upper(trim(p_code))
    AND ic.ativo = true
    AND ic.uses_count < ic.max_uses
    AND (ic.expires_at IS NULL OR ic.expires_at > now())
  FOR UPDATE;

  IF v_turma_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Código inválido ou expirado');
  END IF;

  UPDATE profiles SET turma_id = v_turma_id WHERE id = auth.uid();
  UPDATE invite_codes SET uses_count = uses_count + 1 WHERE id = v_invite_id;

  -- Desbloquear primeira lição da trilha demo
  PERFORM inicializar_progresso_aluno(auth.uid());

  RETURN jsonb_build_object('success', true, 'turma_id', v_turma_id);
END;
$$;

-- Inicializar progresso: primeira lição available, resto locked
CREATE OR REPLACE FUNCTION inicializar_progresso_aluno(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_first_licao UUID;
BEGIN
  SELECT l.id INTO v_first_licao
  FROM licoes l
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id
  WHERE t.ativo = true
  ORDER BY t.ordem, m.ordem, l.ordem
  LIMIT 1;

  IF v_first_licao IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO progresso_licao (profile_id, licao_id, status)
  SELECT p_profile_id, l.id,
    CASE WHEN l.id = v_first_licao THEN 'available'::licao_status ELSE 'locked'::licao_status END
  FROM licoes l
  JOIN modulos m ON m.id = l.modulo_id
  JOIN trilhas t ON t.id = m.trilha_id
  WHERE t.ativo = true
  ON CONFLICT (profile_id, licao_id) DO NOTHING;
END;
$$;

-- Semana ISO como texto YYYY-Www
CREATE OR REPLACE FUNCTION iso_week_label(d DATE DEFAULT CURRENT_DATE)
RETURNS TEXT
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT to_char(d, 'IYYY') || '-W' || lpad(to_char(d, 'IW'), 2, '0');
$$;

CREATE OR REPLACE FUNCTION iso_week_start(d DATE DEFAULT CURRENT_DATE)
RETURNS DATE
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT date_trunc('week', d::timestamp)::date;
$$;

-- Atualizar streak semanal
CREATE OR REPLACE FUNCTION atualizar_streak(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_atual TEXT;
  v_anterior TEXT;
  v_streak streaks%ROWTYPE;
BEGIN
  v_atual := iso_week_label();
  v_anterior := iso_week_label(CURRENT_DATE - INTERVAL '7 days');

  SELECT * INTO v_streak FROM streaks WHERE profile_id = p_profile_id FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO streaks (profile_id, semanas_consecutivas, ultima_semana_ativa, recorde)
    VALUES (p_profile_id, 1, v_atual, 1);
    RETURN;
  END IF;

  IF v_streak.ultima_semana_ativa = v_atual THEN
    RETURN;
  END IF;

  IF v_streak.ultima_semana_ativa = v_anterior THEN
    UPDATE streaks SET
      semanas_consecutivas = semanas_consecutivas + 1,
      ultima_semana_ativa = v_atual,
      recorde = GREATEST(recorde, semanas_consecutivas + 1),
      updated_at = now()
    WHERE profile_id = p_profile_id;
  ELSE
    UPDATE streaks SET
      semanas_consecutivas = 1,
      ultima_semana_ativa = v_atual,
      recorde = GREATEST(recorde, 1),
      updated_at = now()
    WHERE profile_id = p_profile_id;
  END IF;
END;
$$;

-- Calcular XP
CREATE OR REPLACE FUNCTION calcular_xp_quiz(p_acertos INT, p_total INT, p_xp_base INT)
RETURNS INT
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  v_xp INT;
BEGIN
  IF p_total = 0 THEN RETURN 0; END IF;
  v_xp := round(p_xp_base * (p_acertos::numeric / p_total));
  IF p_acertos = p_total THEN
    v_xp := v_xp + 10;
  END IF;
  RETURN GREATEST(v_xp, 1);
END;
$$;

-- Finalizar quiz (XP, streak, desbloqueio)
CREATE OR REPLACE FUNCTION finalizar_quiz(p_tentativa_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tentativa tentativas_quiz%ROWTYPE;
  v_quiz quizzes%ROWTYPE;
  v_licao licoes%ROWTYPE;
  v_acertos INT;
  v_total INT;
  v_xp INT;
  v_nota NUMERIC;
  v_next_licao UUID;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Não autenticado';
  END IF;

  SELECT * INTO v_tentativa FROM tentativas_quiz
  WHERE id = p_tentativa_id AND profile_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tentativa não encontrada';
  END IF;

  IF v_tentativa.finalizado_em IS NOT NULL THEN
    RETURN jsonb_build_object('xp_ganho', v_tentativa.xp_ganho, 'already_finished', true);
  END IF;

  SELECT count(*) FILTER (WHERE correta), count(*)
  INTO v_acertos, v_total
  FROM respostas_aluno WHERE tentativa_id = p_tentativa_id;

  SELECT * INTO v_quiz FROM quizzes WHERE id = v_tentativa.quiz_id;
  v_xp := calcular_xp_quiz(v_acertos, v_total, v_quiz.xp_base);
  v_nota := CASE WHEN v_total > 0 THEN round(100.0 * v_acertos / v_total, 2) ELSE 0 END;

  UPDATE tentativas_quiz SET
    finalizado_em = now(),
    acertos = v_acertos,
    total = v_total,
    xp_ganho = v_xp
  WHERE id = p_tentativa_id;

  INSERT INTO xp_eventos (profile_id, fonte, referencia_id, xp)
  VALUES (auth.uid(), 'quiz', p_tentativa_id, v_xp);

  UPDATE profiles SET xp_total = xp_total + v_xp WHERE id = auth.uid();

  PERFORM atualizar_streak(auth.uid());

  SELECT * INTO v_licao FROM licoes WHERE id = v_quiz.licao_id;

  UPDATE progresso_licao SET
    status = 'completed',
    melhor_nota = GREATEST(coalesce(melhor_nota, 0), v_nota),
    tentativas = tentativas + 1,
    updated_at = now()
  WHERE profile_id = auth.uid() AND licao_id = v_licao.id;

  -- Próxima lição no mesmo módulo
  SELECT l.id INTO v_next_licao
  FROM licoes l
  WHERE l.modulo_id = v_licao.modulo_id AND l.ordem > v_licao.ordem
  ORDER BY l.ordem LIMIT 1;

  -- Se não há próxima no módulo, primeira do próximo módulo
  IF v_next_licao IS NULL THEN
    SELECT l.id INTO v_next_licao
    FROM licoes l
    JOIN modulos m ON m.id = l.modulo_id
    JOIN modulos m_atual ON m_atual.id = v_licao.modulo_id
    WHERE m.trilha_id = m_atual.trilha_id AND m.ordem > m_atual.ordem
    ORDER BY m.ordem, l.ordem LIMIT 1;
  END IF;

  IF v_next_licao IS NOT NULL THEN
    INSERT INTO progresso_licao (profile_id, licao_id, status)
    VALUES (auth.uid(), v_next_licao, 'available')
    ON CONFLICT (profile_id, licao_id)
    DO UPDATE SET status = 'available', updated_at = now()
    WHERE progresso_licao.status = 'locked';
  END IF;

  RETURN jsonb_build_object(
    'xp_ganho', v_xp,
    'acertos', v_acertos,
    'total', v_total,
    'nota', v_nota
  );
END;
$$;

-- View leaderboard semanal
CREATE OR REPLACE VIEW leaderboard_semanal
WITH (security_invoker = true)
AS
SELECT
  p.id AS profile_id,
  p.username,
  p.display_name,
  p.avatar_url,
  p.xp_total,
  coalesce(sum(xe.xp), 0)::int AS xp_semana,
  row_number() OVER (ORDER BY coalesce(sum(xe.xp), 0) DESC, p.xp_total DESC) AS posicao
FROM profiles p
LEFT JOIN xp_eventos xe ON xe.profile_id = p.id
  AND xe.created_at >= iso_week_start()
  AND xe.created_at < iso_week_start() + INTERVAL '7 days'
WHERE p.role = 'student' AND p.turma_id IS NOT NULL
GROUP BY p.id, p.username, p.display_name, p.avatar_url, p.xp_total;

-- Progresso por trilha (certificados)
CREATE OR REPLACE VIEW progresso_trilhas
WITH (security_invoker = true)
AS
SELECT
  pl.profile_id,
  t.id AS trilha_id,
  t.nome AS trilha_nome,
  t.slug,
  count(l.id) AS total_licoes,
  count(*) FILTER (WHERE prog.status = 'completed') AS licoes_concluidas,
  CASE WHEN count(l.id) > 0
    THEN round(100.0 * count(*) FILTER (WHERE prog.status = 'completed') / count(l.id), 0)
    ELSE 0
  END AS percentual
FROM trilhas t
JOIN modulos m ON m.trilha_id = t.id
JOIN licoes l ON l.modulo_id = m.id
CROSS JOIN (SELECT DISTINCT profile_id FROM progresso_licao) pl
LEFT JOIN progresso_licao prog ON prog.licao_id = l.id AND prog.profile_id = pl.profile_id
GROUP BY pl.profile_id, t.id, t.nome, t.slug;

-- RLS
ALTER TABLE turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE invite_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trilhas ENABLE ROW LEVEL SECURITY;
ALTER TABLE modulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE licoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE alternativas ENABLE ROW LEVEL SECURITY;
ALTER TABLE progresso_licao ENABLE ROW LEVEL SECURITY;
ALTER TABLE tentativas_quiz ENABLE ROW LEVEL SECURITY;
ALTER TABLE respostas_aluno ENABLE ROW LEVEL SECURITY;
ALTER TABLE xp_eventos ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges_usuario ENABLE ROW LEVEL SECURITY;
ALTER TABLE ligas ENABLE ROW LEVEL SECURITY;
ALTER TABLE ranking_semanal ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "profiles_select_public" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Turmas
CREATE POLICY "turmas_select" ON turmas FOR SELECT USING (true);
CREATE POLICY "turmas_teacher_all" ON turmas FOR ALL USING (is_teacher_or_admin());

-- Invite codes
CREATE POLICY "invite_select_teacher" ON invite_codes FOR SELECT USING (is_teacher_or_admin());
CREATE POLICY "invite_manage_teacher" ON invite_codes FOR ALL USING (is_teacher_or_admin());

-- Conteúdo didático: leitura para todos autenticados
CREATE POLICY "trilhas_select" ON trilhas FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "modulos_select" ON modulos FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "licoes_select" ON licoes FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "quizzes_select" ON quizzes FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "questoes_select" ON questoes FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "alternativas_select" ON alternativas FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "questoes_teacher" ON questoes FOR ALL USING (is_teacher_or_admin());
CREATE POLICY "alternativas_teacher" ON alternativas FOR ALL USING (is_teacher_or_admin());
CREATE POLICY "quizzes_teacher" ON quizzes FOR ALL USING (is_teacher_or_admin());
CREATE POLICY "licoes_teacher" ON licoes FOR ALL USING (is_teacher_or_admin());
CREATE POLICY "modulos_teacher" ON modulos FOR ALL USING (is_teacher_or_admin());
CREATE POLICY "trilhas_teacher" ON trilhas FOR ALL USING (is_teacher_or_admin());

-- Progresso
CREATE POLICY "progresso_own" ON progresso_licao FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "progresso_teacher" ON progresso_licao FOR SELECT USING (is_teacher_or_admin());
CREATE POLICY "progresso_insert_own" ON progresso_licao FOR INSERT WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "progresso_update_own" ON progresso_licao FOR UPDATE USING (auth.uid() = profile_id);

-- Tentativas e respostas
CREATE POLICY "tentativas_own" ON tentativas_quiz FOR ALL
  USING (auth.uid() = profile_id)
  WITH CHECK (auth.uid() = profile_id);
CREATE POLICY "tentativas_teacher_read" ON tentativas_quiz FOR SELECT USING (is_teacher_or_admin());

CREATE POLICY "respostas_own" ON respostas_aluno FOR ALL
USING (EXISTS (SELECT 1 FROM tentativas_quiz t WHERE t.id = tentativa_id AND t.profile_id = auth.uid()));

-- XP: somente leitura (insert via SECURITY DEFINER functions)
CREATE POLICY "xp_select_own" ON xp_eventos FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "xp_select_public_ranking" ON xp_eventos FOR SELECT USING (true);

-- Streaks
CREATE POLICY "streaks_select" ON streaks FOR SELECT USING (true);
CREATE POLICY "streaks_own" ON streaks FOR ALL USING (auth.uid() = profile_id);

-- Badges
CREATE POLICY "badges_select" ON badges FOR SELECT USING (true);
CREATE POLICY "badges_usuario_select" ON badges_usuario FOR SELECT USING (true);

-- Ligas e ranking
CREATE POLICY "ligas_select" ON ligas FOR SELECT USING (true);
CREATE POLICY "ranking_select" ON ranking_semanal FOR SELECT USING (true);

-- Grants para RPCs
GRANT EXECUTE ON FUNCTION validar_codigo_convite(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION resgatar_codigo_convite(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION finalizar_quiz(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION inicializar_progresso_aluno(UUID) TO authenticated;

-- Realtime para ranking
ALTER PUBLICATION supabase_realtime ADD TABLE xp_eventos;

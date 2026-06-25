-- Sistema de notificações in-app (estilo Duolingo)
-- Tipos: risco de ofensiva, inatividade, ultrapassagem no ranking,
-- subida para o Top 3, conquista de badge, genérica.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_notificacao') THEN
    CREATE TYPE tipo_notificacao AS ENUM (
      'streak_risco',
      'inatividade',
      'ultrapassagem',
      'subiu_ranking',
      'conquista',
      'generica'
    );
  END IF;
END$$;

CREATE TABLE IF NOT EXISTS notificacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tipo tipo_notificacao NOT NULL DEFAULT 'generica',
  titulo TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  icone TEXT,                      -- emoji/ícone opcional
  data JSONB NOT NULL DEFAULT '{}',-- payload (ex.: rival_id, posicao)
  lida BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notificacoes_profile
  ON notificacoes(profile_id, lida, created_at DESC);

ALTER TABLE notificacoes ENABLE ROW LEVEL SECURITY;

-- Aluno só vê / atualiza as próprias notificações.
DROP POLICY IF EXISTS "notificacoes_select_own" ON notificacoes;
CREATE POLICY "notificacoes_select_own" ON notificacoes
  FOR SELECT USING (auth.uid() = profile_id);

DROP POLICY IF EXISTS "notificacoes_update_own" ON notificacoes;
CREATE POLICY "notificacoes_update_own" ON notificacoes
  FOR UPDATE USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

-- Inserção apenas via funções SECURITY DEFINER (sem policy de INSERT direto).

-- Helper interno: cria notificação (chamado por funções SECURITY DEFINER).
CREATE OR REPLACE FUNCTION criar_notificacao(
  p_profile_id UUID,
  p_tipo tipo_notificacao,
  p_titulo TEXT,
  p_mensagem TEXT,
  p_icone TEXT DEFAULT NULL,
  p_data JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO notificacoes (profile_id, tipo, titulo, mensagem, icone, data)
  VALUES (p_profile_id, p_tipo, p_titulo, p_mensagem, p_icone, coalesce(p_data, '{}'))
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

-- Marcar uma notificação como lida.
CREATE OR REPLACE FUNCTION marcar_notificacao_lida(p_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE notificacoes SET lida = true
  WHERE id = p_id AND profile_id = auth.uid();
END;
$$;

-- Marcar todas como lidas.
CREATE OR REPLACE FUNCTION marcar_todas_notificacoes_lidas()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE notificacoes SET lida = true
  WHERE profile_id = auth.uid() AND lida = false;
END;
$$;

-- ── Função para CRON (pg_cron): gera notificações de inatividade/streak ──
-- Pode ser agendada, ex.:
--   SELECT cron.schedule('notif-inatividade','0 18 * * *',
--     $$ SELECT gerar_notificacoes_inatividade(); $$);
CREATE OR REPLACE FUNCTION gerar_notificacoes_inatividade()
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count INT := 0;
  v_semana_atual TEXT := iso_week_label();
  v_semana_anterior TEXT := iso_week_label(CURRENT_DATE - INTERVAL '7 days');
  r RECORD;
  v_ultima TIMESTAMPTZ;
  v_tem_xp_semana BOOLEAN;
BEGIN
  FOR r IN
    SELECT p.id, p.display_name, s.semanas_consecutivas, s.ultima_semana_ativa
    FROM profiles p
    LEFT JOIN streaks s ON s.profile_id = p.id
    WHERE p.role = 'student' AND p.turma_id IS NOT NULL
  LOOP
    SELECT max(created_at) INTO v_ultima
    FROM xp_eventos WHERE profile_id = r.id;

    SELECT EXISTS (
      SELECT 1 FROM xp_eventos
      WHERE profile_id = r.id
        AND created_at >= iso_week_start()
        AND created_at < iso_week_start() + INTERVAL '7 days'
    ) INTO v_tem_xp_semana;

    -- Risco de perder a ofensiva: tinha streak ativo na semana passada,
    -- mas ainda não praticou nesta semana.
    IF r.semanas_consecutivas > 0
       AND r.ultima_semana_ativa = v_semana_anterior
       AND NOT v_tem_xp_semana
       AND NOT EXISTS (
         SELECT 1 FROM notificacoes n
         WHERE n.profile_id = r.id AND n.tipo = 'streak_risco'
           AND n.created_at >= iso_week_start()
       )
    THEN
      PERFORM criar_notificacao(
        r.id, 'streak_risco',
        'Você vai perder sua ofensiva! 🔥',
        'Pratique hoje para manter sua sequência de ' || r.semanas_consecutivas || ' semana(s).',
        '🔥', jsonb_build_object('semanas', r.semanas_consecutivas)
      );
      v_count := v_count + 1;
    END IF;

    -- Inatividade: sem atividade há mais de 3 dias (1x por dia).
    IF (v_ultima IS NULL OR v_ultima < now() - INTERVAL '3 days')
       AND NOT EXISTS (
         SELECT 1 FROM notificacoes n
         WHERE n.profile_id = r.id AND n.tipo = 'inatividade'
           AND n.created_at >= now() - INTERVAL '1 day'
       )
    THEN
      PERFORM criar_notificacao(
        r.id, 'inatividade',
        'Faz tempo que você não pratica 👀',
        'Que tal uma rodada rápida na Arena para ganhar XP?',
        '👀', '{}'
      );
      v_count := v_count + 1;
    END IF;
  END LOOP;

  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION marcar_notificacao_lida(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION marcar_todas_notificacoes_lidas() TO authenticated;

-- Realtime para badge de não-lidas em tempo real.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'notificacoes'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE notificacoes;
  END IF;
END$$;

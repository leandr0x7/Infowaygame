-- Seed: 25 alunos demo + turmas variadas (dia / turno / professor) + PA Arena
-- DEPRECATED (2026-08-12): não executar em produção.
-- Contas demo foram removidas por 20260812_purge_demo_e_ranking_professor.sql
-- Senha padrão dos alunos demo: Demo@2026
-- Idempotente: ignora e-mails já existentes

-- ── Turmas demo ─────────────────────────────────────────────────────────────
INSERT INTO turmas (id, nome, ano_letivo, curso, turno, dia_semana, professor_nome) VALUES
  ('b1000000-0000-4000-8000-000000000001', 'Informática · Seg · 19:30 · Prof. Rayanne',  '2026', 'Informática', 'noite', 'Seg', 'Rayanne'),
  ('b1000000-0000-4000-8000-000000000002', 'Informática · Sáb · 08:00 · Prof. Rayanne',  '2026', 'Informática', 'manha', 'Sab', 'Rayanne'),
  ('b1000000-0000-4000-8000-000000000003', 'Informática · Ter · 19:30 · Prof. Hebert',  '2026', 'Informática', 'noite', 'Ter', 'Hebert'),
  ('b1000000-0000-4000-8000-000000000004', 'Informática · Qua · 19:30 · Prof. Hebert',  '2026', 'Informática', 'noite', 'Qua', 'Hebert'),
  ('b1000000-0000-4000-8000-000000000005', 'Informática · Qui · 19:30 · Prof. Lucas',   '2026', 'Informática', 'noite', 'Qui', 'Lucas'),
  ('b1000000-0000-4000-8000-000000000006', 'Informática · Sex · 19:30 · Prof. Lucas',   '2026', 'Informática', 'noite', 'Sex', 'Lucas'),
  ('b1000000-0000-4000-8000-000000000007', 'Informática · Seg · 19:30 · Prof. Leandro', '2026', 'Informática', 'noite', 'Seg', 'Leandro'),
  ('b1000000-0000-4000-8000-000000000008', 'Informática · Ter · 19:30 · Prof. Leandro', '2026', 'Informática', 'noite', 'Ter', 'Leandro'),
  ('b1000000-0000-4000-8000-000000000009', 'Informática · Qua · 19:30 · Prof. Luis',    '2026', 'Informática', 'noite', 'Qua', 'Luis'),
  ('b1000000-0000-4000-8000-00000000000a', 'Informática · Qui · 19:30 · Prof. Lailson', '2026', 'Informática', 'noite', 'Qui', 'Lailson'),
  ('b1000000-0000-4000-8000-00000000000b', 'Informática · Sex · 19:30 · Prof. Milton',  '2026', 'Informática', 'noite', 'Sex', 'Milton'),
  ('b1000000-0000-4000-8000-00000000000c', 'Informática · Sáb · 08:00 · Prof. Milton', '2026', 'Informática', 'manha', 'Sab', 'Milton')
ON CONFLICT (id) DO UPDATE SET
  nome = EXCLUDED.nome,
  curso = EXCLUDED.curso,
  turno = EXCLUDED.turno,
  dia_semana = EXCLUDED.dia_semana,
  professor_nome = EXCLUDED.professor_nome;

-- ── Função de seed (executar uma vez no SQL Editor ou via MCP) ───────────────
CREATE OR REPLACE FUNCTION seed_infoway_demo_alunos()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_temp_id UUID;
  v_liga_id UUID;
  v_cohorte_id UUID;
  v_created INT := 0;
  v_updated INT := 0;
  rec RECORD;
  v_uid UUID;
  v_turma_id UUID;
BEGIN
  SELECT id INTO v_temp_id FROM arena_temporadas WHERE ativa = true ORDER BY inicio DESC LIMIT 1;
  IF v_temp_id IS NULL THEN
    RAISE EXCEPTION 'Nenhuma temporada Arena ativa';
  END IF;

  v_liga_id := arena_liga_pedra_id();
  v_cohorte_id := arena_obter_ou_criar_cohorte(v_temp_id, v_liga_id);

  FOR rec IN
    SELECT * FROM (VALUES
      ('c1000000-0000-4000-8000-000000000001'::uuid, 'demo_aluno01', 'Ana Silva',       'b1000000-0000-4000-8000-000000000001'::uuid, 2150),
      ('c1000000-0000-4000-8000-000000000002'::uuid, 'demo_aluno02', 'Bruno Costa',     'b1000000-0000-4000-8000-000000000001'::uuid, 1980),
      ('c1000000-0000-4000-8000-000000000003'::uuid, 'demo_aluno03', 'Carla Mendes',    'b1000000-0000-4000-8000-000000000002'::uuid, 1750),
      ('c1000000-0000-4000-8000-000000000004'::uuid, 'demo_aluno04', 'Diego Souza',     'b1000000-0000-4000-8000-000000000003'::uuid, 1620),
      ('c1000000-0000-4000-8000-000000000005'::uuid, 'demo_aluno05', 'Elena Martins',   'b1000000-0000-4000-8000-000000000003'::uuid, 1540),
      ('c1000000-0000-4000-8000-000000000006'::uuid, 'demo_aluno06', 'Fabio Lima',      'b1000000-0000-4000-8000-000000000004'::uuid, 1420),
      ('c1000000-0000-4000-8000-000000000007'::uuid, 'demo_aluno07', 'Gabriela Rocha',  'b1000000-0000-4000-8000-000000000005'::uuid, 1350),
      ('c1000000-0000-4000-8000-000000000008'::uuid, 'demo_aluno08', 'Henrique Alves',  'b1000000-0000-4000-8000-000000000005'::uuid, 1280),
      ('c1000000-0000-4000-8000-000000000009'::uuid, 'demo_aluno09', 'Isabela Dias',    'b1000000-0000-4000-8000-000000000006'::uuid, 1190),
      ('c1000000-0000-4000-8000-00000000000a'::uuid, 'demo_aluno10', 'João Pereira',    'b1000000-0000-4000-8000-000000000007'::uuid, 1100),
      ('c1000000-0000-4000-8000-00000000000b'::uuid, 'demo_aluno11', 'Kelly Santos',    'b1000000-0000-4000-8000-000000000007'::uuid, 980),
      ('c1000000-0000-4000-8000-00000000000c'::uuid, 'demo_aluno12', 'Lucas Ferreira',  'b1000000-0000-4000-8000-000000000008'::uuid, 920),
      ('c1000000-0000-4000-8000-00000000000d'::uuid, 'demo_aluno13', 'Mariana Nunes',   'b1000000-0000-4000-8000-000000000008'::uuid, 850),
      ('c1000000-0000-4000-8000-00000000000e'::uuid, 'demo_aluno14', 'Nelson Cardoso',  'b1000000-0000-4000-8000-000000000009'::uuid, 780),
      ('c1000000-0000-4000-8000-00000000000f'::uuid, 'demo_aluno15', 'Olivia Teixeira', 'b1000000-0000-4000-8000-000000000009'::uuid, 720),
      ('c1000000-0000-4000-8000-000000000010'::uuid, 'demo_aluno16', 'Paulo Andrade',   'b1000000-0000-4000-8000-00000000000a'::uuid, 650),
      ('c1000000-0000-4000-8000-000000000011'::uuid, 'demo_aluno17', 'Quitéria Barbosa','b1000000-0000-4000-8000-00000000000a'::uuid, 590),
      ('c1000000-0000-4000-8000-000000000012'::uuid, 'demo_aluno18', 'Rafael Gomes',    'b1000000-0000-4000-8000-00000000000b'::uuid, 520),
      ('c1000000-0000-4000-8000-000000000013'::uuid, 'demo_aluno19', 'Sandra Moura',    'b1000000-0000-4000-8000-00000000000b'::uuid, 450),
      ('c1000000-0000-4000-8000-000000000014'::uuid, 'demo_aluno20', 'Thiago Ramos',    'b1000000-0000-4000-8000-00000000000c'::uuid, 380),
      ('c1000000-0000-4000-8000-000000000015'::uuid, 'demo_aluno21', 'Ursula Campos',   'b1000000-0000-4000-8000-000000000002'::uuid, 310),
      ('c1000000-0000-4000-8000-000000000016'::uuid, 'demo_aluno22', 'Victor Pinto',    'b1000000-0000-4000-8000-000000000004'::uuid, 240),
      ('c1000000-0000-4000-8000-000000000017'::uuid, 'demo_aluno23', 'Wanda Freitas',   'b1000000-0000-4000-8000-000000000009'::uuid, 150),
      ('c1000000-0000-4000-8000-000000000018'::uuid, 'demo_aluno24', 'Xavier Lopes',    'b1000000-0000-4000-8000-00000000000a'::uuid, 80),
      ('c1000000-0000-4000-8000-000000000019'::uuid, 'demo_aluno25', 'Yasmin Correia',  'b1000000-0000-4000-8000-00000000000c'::uuid, 0)
    ) AS t(user_id, username, display_name, turma_id, pontos_pa)
  LOOP
    v_uid := rec.user_id;
    v_turma_id := rec.turma_id;

    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = v_uid) THEN
      INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password,
        email_confirmed_at, recovery_sent_at, last_sign_in_at,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
        confirmation_token, email_change, email_change_token_new, recovery_token
      ) VALUES (
        v_uid,
        '00000000-0000-0000-0000-000000000000',
        'authenticated',
        'authenticated',
        rec.username || '@demo.infoway.local',
        extensions.crypt('Demo@2026', extensions.gen_salt('bf')),
        now(), now(), now(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('username', rec.username, 'display_name', rec.display_name, 'role', 'student'),
        now(), now(), '', '', '', ''
      );

      INSERT INTO auth.identities (
        provider_id, user_id, identity_data, provider,
        last_sign_in_at, created_at, updated_at
      ) VALUES (
        v_uid::text,
        v_uid,
        jsonb_build_object('sub', v_uid::text, 'email', rec.username || '@demo.infoway.local'),
        'email',
        now(), now(), now()
      );

      v_created := v_created + 1;
    END IF;

    -- Garante perfil com turma (trigger pode ter criado perfil básico)
    UPDATE profiles p SET
      username = rec.username,
      display_name = rec.display_name,
      role = 'student',
      turma_id = v_turma_id,
      curso = 'Informática',
      dia_semana = t.dia_semana,
      turno = t.turno,
      professor_nome = t.professor_nome,
      codigo_aluno = coalesce(p.codigo_aluno, gerar_codigo_aluno())
    FROM turmas t
    WHERE p.id = v_uid AND t.id = v_turma_id;

    IF NOT FOUND THEN
      INSERT INTO profiles (
        id, username, display_name, role, turma_id, curso,
        dia_semana, turno, professor_nome, codigo_aluno
      )
      SELECT
        v_uid, rec.username, rec.display_name, 'student', v_turma_id, 'Informática',
        t.dia_semana, t.turno, t.professor_nome, gerar_codigo_aluno()
      FROM turmas t WHERE t.id = v_turma_id
      ON CONFLICT (id) DO UPDATE SET
        username = EXCLUDED.username,
        display_name = EXCLUDED.display_name,
        role = 'student',
        turma_id = EXCLUDED.turma_id,
        curso = EXCLUDED.curso,
        dia_semana = EXCLUDED.dia_semana,
        turno = EXCLUDED.turno,
        professor_nome = EXCLUDED.professor_nome;

      INSERT INTO streaks (profile_id) VALUES (v_uid)
      ON CONFLICT DO NOTHING;
    END IF;

    -- Arena ranking + pontos
    INSERT INTO arena_ranking (
      profile_id, temporada_id, cohorte_id, liga_id,
      pontos_temporada, partidas_jogadas, melhor_rodada_pontos,
      melhor_rodada_data, tempo_total_melhor_ms
    ) VALUES (
      v_uid, v_temp_id, v_cohorte_id, v_liga_id,
      rec.pontos_pa,
      CASE WHEN rec.pontos_pa > 0 THEN greatest(1, rec.pontos_pa / 400) ELSE 0 END,
      CASE WHEN rec.pontos_pa > 0 THEN least(rec.pontos_pa, 680) ELSE 0 END,
      CASE WHEN rec.pontos_pa > 0 THEN current_date ELSE NULL END,
      CASE WHEN rec.pontos_pa > 0 THEN 120000 + (rec.pontos_pa % 50) * 1000 ELSE NULL END
    )
    ON CONFLICT (profile_id, temporada_id) DO UPDATE SET
      pontos_temporada = EXCLUDED.pontos_temporada,
      partidas_jogadas = EXCLUDED.partidas_jogadas,
      melhor_rodada_pontos = EXCLUDED.melhor_rodada_pontos,
      melhor_rodada_data = EXCLUDED.melhor_rodada_data,
      tempo_total_melhor_ms = EXCLUDED.tempo_total_melhor_ms,
      cohorte_id = EXCLUDED.cohorte_id,
      liga_id = EXCLUDED.liga_id;

    UPDATE profiles SET liga_arena_id = v_liga_id WHERE id = v_uid;

    v_updated := v_updated + 1;
  END LOOP;

  RETURN jsonb_build_object(
    'created_auth_users', v_created,
    'profiles_seeded', v_updated,
    'temporada_id', v_temp_id
  );
END;
$$;

-- Executar: SELECT seed_infoway_demo_alunos();

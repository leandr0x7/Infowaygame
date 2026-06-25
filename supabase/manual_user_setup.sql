-- ============================================================
-- CRIAR USUÁRIO MANUALMENTE NO SUPABASE
-- ============================================================
-- PASSO 1: No painel Supabase → Authentication → Users → Add user
--   - Email: seu@email.com
--   - Password: sua_senha
--   - Marque "Auto Confirm User" ✓
--   - Clique Add user
--
-- PASSO 2: Copie o UUID do usuário criado e cole abaixo no SQL Editor
-- ============================================================

-- ⚠️ SUBSTITUA pelo UUID do usuário que você criou no passo 1:
-- Exemplo: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'

DO $$
DECLARE
  v_user_id UUID := 'COLE_O_UUID_AQUI';  -- ← troque isso
  v_turma_id UUID := 'a0000000-0000-4000-8000-000000000001';
BEGIN
  -- Cria ou atualiza o perfil
  INSERT INTO profiles (id, username, display_name, role, turma_id)
  VALUES (v_user_id, 'leandroz7', 'Leandro', 'teacher', v_turma_id)
  ON CONFLICT (id) DO UPDATE SET
    role = 'teacher',
    turma_id = v_turma_id,
    username = EXCLUDED.username,
    display_name = EXCLUDED.display_name;

  -- Cria streak se não existir
  INSERT INTO streaks (profile_id) VALUES (v_user_id)
  ON CONFLICT (profile_id) DO NOTHING;

  -- Desbloqueia primeira lição
  PERFORM inicializar_progresso_aluno(v_user_id);

  RAISE NOTICE 'Usuário configurado! Faça login em http://localhost:3000/login';
END $$;

-- Verificar se deu certo:
SELECT p.username, p.display_name, p.role, t.nome AS turma
FROM profiles p
LEFT JOIN turmas t ON t.id = p.turma_id
WHERE p.id = 'COLE_O_UUID_AQUI';

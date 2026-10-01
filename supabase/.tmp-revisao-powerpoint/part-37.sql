INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, 'cd839d4b-cd2d-43bb-a249-ef19cab3768a', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = 'a3a3a3a3-0000-4000-8000-000000000724' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
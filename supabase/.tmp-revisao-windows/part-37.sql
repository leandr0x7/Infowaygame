INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, '0d6d0d73-f5b6-49a7-842b-fd5a201c32d7', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = 'a3a3a3a3-0000-4000-8000-000000000641' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
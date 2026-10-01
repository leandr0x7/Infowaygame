INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, '1db9b3ef-43d8-4008-9d99-012d08977c6f', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = 'a3a3a3a3-0000-4000-8000-000000000664' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
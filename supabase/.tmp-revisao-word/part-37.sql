INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, '0a5637ba-978f-4841-bd9f-172fde159fd1', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = 'a3a3a3a3-0000-4000-8000-000000000684' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
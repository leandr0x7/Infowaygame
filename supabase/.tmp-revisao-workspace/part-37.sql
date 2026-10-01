INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, 'eebe6ac4-c728-496f-8e9d-6d7cbe58b03c', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = 'a3a3a3a3-0000-4000-8000-000000000737' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
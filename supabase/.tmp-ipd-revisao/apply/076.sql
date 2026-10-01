
INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, '085da841-26ba-481a-a2a6-40c6f3608271', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = 'a3a3a3a3-0000-4000-8000-000000000623' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';

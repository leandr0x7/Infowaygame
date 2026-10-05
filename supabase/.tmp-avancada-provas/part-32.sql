INSERT INTO progresso_licao (profile_id, licao_id, status)
SELECT pl.profile_id, 'b358fd0b-4775-4599-940a-6f688c4a4fcc', 'available'
FROM progresso_licao pl
WHERE pl.licao_id = 'c3c3c3c3-0000-4000-8000-000000000105' AND pl.status = 'completed'
ON CONFLICT (profile_id, licao_id) DO UPDATE
SET status = 'available', updated_at = now()
WHERE progresso_licao.status = 'locked';
-- Garante pg_cron + job diário de decay da Arena (−50 PA/dia após 5 dias idle)
-- Necessário porque a migration 20260709/20260715 só agenda se a extensão já existir.

CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;

DO $cron_decay$
BEGIN
  PERFORM cron.unschedule(jobid)
  FROM cron.job
  WHERE jobname = 'arena-decay-inatividade';
EXCEPTION WHEN OTHERS THEN NULL;
END;
$cron_decay$;

SELECT cron.schedule(
  'arena-decay-inatividade',
  '15 4 * * *',
  $cmd$SELECT aplicar_decay_arena_inatividade()$cmd$
);

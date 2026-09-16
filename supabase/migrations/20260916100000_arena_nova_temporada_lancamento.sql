-- Temporada de lançamento: zera só PA da Arena.
-- XP, duelo, clã, snowboard e atividades permanecem.
-- A temporada acumulativa fica encerrada como arquivo histórico.

DO $$
DECLARE
  v_old UUID;
  v_new UUID;
  v_liga UUID;
  v_cohorte UUID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.arena_temporadas WHERE slug = '2026-09-lancamento'
  ) THEN
    RAISE EXCEPTION 'Temporada 2026-09-lancamento já existe';
  END IF;

  SELECT id INTO v_old
  FROM public.arena_temporadas
  WHERE ativa = true
  ORDER BY inicio DESC
  LIMIT 1;

  IF v_old IS NULL THEN
    RAISE EXCEPTION 'Nenhuma temporada ativa para encerrar';
  END IF;

  UPDATE public.arena_partidas
  SET
    finalizada_em = clock_timestamp(),
    pontos_total = 0,
    encerramento_motivo = 'reset_temporada_lancamento'
  WHERE finalizada_em IS NULL
    AND modo = 'competitivo';

  UPDATE public.arena_temporadas
  SET ativa = false, fim = CURRENT_DATE
  WHERE id = v_old;

  UPDATE public.arena_temporadas
  SET ativa = false
  WHERE ativa = true
    AND id <> v_old;

  INSERT INTO public.arena_temporadas (slug, inicio, fim, ativa)
  VALUES ('2026-09-lancamento', CURRENT_DATE, DATE '2099-12-31', true)
  RETURNING id INTO v_new;

  v_liga := public.arena_liga_pedra_id();

  INSERT INTO public.arena_cohortes (temporada_id, liga_id, numero)
  VALUES (v_new, v_liga, 1)
  RETURNING id INTO v_cohorte;

  UPDATE public.profiles
  SET liga_arena_id = v_liga
  WHERE liga_arena_id IS DISTINCT FROM v_liga;

  INSERT INTO public.arena_ranking (
    profile_id,
    temporada_id,
    cohorte_id,
    liga_id,
    pontos_temporada,
    partidas_jogadas,
    melhor_rodada_pontos,
    tempo_total_melhor_ms,
    melhor_rodada_data,
    posicao_cohort,
    ultimo_decay_inatividade
  )
  SELECT
    p.id,
    v_new,
    v_cohorte,
    v_liga,
    0,
    0,
    0,
    NULL,
    NULL,
    NULL,
    NULL
  FROM public.profiles p
  WHERE p.role = 'student'
  ON CONFLICT (profile_id, temporada_id) DO NOTHING;

  INSERT INTO public.clan_ranking_temporada (
    clan_id,
    temporada_id,
    pontos,
    vitorias,
    derrotas
  )
  SELECT
    clan_id,
    v_new,
    pontos,
    vitorias,
    derrotas
  FROM public.clan_ranking_temporada
  WHERE temporada_id = v_old
  ON CONFLICT (clan_id, temporada_id) DO NOTHING;
END
$$;

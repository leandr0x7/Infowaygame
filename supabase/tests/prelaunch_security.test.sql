BEGIN;

SELECT plan(17);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.arena_temporadas'::regclass),
  'arena_temporadas has RLS'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.arena_cohortes'::regclass),
  'arena_cohortes has RLS'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.arena_partidas'::regclass),
  'arena_partidas has RLS'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.arena_questoes_partida'::regclass),
  'arena_questoes_partida has RLS'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.arena_respostas_partida'::regclass),
  'arena_respostas_partida has RLS'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.arena_ranking'::regclass),
  'arena_ranking has RLS'
);

SELECT is(
  (SELECT count(*)::INTEGER FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'arena_cohortes'),
  0,
  'arena_cohortes has no direct policy'
);
SELECT is(
  (SELECT count(*)::INTEGER FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'arena_partidas'),
  0,
  'arena_partidas has no direct policy'
);
SELECT is(
  (SELECT count(*)::INTEGER FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'arena_questoes_partida'),
  0,
  'arena questions have no direct policy'
);
SELECT is(
  (SELECT count(*)::INTEGER FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'arena_respostas_partida'),
  0,
  'arena answers have no direct policy'
);
SELECT is(
  (SELECT count(*)::INTEGER FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'arena_temporadas'),
  1,
  'season has one authenticated read policy'
);
SELECT is(
  (SELECT count(*)::INTEGER FROM pg_policies
   WHERE schemaname = 'public' AND tablename = 'arena_ranking'),
  1,
  'ranking has one authenticated read policy'
);

SELECT has_index(
  'public',
  'arena_partidas',
  'arena_partidas_profile_aberta_uidx',
  'one open Arena match index exists'
);
SELECT has_index(
  'public',
  'duelo_convites',
  'duelo_convites_um_pendente_por_desafiante_uidx',
  'one pending invite index exists'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.api_rate_limits'::regclass),
  'rate limit storage has RLS'
);
SELECT is(
  (
    SELECT count(*)::INTEGER
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = ANY (ARRAY[
        'iniciar_arena_competitiva',
        'responder_arena_competitiva',
        'finalizar_arena_competitiva',
        'registrar_convite_duelo',
        'cancelar_convite_duelo',
        'recusar_convite_duelo',
        'criar_duelo',
        'responder_duelo',
        'finalizar_duelo'
      ])
      AND p.prosecdef
      AND array_to_string(p.proconfig, ',') LIKE '%search_path=public%'
  ),
  9,
  'critical RPCs are security definer with fixed search_path'
);
SELECT ok(
  (SELECT relrowsecurity FROM pg_class
   WHERE oid = 'public.duelo_participante_estado'::regclass),
  'duel server state has RLS'
);

SELECT * FROM finish();
ROLLBACK;

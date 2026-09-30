-- Competição atualizava PA sem conceder_badges (lição/quiz chamam; finalizar_arena_competitiva não).
-- Abrir o app só lembrava moedas, não reavaliava critérios. Backfill + gatilho + sync.

CREATE OR REPLACE FUNCTION public.sincronizar_notificacoes_conquistas()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RETURN;
  END IF;

  PERFORM conceder_badges(v_uid);
END;
$$;

CREATE OR REPLACE FUNCTION public.arena_ranking_conceder_badges()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW.pontos_temporada <= OLD.pontos_temporada
     AND NEW.partidas_jogadas <= OLD.partidas_jogadas THEN
    RETURN NEW;
  END IF;

  BEGIN
    PERFORM conceder_badges(NEW.profile_id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'conceder_badges apos arena_ranking: %', SQLERRM;
  END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS arena_ranking_conceder_badges ON public.arena_ranking;
CREATE TRIGGER arena_ranking_conceder_badges
  AFTER INSERT OR UPDATE OF pontos_temporada, partidas_jogadas
  ON public.arena_ranking
  FOR EACH ROW
  EXECUTE FUNCTION public.arena_ranking_conceder_badges();

-- Backfill: quem já cumpriu o critério e não tinha a linha em badges_usuario.
DO $$
DECLARE
  r RECORD;
BEGIN
  CREATE TEMP TABLE _liberadas (
    profile_id UUID PRIMARY KEY,
    n INT NOT NULL
  ) ON COMMIT DROP;

  WITH temp AS (
    SELECT id FROM arena_temporadas WHERE ativa LIMIT 1
  ),
  stats AS (
    SELECT
      p.id,
      (SELECT count(*)::int FROM progresso_licao pl
        WHERE pl.profile_id = p.id AND pl.status = 'completed') AS licoes,
      coalesce((SELECT max(semanas_consecutivas) FROM streaks s WHERE s.profile_id = p.id), 0)::int AS streak_semanas,
      coalesce((SELECT max(GREATEST(dias_consecutivos, recorde_dias)) FROM streaks s WHERE s.profile_id = p.id), 0)::int AS streak_dias,
      coalesce(p.xp_total, 0)::int AS xp,
      coalesce((SELECT ar.pontos_temporada FROM arena_ranking ar
        WHERE ar.profile_id = p.id AND ar.temporada_id = (SELECT id FROM temp) LIMIT 1), 0)::int AS arena_pa,
      coalesce((SELECT ar.partidas_jogadas FROM arena_ranking ar
        WHERE ar.profile_id = p.id AND ar.temporada_id = (SELECT id FROM temp) LIMIT 1), 0)::int AS arena_partidas,
      coalesce((SELECT pos.pos FROM (
        SELECT profile_id,
               RANK() OVER (ORDER BY pontos_temporada DESC, melhor_rodada_pontos DESC NULLS LAST) AS pos
        FROM arena_ranking
        WHERE temporada_id = (SELECT id FROM temp)
      ) pos WHERE pos.profile_id = p.id), 999999)::int AS arena_posicao,
      (SELECT count(*)::int FROM duelo_salas d
        WHERE d.status = 'finalizado' AND d.vencedor_id = p.id) AS duelos_vitorias,
      (SELECT count(*)::int FROM duelo_salas d
        WHERE d.status = 'finalizado'
          AND (d.desafiante_id = p.id OR d.desafiado_id = p.id)) AS duelos_jogados,
      (SELECT count(*)::int FROM atividade_respostas a WHERE a.profile_id = p.id) AS atividades,
      (SELECT count(*)::int FROM amizades a
        WHERE a.status = 'aceito'
          AND (a.usuario_envio_id = p.id OR a.usuario_recebe_id = p.id)) AS amigos,
      (SELECT count(*)::int FROM (
        SELECT t.id
        FROM trilhas t
        JOIN modulos m ON m.trilha_id = t.id
        JOIN licoes l ON l.modulo_id = m.id
        LEFT JOIN progresso_licao pl
          ON pl.licao_id = l.id AND pl.profile_id = p.id AND pl.status = 'completed'
        GROUP BY t.id
        HAVING count(l.id) > 0 AND count(l.id) = count(pl.licao_id)
      ) done) AS trilhas
    FROM profiles p
  ),
  candidatos AS (
    SELECT s.id AS profile_id, b.id AS badge_id
    FROM stats s
    JOIN badges b ON NOT EXISTS (
      SELECT 1 FROM badges_usuario bu
      WHERE bu.profile_id = s.id AND bu.badge_id = b.id
    )
    WHERE
      (b.criterio->>'tipo' = 'licoes' AND s.licoes >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'streak' AND s.streak_semanas >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'streak_dias' AND s.streak_dias >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'xp' AND s.xp >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'arena_pa' AND s.arena_pa >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'arena_partidas' AND s.arena_partidas >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'arena_posicao' AND s.arena_posicao <= (b.criterio->>'valor')::numeric AND s.arena_posicao < 999999) OR
      (b.criterio->>'tipo' = 'duelos_vitorias' AND s.duelos_vitorias >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'duelos_jogados' AND s.duelos_jogados >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'atividades' AND s.atividades >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'amigos' AND s.amigos >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'trilhas' AND s.trilhas >= (b.criterio->>'valor')::numeric) OR
      (b.criterio->>'tipo' = 'arena_top3' AND s.arena_posicao <= 3)
  ),
  ins AS (
    INSERT INTO badges_usuario (profile_id, badge_id)
    SELECT profile_id, badge_id FROM candidatos
    ON CONFLICT (profile_id, badge_id) DO NOTHING
    RETURNING profile_id
  )
  INSERT INTO _liberadas (profile_id, n)
  SELECT profile_id, count(*)::int FROM ins GROUP BY profile_id;

  FOR r IN SELECT profile_id, n FROM _liberadas LOOP
    PERFORM criar_notificacao(
      r.profile_id,
      'conquista',
      'Conquistas liberadas',
      CASE
        WHEN r.n = 1 THEN
          'Você já tinha cumprido 1 conquista. Ela foi liberada no perfil — colete as moedas.'
        ELSE
          'Você já tinha cumprido ' || r.n || ' conquistas. Elas foram liberadas no perfil — colete as moedas.'
      END,
      NULL,
      jsonb_build_object('href', '/perfil', 'hash', 'conquistas', 'liberadas', r.n)
    );
    PERFORM notificar_moedas_conquistas_pendentes(r.profile_id);
  END LOOP;
END;
$$;

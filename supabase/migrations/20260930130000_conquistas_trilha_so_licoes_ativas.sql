-- Trilha completa para conquistas = mesma regra do perfil:
-- só lições ativas de trilhas ativas. Prática Simulador e reservas (ativo = false)
-- não bloqueiam mais a série "N Trilhas Completas".

DO $$
DECLARE
  src text;
BEGIN
  src := pg_get_functiondef('public.conceder_badges(uuid)'::regprocedure);
  IF position('l.ativo = true' in src) = 0 THEN
    src := replace(
      src,
      'JOIN licoes l ON l.modulo_id = m.id',
      'JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true'
    );
    src := replace(
      src,
      'GROUP BY t.id',
      'WHERE t.ativo = true GROUP BY t.id'
    );
    EXECUTE src;
  END IF;
END;
$$;

DO $$
DECLARE
  r RECORD;
BEGIN
  CREATE TEMP TABLE _liberadas_trilha (
    profile_id UUID PRIMARY KEY,
    n INT NOT NULL
  ) ON COMMIT DROP;

  WITH feitas AS (
    SELECT p.id AS profile_id, count(*)::int AS trilhas
    FROM profiles p
    JOIN LATERAL (
      SELECT t.id
      FROM trilhas t
      JOIN modulos m ON m.trilha_id = t.id
      JOIN licoes l ON l.modulo_id = m.id AND l.ativo = true
      LEFT JOIN progresso_licao pl
        ON pl.licao_id = l.id
       AND pl.profile_id = p.id
       AND pl.status = 'completed'
      WHERE t.ativo = true
      GROUP BY t.id
      HAVING count(l.id) > 0 AND count(l.id) = count(pl.licao_id)
    ) done ON true
    GROUP BY p.id
  ),
  candidatos AS (
    SELECT f.profile_id, b.id AS badge_id
    FROM feitas f
    JOIN badges b ON b.criterio->>'tipo' = 'trilhas'
      AND f.trilhas >= (b.criterio->>'valor')::numeric
    WHERE NOT EXISTS (
      SELECT 1 FROM badges_usuario bu
      WHERE bu.profile_id = f.profile_id AND bu.badge_id = b.id
    )
  ),
  ins AS (
    INSERT INTO badges_usuario (profile_id, badge_id)
    SELECT profile_id, badge_id FROM candidatos
    ON CONFLICT (profile_id, badge_id) DO NOTHING
    RETURNING profile_id
  )
  INSERT INTO _liberadas_trilha (profile_id, n)
  SELECT profile_id, count(*)::int FROM ins GROUP BY profile_id;

  FOR r IN SELECT profile_id, n FROM _liberadas_trilha LOOP
    PERFORM criar_notificacao(
      r.profile_id,
      'conquista',
      'Trilhas completas liberadas',
      CASE
        WHEN r.n = 1 THEN
          'A conquista de trilha que você já tinha concluído foi liberada no perfil.'
        ELSE
          r.n || ' conquistas de trilha que você já tinha concluído foram liberadas no perfil.'
      END,
      NULL,
      jsonb_build_object('href', '/perfil', 'hash', 'conquistas', 'liberadas', r.n)
    );
  END LOOP;
END;
$$;

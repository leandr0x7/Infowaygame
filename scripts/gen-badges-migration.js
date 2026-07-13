const fs = require("fs");

let badges = JSON.parse(fs.readFileSync("tmp-badges.json", "utf8"));
const remap = { licoes_1: "primeira_licao", semanas_4: "streak_4" };
badges = badges.map((b) =>
  remap[b.slug] ? { ...b, slug: remap[b.slug] } : b
);
const map = new Map();
for (const r of badges) map.set(r.slug, r);
badges = [...map.values()];

function esc(s) {
  return String(s).replace(/'/g, "''");
}

const values = badges
  .map((b) => {
    const c = JSON.stringify(b.criterio).replace(/'/g, "''");
    return `  ('${esc(b.slug)}', '${esc(b.nome)}', '${esc(b.icone)}', '${c}'::jsonb)`;
  })
  .join(",\n");

const fn = `-- 200+ conquistas naturais + motor conceder_badges expandido.

CREATE OR REPLACE FUNCTION public.conceder_badges(p_profile_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  b RECORD;
  v_tipo TEXT;
  v_valor NUMERIC;
  v_atingiu BOOLEAN;
  v_licoes INT;
  v_streak_semanas INT;
  v_streak_dias INT;
  v_xp INT;
  v_arena_pa INT;
  v_arena_partidas INT;
  v_arena_posicao INT;
  v_duelos_vitorias INT;
  v_duelos_jogados INT;
  v_atividades INT;
  v_amigos INT;
  v_trilhas INT;
  v_temp_id UUID;
BEGIN
  SELECT count(*) FILTER (WHERE status = 'completed') INTO v_licoes
  FROM progresso_licao WHERE profile_id = p_profile_id;

  SELECT coalesce(max(semanas_consecutivas), 0),
         coalesce(max(GREATEST(dias_consecutivos, recorde_dias)), 0)
    INTO v_streak_semanas, v_streak_dias
  FROM streaks WHERE profile_id = p_profile_id;

  SELECT coalesce(xp_total, 0) INTO v_xp FROM profiles WHERE id = p_profile_id;

  SELECT id INTO v_temp_id FROM arena_temporadas WHERE ativa = true LIMIT 1;

  IF v_temp_id IS NOT NULL THEN
    SELECT coalesce(pontos_temporada, 0), coalesce(partidas_jogadas, 0)
      INTO v_arena_pa, v_arena_partidas
    FROM arena_ranking
    WHERE profile_id = p_profile_id AND temporada_id = v_temp_id;

    v_arena_pa := coalesce(v_arena_pa, 0);
    v_arena_partidas := coalesce(v_arena_partidas, 0);

    SELECT coalesce(r.pos, 999999) INTO v_arena_posicao
    FROM (
      SELECT profile_id,
             RANK() OVER (ORDER BY pontos_temporada DESC, melhor_rodada_pontos DESC NULLS LAST) AS pos
      FROM arena_ranking
      WHERE temporada_id = v_temp_id
    ) r
    WHERE r.profile_id = p_profile_id;
  ELSE
    v_arena_pa := 0;
    v_arena_partidas := 0;
    v_arena_posicao := 999999;
  END IF;

  v_arena_posicao := coalesce(v_arena_posicao, 999999);

  SELECT count(*) INTO v_duelos_vitorias
  FROM duelo_salas
  WHERE status = 'finalizado' AND vencedor_id = p_profile_id;

  SELECT count(*) INTO v_duelos_jogados
  FROM duelo_salas
  WHERE status = 'finalizado'
    AND (desafiante_id = p_profile_id OR desafiado_id = p_profile_id);

  SELECT count(*) INTO v_atividades
  FROM atividade_respostas WHERE profile_id = p_profile_id;

  SELECT count(*) INTO v_amigos
  FROM amizades
  WHERE status = 'aceito'
    AND (usuario_envio_id = p_profile_id OR usuario_recebe_id = p_profile_id);

  SELECT count(*) INTO v_trilhas
  FROM (
    SELECT t.id
    FROM trilhas t
    JOIN modulos m ON m.trilha_id = t.id
    JOIN licoes l ON l.modulo_id = m.id
    LEFT JOIN progresso_licao pl
      ON pl.licao_id = l.id AND pl.profile_id = p_profile_id AND pl.status = 'completed'
    GROUP BY t.id
    HAVING count(l.id) > 0 AND count(l.id) = count(pl.licao_id)
  ) done;

  FOR b IN
    SELECT * FROM badges
    WHERE id NOT IN (
      SELECT badge_id FROM badges_usuario WHERE profile_id = p_profile_id
    )
  LOOP
    v_tipo := b.criterio->>'tipo';
    v_valor := coalesce((b.criterio->>'valor')::numeric, 0);
    v_atingiu := false;

    IF v_tipo = 'licoes' AND v_licoes >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'streak' AND v_streak_semanas >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'streak_dias' AND v_streak_dias >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'xp' AND v_xp >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_pa' AND v_arena_pa >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_partidas' AND v_arena_partidas >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_posicao' AND v_arena_posicao <= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'duelos_vitorias' AND v_duelos_vitorias >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'duelos_jogados' AND v_duelos_jogados >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'atividades' AND v_atividades >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'amigos' AND v_amigos >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'trilhas' AND v_trilhas >= v_valor THEN v_atingiu := true;
    ELSIF v_tipo = 'arena_top3' AND v_arena_posicao <= 3 THEN v_atingiu := true;
    END IF;

    IF v_atingiu THEN
      INSERT INTO badges_usuario (profile_id, badge_id)
      VALUES (p_profile_id, b.id)
      ON CONFLICT (profile_id, badge_id) DO NOTHING;

      PERFORM criar_notificacao(
        p_profile_id, 'conquista',
        'Nova conquista desbloqueada! 🏅',
        'Você ganhou a badge "' || b.nome || '".',
        '🏅', jsonb_build_object('badge_slug', b.slug)
      );
    END IF;
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION public.conceder_badges(UUID) TO authenticated;

INSERT INTO badges (slug, nome, icone, criterio) VALUES
${values}
ON CONFLICT (slug) DO UPDATE SET
  nome = EXCLUDED.nome,
  icone = EXCLUDED.icone,
  criterio = EXCLUDED.criterio;
`;

fs.writeFileSync(
  "supabase/migrations/20260729_conquistas_catalogo_200.sql",
  fn
);
console.log("badges", badges.length);

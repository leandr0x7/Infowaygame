-- Assistir confronto ao vivo: perguntas, jogadores e ✔/✖ de cada resposta.
-- Alternativa marcada e gabarito só aparecem quando o confronto termina
-- (evita "soprar" a resposta para quem ainda está jogando).
CREATE OR REPLACE FUNCTION public.campeonato_assistir(p_confronto UUID)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_conf campeonato_confrontos%ROWTYPE;
  v_fim BOOLEAN;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT * INTO v_conf FROM campeonato_confrontos WHERE id = p_confronto;
  IF NOT FOUND THEN RAISE EXCEPTION 'Confronto não encontrado'; END IF;
  v_fim := v_conf.status = 'finalizado';

  RETURN jsonb_build_object(
    'id', v_conf.id, 'fase', v_conf.fase, 'grupo', v_conf.grupo, 'status', v_conf.status,
    'a', v_conf.entrada_a, 'b', v_conf.entrada_b, 'vencedor', v_conf.vencedor,
    'pontos_a', v_conf.pontos_a, 'pontos_b', v_conf.pontos_b,
    'questoes', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'ordem', cq.ordem, 'enunciado', q.enunciado, 'tipo', q.tipo,
        'explicacao', CASE WHEN v_fim THEN q.explicacao END,
        'alternativas', (SELECT coalesce(jsonb_agg(jsonb_build_object(
            'id', a.id, 'texto', a.texto, 'correta', CASE WHEN v_fim THEN a.correta END) ORDER BY a.ordem), '[]'::jsonb)
          FROM alternativas a WHERE a.questao_id = q.id)
      ) ORDER BY cq.ordem), '[]'::jsonb)
      FROM campeonato_confronto_questoes cq JOIN questoes q ON q.id = cq.questao_id
      WHERE cq.confronto_id = p_confronto),
    'jogadores', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'profile_id', i.profile_id, 'entrada', i.entrada_id, 'avatar_url', p.avatar_url,
        'nome', coalesce(nullif(trim(i.apelido), ''), nullif(trim(p.display_name), ''), p.username),
        'respostas', (SELECT coalesce(jsonb_agg(jsonb_build_object(
            'ordem', r.ordem, 'correta', r.correta, 'pontos', r.pontos, 'tempo_ms', r.tempo_ms,
            'alternativa_id', CASE WHEN v_fim THEN r.alternativa_id END) ORDER BY r.ordem), '[]'::jsonb)
          FROM campeonato_respostas r WHERE r.confronto_id = p_confronto AND r.profile_id = i.profile_id)
      ) ORDER BY i.entrada_id, i.created_at), '[]'::jsonb)
      FROM campeonato_inscritos i JOIN profiles p ON p.id = i.profile_id
      WHERE i.campeonato_id = v_conf.campeonato_id AND i.entrada_id IN (v_conf.entrada_a, v_conf.entrada_b))
  );
END;
$$;
REVOKE ALL ON FUNCTION public.campeonato_assistir(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.campeonato_assistir(UUID) TO authenticated;

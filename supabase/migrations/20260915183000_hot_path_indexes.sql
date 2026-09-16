-- Índices escolhidos pelos filtros/FKs quentes do app (não os 60 avisos em lote).

CREATE INDEX IF NOT EXISTS alternativas_questao_id_idx
  ON public.alternativas (questao_id);

CREATE INDEX IF NOT EXISTS arena_partidas_temporada_id_idx
  ON public.arena_partidas (temporada_id);
CREATE INDEX IF NOT EXISTS arena_questoes_partida_questao_id_idx
  ON public.arena_questoes_partida (questao_id);
CREATE INDEX IF NOT EXISTS arena_respostas_partida_questao_id_idx
  ON public.arena_respostas_partida (questao_id);

CREATE INDEX IF NOT EXISTS duelo_convites_sala_id_idx
  ON public.duelo_convites (sala_id)
  WHERE sala_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS duelo_questoes_questao_id_idx
  ON public.duelo_questoes (questao_id);
CREATE INDEX IF NOT EXISTS duelo_respostas_profile_id_idx
  ON public.duelo_respostas (profile_id, respondida_em DESC);
CREATE INDEX IF NOT EXISTS duelo_salas_desafiado_status_idx
  ON public.duelo_salas (desafiado_id, status, iniciada_em DESC);

CREATE INDEX IF NOT EXISTS mensagens_amigos_destinatario_created_idx
  ON public.mensagens_amigos (destinatario_id, created_at DESC);

CREATE INDEX IF NOT EXISTS atividade_liberacoes_profile_id_idx
  ON public.atividade_liberacoes (profile_id, atividade_id);
CREATE INDEX IF NOT EXISTS atividade_liberacoes_turma_id_idx
  ON public.atividade_liberacoes (turma_id, atividade_id);
CREATE INDEX IF NOT EXISTS atividade_respostas_atividade_id_idx
  ON public.atividade_respostas (atividade_id, concluida_em DESC);
CREATE INDEX IF NOT EXISTS atividades_licao_id_idx
  ON public.atividades (licao_id);

CREATE INDEX IF NOT EXISTS profiles_last_seen_at_idx
  ON public.profiles (last_seen_at DESC)
  WHERE last_seen_at IS NOT NULL;

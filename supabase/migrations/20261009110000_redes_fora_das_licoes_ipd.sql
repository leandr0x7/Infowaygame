-- Redes sai de dentro do IPD: as questões de rede que estavam espalhadas nas lições de
-- revisão do IPD vão para os quizzes do módulo "Introdução a Redes e Internet" (já escondido
-- do Aprender). Esses quizzes ficam fora de duelo, dinâmica, campeonato, sala e treino e só
-- aparecem na Ranqueada, no sorteio do pool "redes" (arena_competicao_ids_pool_redes).
WITH alvo AS (
  SELECT q.id, row_number() OVER (ORDER BY q.id) AS rn
  FROM questoes q
  WHERE q.trilha_slug = 'ipd'
    AND NOT (q.quiz_id = ANY (arena_quiz_ids_redes()))
    AND (q.enunciado || ' ' || coalesce((
          SELECT string_agg(a.texto, ' ') FROM alternativas a
          WHERE a.questao_id = q.id AND (a.correta OR q.tipo::text = 'ordenacao_blocos')), ''))
        ~* '(roteador|modem|wi-?fi|\mDNS\M|ipv[46]|\mIP\M|rj-?45|ghz|ethernet|cabo de rede|fibra [oó]ptica|\mrede (local|de computadores|global|dom[eé]stica|sem fio)|redes e internet|\minternet\M|\moffline\M|\murl\M)'
    AND (q.enunciado || ' ' || coalesce((
          SELECT string_agg(a.texto, ' ') FROM alternativas a
          WHERE a.questao_id = q.id AND (a.correta OR q.tipo::text = 'ordenacao_blocos')), ''))
        !~* '(nuvem|rede el[eé]trica|disco virtual|armazen|pacote menor|desconec|interface do computador)'
)
UPDATE questoes q
SET quiz_id = ('a4a4a4a4-0000-4000-8000-00000000050' || (alvo.rn % 5)::text)::uuid
FROM alvo
WHERE q.id = alvo.id;

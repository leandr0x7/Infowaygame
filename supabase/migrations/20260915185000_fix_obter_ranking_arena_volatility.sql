-- obter_ranking_arena inicializa/atualiza a inscrição do usuário quando
-- necessário; portanto não pode executar como STABLE (transação read-only).
ALTER FUNCTION public.obter_ranking_arena() VOLATILE;

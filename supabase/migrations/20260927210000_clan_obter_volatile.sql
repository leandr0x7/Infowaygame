-- obter_meu_clan / clan_obter chamam clan_garantir_ranking (INSERT).
-- STABLE faz o PostgREST abrir transação read-only →
-- «cannot execute INSERT in a read-only transaction» ao criar ou abrir clã.
ALTER FUNCTION public.obter_meu_clan() VOLATILE;
ALTER FUNCTION public.clan_obter(uuid) VOLATILE;
ALTER FUNCTION public.clan_criar(text, text, text, text, text) VOLATILE;
NOTIFY pgrst, 'reload schema';

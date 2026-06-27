/**
 * Em dev no Windows, antivírus/proxy quebram TLS para Supabase (UNABLE_TO_VERIFY_LEAF_SIGNATURE).
 * Defina DEV_INSECURE_SSL=1 no .env.local — só em development, só rotas que importam este módulo.
 */
const useInsecureDev =
  process.env.NODE_ENV === "development" &&
  process.env.DEV_INSECURE_SSL === "1";

if (useInsecureDev) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
}

export function isDevInsecureSslEnabled(): boolean {
  return useInsecureDev;
}

export async function supabaseServerFetch(
  url: string | URL,
  init?: RequestInit
): Promise<Response> {
  return fetch(url, init);
}

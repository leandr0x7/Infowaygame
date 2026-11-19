export const INFOPLAY_VISITOU_COOKIE = "infoplay_visitou";

/** Botão Cadastre-se — verde, diferente do Entrar (accent). */
export const CADASTRE_SE_BTN_CLASS =
  "animate-cadastre-pulse inline-flex w-full items-center justify-center rounded-xl bg-[var(--jogo)] px-4 py-3 text-base font-black text-white shadow-lg shadow-[var(--jogo)]/30 hover:brightness-110";

export function deveAbrirCadastroNaPrimeiraVisita(input: {
  hasAuth: boolean;
  alreadyVisited: boolean;
  pathname: string;
  searchParams: URLSearchParams;
}): boolean {
  if (input.hasAuth || input.alreadyVisited) return false;
  if (input.pathname !== "/" && input.pathname !== "/login") return false;
  if (input.searchParams.has("next")) return false;
  if (input.searchParams.get("token_hash")) return false;
  if (input.searchParams.get("type") === "recovery") return false;
  if (input.searchParams.get("role") === "teacher") return false;
  return true;
}

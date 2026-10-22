import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/env";
import {
  INFOPLAY_VISITOU_COOKIE,
  deveAbrirCadastroNaPrimeiraVisita,
} from "@/lib/auth/primeira-visita";

/** Detecta sessão Supabase nos cookies sem chamada de rede (Edge/Windows falha SSL). */
function hasAuthCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some(
    (c) => c.name.startsWith("sb-") && c.name.includes("auth-token")
  );
}

/**
 * Renova a sessão AQUI, e só aqui, quando o token de acesso venceu.
 *
 * Por quê: se o servidor (Server Component, ex.: a página "/") renova o token sozinho, o Supabase gira o
 * refresh token mas o navegador nunca recebe o cookie novo. Na renovação seguinte o navegador usa o refresh
 * token antigo, o Supabase entende como reutilização/roubo e derruba a sessão inteira — era o "sessão
 * expirada" de quem deixava o site aberto o dia todo. Renovando no middleware, os cookies novos vão na
 * resposta e também seguem para a renderização da página.
 *
 * getSession() é local (sem rede) enquanto o token ainda vale; só vai ao Supabase quando venceu.
 */
async function renovarSessaoSeVenceu(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  if (!hasAuthCookie(request) || !SUPABASE_URL || !SUPABASE_ANON_KEY) return response;
  try {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    await supabase.auth.getSession();
  } catch {
    // sem rede no Edge: segue sem renovar (o navegador renova sozinho)
  }
  return response;
}

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const base = await renovarSessaoSeVenceu(request);
  const hasAuth = hasAuthCookie(request);
  /** Mantém os cookies renovados em respostas de redirecionamento. */
  const comCookies = (res: NextResponse) => {
    base.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  const isAuthRoute =
    path.startsWith("/login") ||
    path.startsWith("/cadastro") ||
    path.startsWith("/recuperar-senha") ||
    path.startsWith("/redefinir-senha") ||
    path.startsWith("/completar-cadastro") ||
    path.startsWith("/auth/");
  const isPublicRoute =
    isAuthRoute || path === "/" || path.startsWith("/api/");

  if (!hasAuth && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return comCookies(NextResponse.redirect(url));
  }

  // Não redireciona login/cadastro → app só por cookie: cookie pode estar
  // expirado e causava loop (login ↔ aprender) com sessão vazia.

  if (
    deveAbrirCadastroNaPrimeiraVisita({
      hasAuth,
      alreadyVisited: Boolean(request.cookies.get(INFOPLAY_VISITOU_COOKIE)?.value),
      pathname: path,
      searchParams: request.nextUrl.searchParams,
    })
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/cadastro";
    url.search = "?role=student";
    const res = comCookies(NextResponse.redirect(url));
    res.cookies.set(INFOPLAY_VISITOU_COOKIE, "1", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return res;
  }

  if (
    !hasAuth &&
    path.startsWith("/cadastro") &&
    !request.cookies.get(INFOPLAY_VISITOU_COOKIE)?.value
  ) {
    const res = comCookies(NextResponse.next({ request }));
    res.cookies.set(INFOPLAY_VISITOU_COOKIE, "1", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return res;
  }

  return base;
}

import { NextResponse, type NextRequest } from "next/server";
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

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const hasAuth = hasAuthCookie(request);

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
    return NextResponse.redirect(url);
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
    const res = NextResponse.redirect(url);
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
    const res = NextResponse.next();
    res.cookies.set(INFOPLAY_VISITOU_COOKIE, "1", {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return res;
  }

  return NextResponse.next();
}

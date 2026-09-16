import { NextResponse, type NextRequest } from "next/server";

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

  return NextResponse.next();
}

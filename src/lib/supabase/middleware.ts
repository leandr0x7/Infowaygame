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

  const isAuthRoute = path.startsWith("/login") || path.startsWith("/cadastro");
  const isPublicRoute =
    isAuthRoute || path === "/" || path.startsWith("/api/");

  if (!hasAuth && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (hasAuth && isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/aprender";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

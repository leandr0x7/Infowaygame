import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Exclui estáticos/PWA (manifest.json ia para /login → erro de JSON no browser)
     * e assets comuns servidos de /public.
     */
    "/((?!_next/static|_next/image|favicon.ico|manifest\\.json|sw\\.js|workbox-|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|json|woff2)$).*)",
  ],
};

import { createClient } from "@/lib/supabase/client";

/** Encerra sessão no cliente e no servidor e recarrega em /login (evita limbo de cookie). */
export async function signOutAndGoLogin() {
  try {
    const supabase = createClient();
    await supabase.auth.signOut();
  } catch {
    /* ignore */
  }

  try {
    await fetch("/auth/signout", { method: "POST", credentials: "include" });
  } catch {
    /* ignore — fallback abaixo */
  }

  window.location.href = "/login";
}

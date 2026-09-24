import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { INFOPLAY_VISITOU_COOKIE } from "@/lib/auth/primeira-visita";
import { getSessionUser } from "@/lib/supabase/server";

export default async function HomePage() {
  const user = await getSessionUser();

  if (user) {
    redirect("/aprender");
  }

  const jar = await cookies();
  if (!jar.get(INFOPLAY_VISITOU_COOKIE)?.value) {
    redirect("/cadastro?role=student");
  }
  redirect("/login");
}

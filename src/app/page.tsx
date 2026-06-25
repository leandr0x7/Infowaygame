import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";

export default async function HomePage() {
  const user = await getSessionUser();

  if (user) {
    redirect("/aprender");
  }
  redirect("/login");
}

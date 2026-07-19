"use client";

import { useRouter } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthRole } from "@/components/auth/RolePicker";
import { isGestorEducacaoEmail } from "@/lib/auth/gestor-educacao";
import { isPainelDevEmail } from "@/lib/auth/painel-dev";
import { PENDING_CODIGO_KEY } from "@/lib/data/painel";

/** Após login válido, envia para a área correta conforme o perfil do usuário logado. */
export async function redirectAfterLogin(
  supabase: SupabaseClient,
  router: ReturnType<typeof useRouter>,
  expectedRole: AuthRole
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    router.replace("/login");
    return;
  }

  try {
    const pending = sessionStorage.getItem(PENDING_CODIGO_KEY);
    if (pending) {
      router.replace(`/resgatar?c=${encodeURIComponent(pending)}`);
      router.refresh();
      return;
    }
  } catch {
    /* sessionStorage indisponível */
  }

  if (isPainelDevEmail(user.email)) {
    router.replace("/painel");
    router.refresh();
    return;
  }

  if (isGestorEducacaoEmail(user.email)) {
    router.replace("/gestor");
    router.refresh();
    return;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, turma_id, professor_nome, dia_semana, turno")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    router.replace("/cadastro?role=student");
    router.refresh();
    return;
  }

  const isTeacher =
    profile.role === "teacher" || profile.role === "admin";

  if (!isTeacher && !profile.turma_id && !profile.professor_nome) {
    router.replace("/completar-cadastro");
    router.refresh();
    return;
  }

  if (expectedRole === "teacher" && !isTeacher) {
    router.push("/aprender");
  } else if (isTeacher) {
    router.push("/professor");
  } else {
    router.push("/aprender");
  }
  router.refresh();
}

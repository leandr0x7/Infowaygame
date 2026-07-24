/** Nome completo — apenas perfil próprio ou página de perfil da pessoa. */
export function profileDisplayName(profile: {
  nome_completo?: string | null;
  display_name?: string | null;
  username?: string | null;
}): string {
  const full = profile.nome_completo?.trim();
  if (full) return full;
  const display = profile.display_name?.trim();
  if (display) return display;
  return profile.username?.trim() || "Aluno";
}

/** Nome público em ranking, arena, amigos e jogos — username sem @. */
export function profilePublicName(profile: {
  username?: string | null;
  display_name?: string | null;
}): string {
  const user = profile.username?.trim().replace(/^@+/, "");
  if (user) return user;
  return profile.display_name?.trim().replace(/^@+/, "") || "Aluno";
}

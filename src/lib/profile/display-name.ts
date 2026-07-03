/** Nome exibido na UI — prioriza nome_completo do cadastro. */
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

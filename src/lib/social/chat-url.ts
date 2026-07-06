/** URL para abrir o chat com um amigo na página /amigos. */
export function buildAmigosChatUrl(username: string): string {
  const u = username.replace(/^@/, "").trim();
  const params = new URLSearchParams({ tab: "mensagens" });
  if (u) params.set("chat", u);
  return `/amigos?${params.toString()}`;
}

export type ClanPapel = "lider" | "vice_lider" | "anciao" | "membro";
export type ClanPrivacidade = "aberto" | "fechado";

export const CLAN_MAX_MEMBROS = 50;

export function hrefPerfilAluno(username: string) {
  return `/perfil/${encodeURIComponent(username)}`;
}

export function hrefClan(clanId: string) {
  return `/cla/${clanId}`;
}

export const CLAN_PAPEL_LABEL: Record<ClanPapel, string> = {
  lider: "Líder",
  vice_lider: "Vice-líder",
  anciao: "Ancião",
  membro: "Membro",
};

export const CLAN_PAPEL_RANK: Record<ClanPapel, number> = {
  lider: 4,
  vice_lider: 3,
  anciao: 2,
  membro: 1,
};

export function podeGerenciarClan(papel: ClanPapel | null | undefined, minimo: ClanPapel = "anciao") {
  if (!papel) return false;
  return CLAN_PAPEL_RANK[papel] >= CLAN_PAPEL_RANK[minimo];
}

export function podeExpulsar(papelAtual: ClanPapel, papelAlvo: ClanPapel) {
  return CLAN_PAPEL_RANK[papelAtual] > CLAN_PAPEL_RANK[papelAlvo] && podeGerenciarClan(papelAtual, "vice_lider");
}

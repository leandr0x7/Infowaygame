export interface AttackOnTitanAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/shingekinokyojin/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares coloridos (anime) — URLs via Fandom CDN */
export const ATTACK_ON_TITAN_AVATARS: AttackOnTitanAvatar[] = [
  { id: "eren", name: "Eren Yeager", url: WIKI("a/a1/Eren_Jaeger_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "mikasa", name: "Mikasa Ackerman", url: WIKI("4/4f/Mikasa_Ackermann_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "armin", name: "Armin Arlert", url: WIKI("9/93/Armin_Arlelt_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "levi", name: "Levi Ackerman", url: WIKI("b/b1/Levi_Ackermann_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "historia", name: "Historia Reiss", url: WIKI("6/65/Historia_Reiss_%28Anime%29_character_image.png"), group: "Realeza" },
  { id: "erwin", name: "Erwin Smith", url: WIKI("d/de/Erwin_Smith_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "hange", name: "Hange Zoe", url: WIKI("e/e4/Hange_Zo%C3%AB_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "jean", name: "Jean Kirstein", url: WIKI("3/38/Jean_Kirschtein_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "connie", name: "Connie Springer", url: WIKI("3/37/Conny_Springer_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "sasha", name: "Sasha Blouse", url: WIKI("0/0a/Sasha_Braus_%28Anime%29_character_image.png"), group: "Escoteiros" },
  { id: "reiner", name: "Reiner Braun", url: WIKI("6/6d/Reiner_Braun_%28Anime%29_character_image.png"), group: "Guerreiros" },
  { id: "annie", name: "Annie Leonhart", url: WIKI("6/66/Annie_Leonhart_%28Anime%29_character_image.png"), group: "Guerreiros" },
  { id: "bertolt", name: "Bertolt Hoover", url: WIKI("5/56/Bertholdt_Hoover_%28Anime%29_character_image.png"), group: "Guerreiros" },
  { id: "zeke", name: "Zeke Yeager", url: WIKI("4/40/Zeke_Jaeger_%28Anime%29_character_image.png"), group: "Guerreiros" },
  { id: "gabi", name: "Gabi Braun", url: WIKI("4/46/Gabi_Braun_%28Anime%29_character_image.png"), group: "Marley" },
  { id: "falco", name: "Falco Grice", url: WIKI("5/5a/Falco_Grice_%28Anime%29_character_image.png"), group: "Marley" },
];

export function getAttackOnTitanAvatar(
  id: string
): AttackOnTitanAvatar | undefined {
  return ATTACK_ON_TITAN_AVATARS.find((a) => a.id === id);
}

export function isAttackOnTitanAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/shingekinokyojin/");
}

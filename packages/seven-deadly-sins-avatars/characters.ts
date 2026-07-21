export interface SevenDeadlySinsAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/nanatsu-no-taizai/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares coloridos (anime) — URLs via Fandom CDN */
export const SEVEN_DEADLY_SINS_AVATARS: SevenDeadlySinsAvatar[] = [
  { id: "meliodas", name: "Meliodas", url: WIKI("b/b8/Meliodas_Demon_Mark_Anime.png"), group: "Sete Pecados" },
  { id: "elizabeth", name: "Elizabeth Liones", url: WIKI("a/ac/Elizabeth_Liones_Anime_Season_3_Design.png"), group: "Liones" },
  { id: "diane", name: "Diane", url: WIKI("4/41/Diane_Anime_Season_3_Design.png"), group: "Sete Pecados" },
  { id: "ban", name: "Ban", url: WIKI("3/32/Ban_Anime_Season_3_Design.png"), group: "Sete Pecados" },
  { id: "king", name: "King", url: WIKI("7/7e/King_Anime_Season_3_Design.png"), group: "Sete Pecados" },
  { id: "gowther", name: "Gowther", url: WIKI("d/d1/Gowther_Anime_Season_3_Design.png"), group: "Sete Pecados" },
  { id: "merlin", name: "Merlin", url: WIKI("0/08/Merlin_Anime_Season_3_Design.png"), group: "Sete Pecados" },
  { id: "escanor", name: "Escanor", url: WIKI("7/7e/Escanor_Anime_Season_3_Design.png"), group: "Sete Pecados" },
  { id: "hawk", name: "Hawk", url: WIKI("e/e3/Hawk_Anime_Season_3_Design.png"), group: "Aliados" },
  { id: "jericho", name: "Jericho", url: WIKI("9/9b/Jericho_in_the_Anime.png"), group: "Cavaleiros" },
  { id: "gilthunder", name: "Gilthunder", url: WIKI("7/79/Gilthunder_Anime.png"), group: "Cavaleiros" },
  { id: "howzer", name: "Howzer", url: WIKI("9/9c/Howzer_Anime_Infobox.png"), group: "Cavaleiros" },
  { id: "arthur", name: "Arthur Pendragon", url: WIKI("1/19/Arthur_Pendragon_anime_design.png"), group: "Camelot" },
  { id: "zeldris", name: "Zeldris", url: WIKI("b/b7/Zeldris_Anime.png"), group: "Dez Mandamentos" },
  { id: "mael", name: "Mael", url: WIKI("b/b2/Mael_Anime_Infobox.png"), group: "Quatro Arcanjos" },
  { id: "ludociel", name: "Ludociel", url: WIKI("1/11/Ludociel_Anime_Infobox.png"), group: "Quatro Arcanjos" },
];

export function getSevenDeadlySinsAvatar(
  id: string
): SevenDeadlySinsAvatar | undefined {
  return SEVEN_DEADLY_SINS_AVATARS.find((a) => a.id === id);
}

export function isSevenDeadlySinsAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/nanatsu-no-taizai/");
}

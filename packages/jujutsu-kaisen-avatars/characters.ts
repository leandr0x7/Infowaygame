export interface JujutsuKaisenAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/jujutsu-kaisen/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const JUJUTSU_KAISEN_AVATARS: JujutsuKaisenAvatar[] = [
  { id: "yuji", name: "Yuji Itadori", url: WIKI("3/35/Yuji_Itadori_%28Anime_4%29.png"), group: "Estudantes" },
  { id: "megumi", name: "Megumi Fushiguro", url: WIKI("6/6e/Megumi_Fushiguro_%28Anime_4%29.png"), group: "Estudantes" },
  { id: "nobara", name: "Nobara Kugisaki", url: WIKI("d/dd/Nobara_Kugisaki_%28Anime_2%29.png"), group: "Estudantes" },
  { id: "gojo", name: "Satoru Gojo", url: WIKI("e/ef/Satoru_Gojo_%28Anime_2%29.png"), group: "Professores" },
  { id: "geto", name: "Suguru Geto", url: WIKI("c/c2/Suguru_Geto_%28Prequel_Anime%29.png"), group: "Vilões" },
  { id: "yuta", name: "Yuta Okkotsu", url: WIKI("e/e6/Yuta_Okkotsu_%28Anime_2%29.png"), group: "Estudantes" },
  { id: "maki", name: "Maki Zenin", url: WIKI("2/2c/Maki_Zen%27in_%28Anime_4%29.png"), group: "Estudantes" },
  { id: "toge", name: "Toge Inumaki", url: WIKI("c/cb/Toge_Inumaki_%28Anime_2%29.png"), group: "Estudantes" },
  { id: "panda", name: "Panda", url: WIKI("4/4f/Panda_%28Anime_3%29.png"), group: "Estudantes" },
  { id: "nanami", name: "Kento Nanami", url: WIKI("b/b0/Kento_Nanami_%28Anime%29.png"), group: "Feiticeiros" },
  { id: "todo", name: "Aoi Todo", url: WIKI("7/79/Aoi_Todo_%28Anime%29.png"), group: "Estudantes" },
  { id: "mahito", name: "Mahito", url: WIKI("4/4e/Mahito_%28Anime%29.png"), group: "Maldições" },
  { id: "sukuna", name: "Ryomen Sukuna", url: WIKI("7/74/Sukuna_%28Volume_29%29.png"), group: "Maldições" },
  { id: "toji", name: "Toji Fushiguro", url: WIKI("d/db/Toji_Fushiguro_%28Anime%29.png"), group: "Assassinos" },
  { id: "choso", name: "Choso", url: WIKI("c/c6/Choso_%28Anime_3%29.png"), group: "Maldições" },
  { id: "shoko", name: "Shoko Ieiri", url: WIKI("a/af/Shoko_Ieiri_%28Anime_2%29.png"), group: "Professores" },
];

export function getJujutsuKaisenAvatar(id: string): JujutsuKaisenAvatar | undefined {
  return JUJUTSU_KAISEN_AVATARS.find((a) => a.id === id);
}

export function isJujutsuKaisenAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/jujutsu-kaisen/");
}
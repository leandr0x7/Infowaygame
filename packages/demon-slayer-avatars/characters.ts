export interface DemonSlayerAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/kimetsu-no-yaiba/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const DEMON_SLAYER_AVATARS: DemonSlayerAvatar[] = [
  { id: "tanjiro", name: "Tanjiro Kamado", url: WIKI("0/05/Tanjiro_anime_right_face.png"), group: "Caçadores" },
  { id: "nezuko", name: "Nezuko Kamado", url: WIKI("0/0e/Nezuko_anime_right_face.png"), group: "Demônios" },
  { id: "zenitsu", name: "Zenitsu Agatsuma", url: WIKI("4/4f/Zenitsu_anime_right_face.png"), group: "Caçadores" },
  { id: "inosuke", name: "Inosuke Hashibira", url: WIKI("d/d4/Inosuke_anime.png"), group: "Caçadores" },
  { id: "giyu", name: "Giyu Tomioka", url: WIKI("4/43/Giyu_anime_design.png"), group: "Hashira" },
  { id: "rengoku", name: "Kyojuro Rengoku", url: WIKI("d/de/Kyojuro_anime_right_face.png"), group: "Hashira" },
  { id: "tengen", name: "Tengen Uzui", url: WIKI("0/07/Tengen_anime.png"), group: "Hashira" },
  { id: "muichiro", name: "Muichiro Tokito", url: WIKI("4/4c/Muichiro_Tokito_Full_Body_%28Anime%29.png"), group: "Hashira" },
  { id: "mitsuri", name: "Mitsuri Kanroji", url: WIKI("7/74/Mitsuri_anime.png"), group: "Hashira" },
  { id: "obanai", name: "Obanai Iguro", url: WIKI("7/70/Obanai_anime_right_face.png"), group: "Hashira" },
  { id: "sanemi", name: "Sanemi Shinazugawa", url: WIKI("3/3f/Sanemi_Shinazugawa_Full_Body_%28Anime%29.png"), group: "Hashira" },
  { id: "gyomei", name: "Gyomei Himejima", url: WIKI("8/85/Gyomei_anime.png"), group: "Hashira" },
  { id: "shinobu", name: "Shinobu Kocho", url: WIKI("e/e5/Shinobu_anime.png"), group: "Hashira" },
  { id: "kanao", name: "Kanao Tsuyuri", url: WIKI("0/02/Kanao_anime_right_face.png"), group: "Caçadores" },
  { id: "muzan", name: "Muzan Kibutsuji", url: WIKI("0/0e/Muzan_Kibutsuji_Full_Body_%28Anime%29.png"), group: "Demônios" },
  { id: "akaza", name: "Akaza", url: WIKI("9/99/Akaza_IC_anime_render.png"), group: "Luas Superiores" },
];

export function getDemonSlayerAvatar(id: string): DemonSlayerAvatar | undefined {
  return DEMON_SLAYER_AVATARS.find((a) => a.id === id);
}

export function isDemonSlayerAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/kimetsu-no-yaiba/");
}
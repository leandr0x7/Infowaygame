export interface TokyoRevengersAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/tokyo-revengers/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares coloridos (anime) — URLs via Fandom CDN */
export const TOKYO_REVENGERS_AVATARS: TokyoRevengersAvatar[] = [
  { id: "takemichi", name: "Takemichi Hanagaki", url: WIKI("3/30/Takemichi_Hanagaki_%282005_-_Anime%29.png"), group: "Tokyo Manji" },
  { id: "mikey", name: "Manjiro Sano", url: WIKI("7/7a/Manjiro_Sano_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "draken", name: "Ken Ryuguji", url: WIKI("0/06/Ken_Ryuguji_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "baji", name: "Keisuke Baji", url: WIKI("e/e6/Keisuke_Baji_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "chifuyu", name: "Chifuyu Matsuno", url: WIKI("c/cf/Chifuyu_Matsuno_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "kazutora", name: "Kazutora Hanemiya", url: WIKI("4/4e/Kazutora_Hanemiya_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "hakkai", name: "Hakkai Shiba", url: WIKI("4/4a/Hakkai_Shiba_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "mitsuya", name: "Takashi Mitsuya", url: WIKI("a/aa/Takashi_Mitsuya_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "inui", name: "Seishu Inui", url: WIKI("b/b9/Seishu_Inui_%28Anime%29.png"), group: "Black Dragon" },
  { id: "koko", name: "Hajime Kokonoi", url: WIKI("5/55/Hajime_Kokonoi_%28Anime%29.png"), group: "Black Dragon" },
  { id: "taiju", name: "Taiju Shiba", url: WIKI("e/e0/Taiju_Shiba_%28Anime%29.png"), group: "Black Dragon" },
  { id: "sanzu", name: "Haruchiyo Sanzu", url: WIKI("f/f7/Haruchiyo_Sanzu_%28Anime%29.png"), group: "Tokyo Manji" },
  { id: "kakucho", name: "Kakucho", url: WIKI("6/6d/Kakucho_%28Anime%29.png"), group: "Tenjiku" },
  { id: "izana", name: "Izana Kurokawa", url: WIKI("9/93/Izana_Kurokawa_%28Anime%29.png"), group: "Tenjiku" },
  { id: "naoto", name: "Naoto Tachibana", url: WIKI("c/c5/Naoto_Tachibana_%282005_-_Anime%29.png"), group: "Aliados" },
  { id: "hinata", name: "Hinata Tachibana", url: WIKI("4/44/Hinata_Tachibana_%282005_-_Anime%29.png"), group: "Aliados" },
];

export function getTokyoRevengersAvatar(id: string): TokyoRevengersAvatar | undefined {
  return TOKYO_REVENGERS_AVATARS.find((a) => a.id === id);
}

export function isTokyoRevengersAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/tokyo-revengers/");
}

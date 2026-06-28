export interface NarutoAvatar {
  id: string;
  name: string;
  url: string;
  /** Time 7 / Akatsuki / Kage etc. */
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/naruto/images/${path}/revision/latest/scale-to-width-down/300`;

/** Personagens populares de Naruto — URLs verificadas via Narutopedia (Fandom CDN) */
export const NARUTO_AVATARS: NarutoAvatar[] = [
  { id: "naruto", name: "Naruto Uzumaki", url: WIKI("d/d6/Naruto_Part_I.png"), group: "Time 7" },
  { id: "sasuke", name: "Sasuke Uchiha", url: WIKI("1/13/Sasuke_Part_2.png"), group: "Time 7" },
  { id: "sakura", name: "Sakura Haruno", url: WIKI("6/64/Sakura_Part_1.png"), group: "Time 7" },
  { id: "kakashi", name: "Kakashi Hatake", url: WIKI("2/27/Kakashi_Hatake.png"), group: "Time 7" },
  { id: "hinata", name: "Hinata Hyuga", url: WIKI("7/79/Hinata_Part_II.png"), group: "Konoha" },
  { id: "shikamaru", name: "Shikamaru Nara", url: WIKI("4/44/Shikamaru_Part_I.png"), group: "Konoha" },
  { id: "lee", name: "Rock Lee", url: WIKI("9/97/Rock_Lee_Part_I.png"), group: "Konoha" },
  { id: "neji", name: "Neji Hyuga", url: WIKI("a/a8/Neji_Part_II.png"), group: "Konoha" },
  { id: "gaara", name: "Gaara", url: WIKI("0/0f/Gaara_Part_II.png"), group: "Kazekage" },
  { id: "temari", name: "Temari", url: WIKI("b/bb/Temari_newshot.png"), group: "Sunagakure" },
  { id: "itachi", name: "Itachi Uchiha", url: WIKI("5/5e/Itachi_Akatsuki.png"), group: "Akatsuki" },
  { id: "pain", name: "Pain", url: WIKI("4/46/Nagato.png"), group: "Akatsuki" },
  { id: "deidara", name: "Deidara", url: WIKI("0/06/Deidara.png"), group: "Akatsuki" },
  { id: "kisame", name: "Kisame", url: WIKI("f/f7/Kisame_Hoshigaki_full.png"), group: "Akatsuki" },
  { id: "konan", name: "Konan", url: WIKI("3/36/Young_Konan_OL.png"), group: "Akatsuki" },
  { id: "obito", name: "Obito Uchiha", url: WIKI("4/4a/Obito_Uchiha.png"), group: "Akatsuki" },
  { id: "madara", name: "Madara Uchiha", url: WIKI("f/fd/Madara.png"), group: "Uchiha" },
  { id: "jiraiya", name: "Jiraiya", url: WIKI("1/1f/Jiraiya_Young.png"), group: "Sannin" },
  { id: "tsunade", name: "Tsunade", url: WIKI("6/62/Kid_Tsunade.png"), group: "Sannin" },
  { id: "orochimaru", name: "Orochimaru", url: WIKI("1/14/Orochimaru_Infobox.png"), group: "Sannin" },
  { id: "minato", name: "Minato Namikaze", url: WIKI("e/eb/Minato_Jonin.png"), group: "Hokage" },
  { id: "guy", name: "Might Guy", url: WIKI("3/31/Might_Guy.png"), group: "Konoha" },
  { id: "bee", name: "Killer Bee", url: WIKI("6/63/Killer_B.png"), group: "Kumo" },
  { id: "kiba", name: "Kiba Inuzuka", url: WIKI("0/03/Kiba.png"), group: "Konoha" },
];

export function getNarutoAvatar(id: string): NarutoAvatar | undefined {
  return NARUTO_AVATARS.find((a) => a.id === id);
}

export function isNarutoAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/naruto/");
}

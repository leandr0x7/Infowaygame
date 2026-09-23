export interface JojoAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/jjba/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN (jojo.fandom.com / jjba) */
export const JOJO_AVATARS: JojoAvatar[] = [
  {
    id: "jonathan",
    name: "Jonathan Joestar",
    url: "https://static.wikia.nocookie.net/jjba/images/f/fd/Jonathan_Joestar_Menacing.png/revision/latest",
    group: "Phantom Blood",
  },
  { id: "dio", name: "Dio Brando", url: WIKI("1/17/DioBPflww.png"), group: "Phantom Blood" },
  { id: "joseph", name: "Joseph Joestar", url: WIKI("1/1e/Joseph_Joestar_anime.png"), group: "Battle Tendency" },
  { id: "caesar", name: "Caesar Zeppeli", url: WIKI("7/73/Caesar_intro.png"), group: "Battle Tendency" },
  { id: "jotaro", name: "Jotaro Kujo", url: WIKI("0/01/JotaroProfile.png"), group: "Stardust Crusaders" },
  { id: "kakyoin", name: "Noriaki Kakyoin", url: WIKI("5/50/Kakyoin01.jpg"), group: "Stardust Crusaders" },
  { id: "polnareff", name: "Jean Pierre Polnareff", url: WIKI("7/78/Polnareff_manga_profile.png"), group: "Stardust Crusaders" },
  { id: "avdol", name: "Muhammad Avdol", url: WIKI("9/9e/YESIAM%21.png"), group: "Stardust Crusaders" },
  { id: "josuke", name: "Josuke Higashikata", url: WIKI("1/19/Josuke_1st_Anime.png"), group: "Diamond is Unbreakable" },
  { id: "okuyasu", name: "Okuyasu Nijimura", url: WIKI("4/44/Okuyasu_Manga.jpg"), group: "Diamond is Unbreakable" },
  { id: "koichi", name: "Koichi Hirose", url: WIKI("8/82/Koichi_Profile.png"), group: "Diamond is Unbreakable" },
  { id: "rohan", name: "Rohan Kishibe", url: WIKI("e/ec/Rohan_Pro_Ep9.png"), group: "Diamond is Unbreakable" },
  { id: "kira", name: "Yoshikage Kira", url: WIKI("c/ca/Scarykira.png"), group: "Diamond is Unbreakable" },
  { id: "giorno", name: "Giorno Giovanna", url: WIKI("a/a1/Giornogiovanna.png"), group: "Golden Wind" },
  { id: "bruno", name: "Bruno Bucciarati", url: WIKI("a/af/Bruno_Bucciarati_Anime.png"), group: "Golden Wind" },
  { id: "mista", name: "Guido Mista", url: WIKI("b/b8/Mista_Manga.jpg"), group: "Golden Wind" },
  { id: "narancia", name: "Narancia Ghirga", url: WIKI("e/e8/Narancia_Anime.png"), group: "Golden Wind" },
  { id: "jolyne", name: "Jolyne Cujoh", url: WIKI("8/84/Jolyne_Cujoh.png"), group: "Stone Ocean" },
  { id: "pucci", name: "Enrico Pucci", url: WIKI("8/8d/Pucci-Anime-2.png"), group: "Stone Ocean" },
  { id: "johnny", name: "Johnny Joestar", url: WIKI("1/13/Johnny_Joestar_infobox.png"), group: "Steel Ball Run" },
  { id: "gyro", name: "Gyro Zeppeli", url: WIKI("d/df/GyroP.png"), group: "Steel Ball Run" },
];

export function getJojoAvatar(id: string): JojoAvatar | undefined {
  return JOJO_AVATARS.find((a) => a.id === id);
}

export function isJojoAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/jjba/");
}

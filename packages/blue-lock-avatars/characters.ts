export interface BlueLockAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/bluelock/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares coloridos (anime) — URLs via Fandom CDN */
export const BLUE_LOCK_AVATARS: BlueLockAvatar[] = [
  { id: "isagi", name: "Yoichi Isagi", url: WIKI("b/b1/Yoichi_Isagi_%28anime%29.png"), group: "Blue Lock" },
  { id: "bachira", name: "Meguru Bachira", url: WIKI("d/d3/Meguru_Bachira_S2_anime_design.png"), group: "Blue Lock" },
  { id: "kunigami", name: "Rensuke Kunigami", url: WIKI("d/db/Rensuke_Kunigami_uniform_anime_design.png"), group: "Blue Lock" },
  { id: "chigiri", name: "Hyoma Chigiri", url: WIKI("0/00/Hyoma_Chigiri_S2_anime_design.png"), group: "Blue Lock" },
  { id: "nagi", name: "Seishiro Nagi", url: WIKI("8/8a/Seishiro_Nagi_S2_anime_design.png"), group: "Blue Lock" },
  { id: "reo", name: "Reo Mikage", url: WIKI("f/f0/Reo_Mikage_S2_anime_design.png"), group: "Blue Lock" },
  { id: "baro", name: "Shoei Baro", url: WIKI("d/d0/Shoei_Baro_S2_anime_design.png"), group: "Blue Lock" },
  { id: "rin", name: "Rin Itoshi", url: WIKI("e/e7/Rin_Itoshi_S2_anime_design.png"), group: "Blue Lock" },
  { id: "sae", name: "Sae Itoshi", url: WIKI("d/dd/Sae_Itoshi_anime_design.png"), group: "Japão" },
  { id: "kaiser", name: "Michael Kaiser", url: WIKI("2/2f/Michael_Kaiser_anime.png"), group: "Bastard München" },
  { id: "niko", name: "Ikki Niko", url: WIKI("2/23/Ikki_Niko_S2_anime_design.png"), group: "Blue Lock" },
  { id: "raichi", name: "Jingo Raichi", url: WIKI("1/1d/Jingo_Raichi_S2_anime_design.png"), group: "Blue Lock" },
  { id: "gagamaru", name: "Gin Gagamaru", url: WIKI("6/65/Gin_Gagamaru_S2_anime_design.png"), group: "Blue Lock" },
  { id: "kuon", name: "Wataru Kuon", url: WIKI("5/50/Wataru_Kuon_uniform_anime_design.png"), group: "Blue Lock" },
  { id: "aiku", name: "Oliver Aiku", url: WIKI("8/87/Oliver_Aiku_S2_anime_design.png"), group: "U-20" },
  { id: "igarashi", name: "Gurimu Igarashi", url: WIKI("3/3b/Gurimu_Igarashi_S2_anime_design.png"), group: "Blue Lock" },
];

export function getBlueLockAvatar(id: string): BlueLockAvatar | undefined {
  return BLUE_LOCK_AVATARS.find((a) => a.id === id);
}

export function isBlueLockAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/bluelock/");
}

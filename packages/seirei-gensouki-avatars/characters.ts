export interface SeireiGensoukiAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/seirei-gensouki/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const SEIREI_GENSOUKI_AVATARS: SeireiGensoukiAvatar[] = [
  { id: "haruto", name: "Haruto Amakawa", url: WIKI("b/b8/Haruto%28Anime%29.png"), group: "Protagonistas" },
  { id: "celia", name: "Celia Claire", url: WIKI("0/0b/Celia_profile.png"), group: "Beltrum" },
  { id: "latifa", name: "Latifa", url: WIKI("f/fc/Latifa_profile_pic.png"), group: "Família" },
  { id: "aishia", name: "Aishia", url: WIKI("8/8f/V23_bonus_tapestry_full.png"), group: "Espíritos" },
  { id: "christina", name: "Christina Beltrum", url: WIKI("e/ec/Christina_profpic2.png"), group: "Beltrum" },
  { id: "flora", name: "Flora Beltrum", url: WIKI("6/65/Flora_prof.png"), group: "Beltrum" },
  { id: "sara", name: "Sara", url: WIKI("3/35/Sara_profpic.png"), group: "Espíritos" },
  { id: "orphia", name: "Orphia", url: WIKI("4/4e/Orphia_prof1.png"), group: "Espíritos" },
  { id: "alma", name: "Alma", url: WIKI("2/2c/Alma_profpic.png"), group: "Espíritos" },
  { id: "miharu", name: "Miharu Ayase", url: WIKI("a/a2/V19034.png"), group: "Terra" },
  { id: "aki", name: "Aki Sendo", url: WIKI("1/1d/GesuAki_portrait.JPG"), group: "Terra" },
  { id: "masato", name: "Masato Sendo", url: WIKI("3/32/Masato_profile_CI.png"), group: "Terra" },
  { id: "liselotte", name: "Liselotte Cretia", url: WIKI("8/87/Liselotte_prof.png"), group: "Galarc" },
  { id: "roanna", name: "Roanna Fontaine", url: WIKI("0/01/V1607.jpg"), group: "Beltrum" },
  { id: "satsuki", name: "Satsuki Sumeragi", url: WIKI("7/71/SatsukiPic.jpg"), group: "Terra" },
  { id: "lilianna", name: "Lilianna Centostella", url: WIKI("3/37/LilianaPic2.jpg"), group: "Centostella" },
];

export function getSeireiGensoukiAvatar(id: string): SeireiGensoukiAvatar | undefined {
  return SEIREI_GENSOUKI_AVATARS.find((a) => a.id === id);
}

export function isSeireiGensoukiAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/seirei-gensouki/");
}
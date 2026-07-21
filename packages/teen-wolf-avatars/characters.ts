export interface TeenWolfAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/teenwolf/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const TEEN_WOLF_AVATARS: TeenWolfAvatar[] = [
  { id: "scott", name: "Scott McCall", url: WIKI("a/a5/Scott_%2821%29.jpg"), group: "Pack" },
  { id: "allison", name: "Allison Argent", url: WIKI("a/a5/Teen_Wolf_Movie_Allison_Argent_on_the_battlefield_2026.png"), group: "Caçadores" },
  { id: "stiles", name: "Stiles Stilinski", url: WIKI("0/08/Dylan-O%27Brien-Stiles-getting-closer-to-portal-Teen-Wolf-Season-6-Episode-10-Riders-on-the-Storm.jpg"), group: "Pack" },
  { id: "lydia", name: "Lydia Martin", url: WIKI("2/28/Holland-Roden-Lydia-in-hallway-Teen-Wolf-Season-6-Episode-1-Memory-Lost.png"), group: "Pack" },
  { id: "derek", name: "Derek Hale", url: WIKI("4/45/Teen_Wolf_Season_4_Episode_5_IED_Derek_smile.png"), group: "Hale" },
  { id: "isaac", name: "Isaac Lahey", url: WIKI("0/0d/Teen_Wolf_Season_3_Episode_14_More_Bad_Than_Good_Daniel_Sharman_Isaac_eyes_glow.jpg"), group: "Pack" },
  { id: "jackson", name: "Jackson Whittemore", url: WIKI("0/03/Colton-Haynes-Jackson-kanima-eyes-Teen-Wolf-Season-6-Episode-20-The-Wolves-of-War.jpg"), group: "Pack" },
  { id: "kira", name: "Kira Yukimura", url: WIKI("6/68/Teen_Wolf_Season_5_Episode_3_Dreamcatcher_Kira_aura_close-up.png"), group: "Pack" },
  { id: "malia", name: "Malia Tate", url: WIKI("5/56/Shelley-Hennig-Malia-werecoyote-shift-Teen-Wolf-Season-6-Episode-4-Relics.jpg"), group: "Pack" },
  { id: "liam", name: "Liam Dunbar", url: WIKI("0/07/Dylan-Sprayberry-Liam-gold-Beta-eyes-Teen-Wolf-Season-6-Episode-2-Superposition.jpg"), group: "Pack" },
  { id: "theo", name: "Theo Raeken", url: WIKI("1/11/Cody-Christian-Theo-sad-Teen-Wolf-Season-6-Episode-20-The-Wolves-of-War.jpg"), group: "Vilões" },
  { id: "peter", name: "Peter Hale", url: WIKI("7/7e/Ian-Bohen-Peter-Teen-Wolf-Season-6-Episode-5-Radio-Silence.jpg"), group: "Hale" },
  { id: "chris", name: "Chris Argent", url: WIKI("a/a1/JR-Bourne-Chris-Argent-Teen-Wolf-Season-6-Episode-4-Relics.jpg"), group: "Caçadores" },
  { id: "melissa", name: "Melissa McCall", url: WIKI("e/eb/Melissa-Ponzio-Melissa-McCall-Teen-Wolf-Season-6-Episode-3-Sundowning.jpg"), group: "Aliados" },
  { id: "deaton", name: "Alan Deaton", url: WIKI("d/d3/Teen_Wolf_Season_4_Episode_11_A_Promise_to_the_Dead_Deaton_Bone.png"), group: "Aliados" },
  { id: "parrish", name: "Jordan Parrish", url: WIKI("1/12/Ryan-Kelley-Parrish-Hellhound-eyes-Teen-Wolf-Season-6-Episode-4-Relics.jpg"), group: "Pack" },
];

export function getTeenWolfAvatar(id: string): TeenWolfAvatar | undefined {
  return TEEN_WOLF_AVATARS.find((a) => a.id === id);
}

export function isTeenWolfAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/teenwolf/");
}
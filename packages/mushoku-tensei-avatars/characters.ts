export interface MushokuTenseiAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/mushokutensei/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const MUSHOKU_TENSEI_AVATARS: MushokuTenseiAvatar[] = [
  { id: "rudeus", name: "Rudeus Greyrat", url: WIKI("2/2d/MT-AN-S3P1v2-Rudeus-FullBody.png"), group: "Protagonistas" },
  { id: "eris", name: "Eris Greyrat", url: WIKI("0/0b/MT-AN-S3SK-Eris-FullBody.png"), group: "Família" },
  { id: "roxy", name: "Roxy Migurdia", url: WIKI("4/49/MT-AN-S3P1v2-Roxy-FullBody.png"), group: "Família" },
  { id: "sylphie", name: "Sylphiette", url: WIKI("c/cf/MT-AN-S3P1v2-Sylphiette-FullBody.png"), group: "Família" },
  { id: "paul", name: "Paul Greyrat", url: WIKI("b/ba/Paul-Greyrat-Season2-Anime-FullBody.png"), group: "Família" },
  { id: "zenith", name: "Zenith Greyrat", url: WIKI("1/19/MT-AN-S3P1-Zenith-FullBody.png"), group: "Família" },
  { id: "ghislaine", name: "Ghislaine Dedoldia", url: WIKI("f/f6/Ghislaine_Dedoldia_anime.png"), group: "Aliados" },
  { id: "ruijerd", name: "Ruijerd Superdia", url: WIKI("2/21/RuijerdAnime1.png"), group: "Aliados" },
  { id: "aisha", name: "Aisha Greyrat", url: WIKI("3/3c/MT-AN-S2-Aisha-FullBody.png"), group: "Família" },
  { id: "norn", name: "Norn Greyrat", url: WIKI("0/08/MT-AN-S2-Norn-FullBody.png"), group: "Família" },
  { id: "orsted", name: "Orsted", url: WIKI("e/ec/Orsted_Anime.png"), group: "Dragão" },
  { id: "hitogami", name: "Hitogami", url: WIKI("3/30/Hitogami_Anime.png"), group: "Vilões" },
  { id: "kishirika", name: "Kishirika Kishirisu", url: WIKI("6/6e/Kishirika_Anime.png"), group: "Demônios" },
  { id: "perugius", name: "Perugius Dola", url: WIKI("9/9c/Perugius-Dola-AN-S3.jpg"), group: "Aliados" },
  { id: "zanoba", name: "Zanoba Shirone", url: WIKI("6/68/MT-AN-S2-Zanoba-FullBody.png"), group: "Aliados" },
  { id: "julie", name: "Julie", url: WIKI("5/54/MT-AN-S2-Julie-FullBody.png"), group: "Aliados" },
];

export function getMushokuTenseiAvatar(id: string): MushokuTenseiAvatar | undefined {
  return MUSHOKU_TENSEI_AVATARS.find((a) => a.id === id);
}

export function isMushokuTenseiAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/mushokutensei/");
}
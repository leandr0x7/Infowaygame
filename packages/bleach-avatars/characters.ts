export interface BleachAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/bleach/images/${path}/revision/latest/scale-to-width-down/300?path-prefix=en`;

/** Avatares — URLs via Fandom CDN */
export const BLEACH_AVATARS: BleachAvatar[] = [
  { id: "ichigo", name: "Ichigo Kurosaki", url: WIKI("4/41/NBFHIchigo_profile.png"), group: "Karakura" },
  { id: "rukia", name: "Rukia Kuchiki", url: WIKI("2/23/NBFHRukia_profile.png"), group: "Gotei 13" },
  { id: "orihime", name: "Orihime Inoue", url: WIKI("9/94/686Post-War_Orihime.png"), group: "Karakura" },
  { id: "chad", name: "Yasutora Sado", url: WIKI("4/4b/686Post-War_Sado.png"), group: "Karakura" },
  { id: "uryu", name: "Uryu Ishida", url: WIKI("0/05/Ep344UryuProfile3.png"), group: "Karakura" },
  { id: "renji", name: "Renji Abarai", url: WIKI("6/65/685Renji_profile.png"), group: "Gotei 13" },
  { id: "byakuya", name: "Byakuya Kuchiki", url: WIKI("f/f2/686Byakuya_profile.png"), group: "Gotei 13" },
  { id: "hitsugaya", name: "Toshiro Hitsugaya", url: WIKI("4/44/Ep363HitsugayaProfile.png"), group: "Gotei 13" },
  { id: "kenpachi", name: "Kenpachi Zaraki", url: WIKI("e/e7/Ep386KenpachiProfile.png"), group: "Gotei 13" },
  { id: "aizen", name: "Sosuke Aizen", url: WIKI("6/68/682Aizen_profile.png"), group: "Vilões" },
  { id: "urahara", name: "Kisuke Urahara", url: WIKI("1/16/Ep329UraharaProfileOption4.png"), group: "Aliados" },
  { id: "yoruichi", name: "Yoruichi Shihoin", url: WIKI("6/62/Ep246YoruichiShih%C5%8Din.png"), group: "Aliados" },
  { id: "grimmjow", name: "Grimmjow Jaegerjaquez", url: WIKI("4/4c/Ep398GrimmjowProfile.png"), group: "Espada" },
  { id: "ulquiorra", name: "Ulquiorra Cifer", url: WIKI("b/bd/Ep267UlquiorraProfile2.png"), group: "Espada" },
  { id: "nelliel", name: "Nelliel Tu Odelschwanck", url: WIKI("a/a3/Ep398NellielProfile.png"), group: "Espada" },
  { id: "shinji", name: "Shinji Hirako", url: WIKI("d/dd/Ep366ShinjiHirako.png"), group: "Visored" },
];

export function getBleachAvatar(id: string): BleachAvatar | undefined {
  return BLEACH_AVATARS.find((a) => a.id === id);
}

export function isBleachAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/bleach/");
}
export interface MyHeroAcademiaAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/bokunoheroacademia/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const MY_HERO_ACADEMIA_AVATARS: MyHeroAcademiaAvatar[] = [
  { id: "deku", name: "Izuku Midoriya", url: WIKI("2/2b/Izuku_Midoriya_Costume_Databook.png"), group: "UA" },
  { id: "bakugo", name: "Katsuki Bakugo", url: WIKI("b/b3/Katsuki_Bakugo_Winter_Costume_2_%28Anime%29.png"), group: "UA" },
  { id: "uraraka", name: "Ochaco Uraraka", url: WIKI("f/f8/Ochaco_Uraraka_Action_5.png"), group: "UA" },
  { id: "todoroki", name: "Shoto Todoroki", url: WIKI("d/d8/Shoto_Todoroki_Action_5.png"), group: "UA" },
  { id: "allmight", name: "All Might", url: WIKI("c/cd/Toshinori_Yagi_Golden_Age_Hero_Costume_%28Anime%29.png"), group: "Heróis" },
  { id: "ida", name: "Tenya Ida", url: WIKI("b/b8/Tenya_Ida_Action_5.png"), group: "UA" },
  { id: "tsuyu", name: "Tsuyu Asui", url: WIKI("a/a9/Tsuyu_Asui_Action_4.png"), group: "UA" },
  { id: "kirishima", name: "Eijiro Kirishima", url: WIKI("3/31/Eijiro_Kirishima_Action_5.png"), group: "UA" },
  { id: "kaminari", name: "Denki Kaminari", url: WIKI("d/d0/Denki_Kaminari_Action_5.png"), group: "UA" },
  { id: "momo", name: "Momo Yaoyorozu", url: WIKI("8/8f/Momo_Yaoyorozu_Action_2.png"), group: "UA" },
  { id: "tokoyami", name: "Fumikage Tokoyami", url: WIKI("3/39/Fumikage_Tokoyami_Action_4.png"), group: "UA" },
  { id: "jiro", name: "Kyoka Jiro", url: WIKI("2/2b/Kyoka_Jiro_Action_4.png"), group: "UA" },
  { id: "mina", name: "Mina Ashido", url: WIKI("d/de/Mina_Ashido_Action_2.png"), group: "UA" },
  { id: "shigaraki", name: "Tomura Shigaraki", url: WIKI("2/25/Final_War_Tomura_Shigaraki.png"), group: "Vilões" },
  { id: "toga", name: "Himiko Toga", url: WIKI("e/e0/Himiko_Toga_Anime_Action_5.png"), group: "Vilões" },
  { id: "endeavor", name: "Endeavor", url: WIKI("d/d4/Enji_Todoroki_S7_Visual.png"), group: "Heróis" },
];

export function getMyHeroAcademiaAvatar(id: string): MyHeroAcademiaAvatar | undefined {
  return MY_HERO_ACADEMIA_AVATARS.find((a) => a.id === id);
}

export function isMyHeroAcademiaAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/bokunoheroacademia/");
}
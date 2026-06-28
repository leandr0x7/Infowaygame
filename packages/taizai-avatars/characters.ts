export interface TaizaiAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/nanatsu-no-taizai/images/${path}/revision/latest/scale-to-width-down/300`;

/** Personagens de Nanatsu no Taizai — URLs via Fandom CDN */
export const TAIZAI_AVATARS: TaizaiAvatar[] = [
  {
    id: "meliodas",
    name: "Meliodas",
    url: WIKI("0/00/Meliodas_anime_design_%284KOA%29_Season_2.png"),
    group: "7 Pecados",
  },
  {
    id: "ban",
    name: "Ban",
    url: WIKI("9/92/Ban_%284KOA%29.png"),
    group: "7 Pecados",
  },
  {
    id: "king",
    name: "King",
    url: WIKI("1/16/King_%284KOA%29.png"),
    group: "7 Pecados",
  },
  {
    id: "diane",
    name: "Diane",
    url: WIKI("9/92/Diane_%284KOA%29.png"),
    group: "7 Pecados",
  },
  {
    id: "gowther",
    name: "Gowther",
    url: WIKI("9/9c/Gowther_anime_design_%284KOA%29.png"),
    group: "7 Pecados",
  },
  {
    id: "merlin",
    name: "Merlin",
    url: WIKI("c/c4/Merlin_as_Gawain%27s_%22Servant%22.png"),
    group: "7 Pecados",
  },
  {
    id: "escanor",
    name: "Escanor",
    url: WIKI("f/fe/Escanor_as_Gawain%27s_%22Valet%22.png"),
    group: "7 Pecados",
  },
  {
    id: "elizabeth",
    name: "Elizabeth",
    url: WIKI("f/fb/Queen_Elizabeth_%284KOA_Anime%29.png"),
    group: "Reino",
  },
  {
    id: "hawk",
    name: "Hawk",
    url: WIKI("e/e3/Hawk_Anime_Season_3_Design.png"),
    group: "Boar Hat",
  },
  {
    id: "gilthunder",
    name: "Gilthunder",
    url: WIKI("9/9b/Gilthunder_%284KOA_Anime%29.png"),
    group: "Reino",
  },
  {
    id: "howzer",
    name: "Howzer",
    url: WIKI("7/7f/Howzer_%284KOA_Part2%29.png"),
    group: "Reino",
  },
  {
    id: "elaine",
    name: "Elaine",
    url: WIKI("9/99/Elaine_%284KOA%29.png"),
    group: "Fairy Forest",
  },
  {
    id: "jericho",
    name: "Jericho",
    url: WIKI("5/5e/Jericho_%284KOA_Anime%29.png"),
    group: "Reino",
  },
];

export function getTaizaiAvatar(id: string): TaizaiAvatar | undefined {
  return TAIZAI_AVATARS.find((a) => a.id === id);
}

export function isTaizaiAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/nanatsu-no-taizai/");
}

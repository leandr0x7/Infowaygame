export interface PercyJacksonAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/olympians/images/${path}/revision/latest/scale-to-width-down/300`;

/** Percy Jackson (Disney+) — Fandom olympians, evita o limite da Wikimedia. */
export const PERCY_JACKSON_AVATARS: PercyJacksonAvatar[] = [
  { id: "percy", name: "Percy Jackson", url: WIKI("4/4b/Percy_Jackson-Disney%2B.jpg"), group: "Disney+" },
  { id: "annabeth", name: "Annabeth Chase", url: WIKI("d/d3/Annabeth_Chase-Disney%2B.jpeg"), group: "Disney+" },
  { id: "grover", name: "Grover Underwood", url: WIKI("d/d0/Grover_Underwood-Disney%2B.jpg"), group: "Disney+" },
  { id: "luke", name: "Luke Castellan", url: WIKI("d/d6/Luke_Castellan-Disney%2B.jpg"), group: "Disney+" },
  { id: "chiron", name: "Quíron", url: WIKI("1/12/Chiron-Disney%2B.jpeg"), group: "Disney+" },
  {
    id: "poseidon",
    name: "Poseidon",
    url: WIKI(
      "d/d6/PERCY_JACKSON_%26_THE_OLYMPIANS_-_%E2%80%9DEpisode_108%E2%80%9D_%28Disney-David_Bukach%29TOBY_STEPHENS.jpeg"
    ),
    group: "Deuses",
  },
  { id: "ares", name: "Ares", url: WIKI("5/53/Ares-Disney%2B.jpg"), group: "Deuses" },
];

export function getPercyJacksonAvatar(id: string) {
  return PERCY_JACKSON_AVATARS.find((a) => a.id === id);
}
export function isPercyJacksonAvatarUrl(url: string) {
  return PERCY_JACKSON_AVATARS.some((a) => a.url === url);
}

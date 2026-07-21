export interface OnePieceAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/onepiece/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const ONE_PIECE_AVATARS: OnePieceAvatar[] = [
  { id: "luffy", name: "Monkey D. Luffy", url: WIKI("6/6d/Monkey_D._Luffy_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "zoro", name: "Roronoa Zoro", url: WIKI("5/52/Roronoa_Zoro_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "nami", name: "Nami", url: WIKI("6/68/Nami_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "usopp", name: "Usopp", url: WIKI("3/35/Usopp_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "sanji", name: "Sanji", url: WIKI("b/b6/Sanji_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "chopper", name: "Tony Tony Chopper", url: WIKI("a/af/Tony_Tony_Chopper_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "robin", name: "Nico Robin", url: WIKI("b/bc/Nico_Robin_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "franky", name: "Franky", url: WIKI("8/8c/Franky_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "brook", name: "Brook", url: WIKI("4/41/Brook_Anime_Post_Timeskip_Infobox.png"), group: "Chapéus de Palha" },
  { id: "jinbe", name: "Jinbe", url: WIKI("8/81/Jinbe_Anime_Infobox.png"), group: "Chapéus de Palha" },
  { id: "ace", name: "Portgas D. Ace", url: WIKI("4/4f/Portgas_D._Ace_Anime_Infobox.png"), group: "Aliados" },
  { id: "law", name: "Trafalgar Law", url: WIKI("4/4d/Trafalgar_D._Water_Law_Anime_Post_Timeskip_Infobox.png"), group: "Supernovas" },
  { id: "hancock", name: "Boa Hancock", url: WIKI("f/f0/Boa_Hancock_Anime_Infobox.png"), group: "Yonkou" },
  { id: "shanks", name: "Shanks", url: WIKI("6/66/Shanks_Anime_Infobox.png"), group: "Yonkou" },
  { id: "blackbeard", name: "Marshall D. Teach", url: WIKI("f/ff/Marshall_D._Teach_Anime_Post_Timeskip_Infobox.png"), group: "Yonkou" },
  { id: "yamato", name: "Yamato", url: WIKI("b/bd/Yamato_Anime_Infobox.png"), group: "Wano" },
];

export function getOnePieceAvatar(id: string): OnePieceAvatar | undefined {
  return ONE_PIECE_AVATARS.find((a) => a.id === id);
}

export function isOnePieceAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/onepiece/");
}
export interface TeenTitansAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (imgPath: string) =>
  `https://static.wikia.nocookie.net/teentitans/images/${imgPath}/revision/latest/scale-to-width-down/300`;

/**
 * Avatares do desenho Teen Titans (série animada 2003) — Teen Titans Wiki / Fandom CDN.
 * Não usa a série live-action Titans.
 */
export const TEEN_TITANS_AVATARS: TeenTitansAvatar[] = [
  // Titãs principais
  { id: "robin", name: "Robin", url: WIKI("1/1b/Robin.png"), group: "Titãs" },
  { id: "starfire", name: "Estelar", url: WIKI("f/f9/Tt_starfire_174x252.png"), group: "Titãs" },
  { id: "raven", name: "Ravena", url: WIKI("6/66/Raven.png"), group: "Titãs" },
  { id: "beast-boy", name: "Mutano", url: WIKI("c/c1/Beast_Boy.png"), group: "Titãs" },
  { id: "cyborg", name: "Ciborgue", url: WIKI("a/a3/Cyborg.png"), group: "Titãs" },
  // Aliados
  { id: "terra", name: "Terra", url: WIKI("3/3e/TerraStill.png"), group: "Aliados" },
  { id: "aqualad", name: "Aqualad", url: WIKI("a/ae/AqualadTransparent.png"), group: "Titãs Leste" },
  { id: "bumblebee", name: "Abelha", url: WIKI("6/66/Bumblebee1_SG2_CNTT.jpg"), group: "Titãs Leste" },
  { id: "speedy", name: "Arsenal / Speedy", url: WIKI("b/be/Speedy1_%28Michael_Zeck%29.jpg"), group: "Titãs Leste" },
  { id: "red-x", name: "Red X", url: WIKI("5/5f/Red_X.png"), group: "Aliados" },
  // Vilões
  { id: "slade", name: "Slade", url: WIKI("7/7e/SladeStill.png"), group: "Vilões" },
  { id: "jinx", name: "Jinx", url: WIKI("d/dd/Jinx_%28Teen_Titans%29.png"), group: "Vilões" },
  { id: "gizmo", name: "Gizmo", url: WIKI("e/eb/Gizmo1_SG2_CNTT.jpg"), group: "H.I.V.E." },
  {
    id: "mammoth",
    name: "Mammoth",
    url: WIKI("7/7e/Mammoth_%28Teen_Titans_2003_Animated%29.webp"),
    group: "H.I.V.E.",
  },
  { id: "trigon", name: "Trigon", url: WIKI("2/2d/Trigon1_%28Michael_Zeck%29.jpg"), group: "Vilões" },
];

export function getTeenTitansAvatar(id: string) {
  return TEEN_TITANS_AVATARS.find((a) => a.id === id);
}

export function isTeenTitansAvatarUrl(url: string) {
  return url.includes("static.wikia.nocookie.net/teentitans/");
}

export interface GossipGirlAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/gossipgirl/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — 15 personagens via Fandom CDN (imagem da página de cada um) */
export const GOSSIP_GIRL_AVATARS: GossipGirlAvatar[] = [
  { id: "serena", name: "Serena van der Woodsen", url: WIKI("a/a7/SerenaInfobox.jpg"), group: "Upper East Side" },
  { id: "blair", name: "Blair Waldorf", url: WIKI("6/66/Blair-waldorf.jpg"), group: "Upper East Side" },
  { id: "chuck", name: "Chuck Bass", url: WIKI("3/33/Chuck-blair-and-chuck-7310047-1700-2560.jpg"), group: "Upper East Side" },
  { id: "nate", name: "Nate Archibald", url: WIKI("2/25/NateInfobox.jpg"), group: "Upper East Side" },
  { id: "eric", name: "Eric van der Woodsen", url: WIKI("7/7d/006083702f0.jpg"), group: "Upper East Side" },
  { id: "dan", name: "Dan Humphrey", url: WIKI("e/e7/DanInfobox.jpg"), group: "Brooklyn" },
  { id: "jenny", name: "Jenny Humphrey", url: WIKI("4/4d/Jenny_Humphrey_6.jpg"), group: "Brooklyn" },
  { id: "vanessa", name: "Vanessa Abrams", url: WIKI("b/b8/ImageJZ.jpg"), group: "Brooklyn" },
  { id: "rufus", name: "Rufus Humphrey", url: WIKI("4/42/Gossip_Girl_S1_105.jpg"), group: "Pais" },
  { id: "lily", name: "Lily van der Woodsen", url: WIKI("f/fd/Gossip_Girl_S1_104.jpg"), group: "Pais" },
  { id: "eleanor", name: "Eleanor Waldorf", url: WIKI("f/f3/Margaret_Colin_as_Eleanor_Waldorf_.jpg"), group: "Pais" },
  { id: "bart", name: "Bart Bass", url: WIKI("8/80/0107Bart01.jpg"), group: "Pais" },
  { id: "dorota", name: "Dorota Kishlovsky", url: WIKI("2/2e/Dorota.jpg"), group: "Aliados" },
  { id: "georgina", name: "Georgina Sparks", url: WIKI("c/cb/GG-S2-Georgina.jpg"), group: "Rivais" },
  { id: "ivy", name: "Ivy Dickens", url: WIKI("b/b9/E7c12ef8b96a061a6847c4ab004b7f35.jpg"), group: "Rivais" },
];

export function getGossipGirlAvatar(id: string): GossipGirlAvatar | undefined {
  return GOSSIP_GIRL_AVATARS.find((a) => a.id === id);
}

export function isGossipGirlAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/gossipgirl/");
}

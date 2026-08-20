export interface SpiderManAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/marvelcinematicuniverse/images/${path}/revision/latest/scale-to-width-down/300`;

/** Homem-Aranha (MCU) — URLs via Fandom CDN */
export const SPIDER_MAN_AVATARS: SpiderManAvatar[] = [
  { id: "spider-man", name: "Homem-Aranha", url: WIKI("4/41/Spider-Man_Infobox.jpg"), group: "Heróis" },
  { id: "mj", name: "MJ", url: WIKI("8/8b/Michelle_Jones_Infobox.jpg"), group: "Aliados" },
  { id: "ned", name: "Ned Leeds", url: WIKI("8/88/Ned_Leeds_Infobox.jpg"), group: "Aliados" },
  { id: "may", name: "Tia May", url: WIKI("b/bf/May_Parker.png"), group: "Aliados" },
  { id: "happy", name: "Happy Hogan", url: WIKI("5/5a/Happy_Hogan.png"), group: "Aliados" },
  { id: "flash", name: "Flash Thompson", url: WIKI("9/95/Flash_Thompson.png"), group: "Aliados" },
  { id: "betty", name: "Betty Brant", url: WIKI("b/b7/Betty_Brant_Infobox.png"), group: "Aliados" },
  { id: "vulture", name: "Abutre", url: WIKI("6/65/Vulture_-_Stark_Industries-Supported_Spider-Man_Infobox.png"), group: "Vilões" },
  { id: "mysterio", name: "Mysterio", url: WIKI("4/45/Mysterio.png"), group: "Vilões" },
  { id: "green-goblin", name: "Duende Verde", url: WIKI("f/f4/Green_Goblin_%28NWH%29.png"), group: "Vilões" },
  { id: "doc-ock", name: "Doutor Octopus", url: WIKI("f/fe/Doctor_Octopus_%28NWH%29.png"), group: "Vilões" },
  { id: "electro", name: "Electro", url: WIKI("9/94/Electro_Infobox.png"), group: "Vilões" },
  { id: "sandman", name: "Homem-Areia", url: WIKI("e/e1/Sandman_%28NWH%29.png"), group: "Vilões" },
  { id: "lizard", name: "Lagarto", url: WIKI("8/88/Lizard_%28NWH%29.png"), group: "Vilões" },
];

export function getSpiderManAvatar(id: string) {
  return SPIDER_MAN_AVATARS.find((a) => a.id === id);
}

export function isSpiderManAvatarUrl(url: string) {
  return SPIDER_MAN_AVATARS.some((a) => a.url === url);
}

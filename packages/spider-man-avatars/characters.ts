export interface SpiderManAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const MCU = (path: string) =>
  `https://static.wikia.nocookie.net/marvelcinematicuniverse/images/${path}/revision/latest/scale-to-width-down/300`;

const SM = (path: string) =>
  `https://static.wikia.nocookie.net/spiderman/images/${path}/revision/latest/scale-to-width-down/300`;

/** Homem-Aranha — MCU + Mary Jane (Raimi) */
export const SPIDER_MAN_AVATARS: SpiderManAvatar[] = [
  { id: "spider-man", name: "Homem-Aranha", url: MCU("4/41/Spider-Man_Infobox.jpg"), group: "Heróis" },
  { id: "mj", name: "MJ", url: MCU("8/8b/Michelle_Jones_Infobox.jpg"), group: "Aliados" },
  { id: "mj-nwh", name: "MJ (Sem Volta Pra Casa)", url: MCU("7/7e/MJ_%28No_Way_Home%29.png"), group: "Aliados" },
  { id: "mj-2024", name: "MJ (2024)", url: MCU("4/4a/MJ_Watson_%28December_2024%29.png"), group: "Aliados" },
  { id: "mj-donut", name: "MJ (Peter Pan)", url: MCU("8/86/Michelle_Jones-Watson_%28Peter_Pan_Donut_and_Pastry_Shop%29.png"), group: "Aliados" },
  { id: "mj-homecoming", name: "MJ (De Volta ao Lar)", url: MCU("c/cc/IndifferentMichelleJones-Finals.jpg"), group: "Aliados" },
  { id: "mj-raimi", name: "Mary Jane (Raimi)", url: SM("5/5b/MJ%28Earth-96283%29.jpg"), group: "Aliados" },
  { id: "ned", name: "Ned Leeds", url: MCU("8/88/Ned_Leeds_Infobox.jpg"), group: "Aliados" },
  { id: "may", name: "Tia May", url: MCU("b/bf/May_Parker.png"), group: "Aliados" },
  { id: "happy", name: "Happy Hogan", url: MCU("5/5a/Happy_Hogan.png"), group: "Aliados" },
  { id: "flash", name: "Flash Thompson", url: MCU("9/95/Flash_Thompson.png"), group: "Aliados" },
  { id: "betty", name: "Betty Brant", url: MCU("b/b7/Betty_Brant_Infobox.png"), group: "Aliados" },
  { id: "vulture", name: "Abutre", url: MCU("6/65/Vulture_-_Stark_Industries-Supported_Spider-Man_Infobox.png"), group: "Vilões" },
  { id: "mysterio", name: "Mysterio", url: MCU("4/45/Mysterio.png"), group: "Vilões" },
  { id: "green-goblin", name: "Duende Verde", url: MCU("f/f4/Green_Goblin_%28NWH%29.png"), group: "Vilões" },
  { id: "doc-ock", name: "Doutor Octopus", url: MCU("f/fe/Doctor_Octopus_%28NWH%29.png"), group: "Vilões" },
  { id: "electro", name: "Electro", url: MCU("9/94/Electro_Infobox.png"), group: "Vilões" },
  { id: "sandman", name: "Homem-Areia", url: MCU("e/e1/Sandman_%28NWH%29.png"), group: "Vilões" },
  { id: "lizard", name: "Lagarto", url: MCU("8/88/Lizard_%28NWH%29.png"), group: "Vilões" },
];

export function getSpiderManAvatar(id: string) {
  return SPIDER_MAN_AVATARS.find((a) => a.id === id);
}

export function isSpiderManAvatarUrl(url: string) {
  return SPIDER_MAN_AVATARS.some((a) => a.url === url);
}

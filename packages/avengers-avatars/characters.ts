export interface AvengersAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/marvelcinematicuniverse/images/${path}/revision/latest/scale-to-width-down/300`;

/** Heróis dos Vingadores (MCU) — URLs via Fandom CDN */
export const AVENGERS_AVATARS: AvengersAvatar[] = [
  {
    id: "iron-man",
    name: "Homem de Ferro",
    url: WIKI("9/9d/Iron_Man_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "captain-america",
    name: "Capitão América",
    url: WIKI("9/9d/Captain_America_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "thor",
    name: "Thor",
    url: WIKI("2/2b/Thor_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "hulk",
    name: "Hulk",
    url: WIKI("2/29/Hulk_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "black-widow",
    name: "Viúva Negra",
    url: WIKI("3/3f/Black_Widow_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "hawkeye",
    name: "Gavião Arqueiro",
    url: WIKI("5/5b/Hawkeye_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "spider-man",
    name: "Homem-Aranha",
    url: WIKI("4/41/Spider-Man_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "black-panther",
    name: "Pantera Negra",
    url: WIKI("9/93/Black_Panther_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "doctor-strange",
    name: "Doutor Estranho",
    url: WIKI("b/b2/Doctor_Strange_MoM_Profile.jpeg"),
    group: "Vingadores",
  },
  {
    id: "captain-marvel",
    name: "Capitã Marvel",
    url: WIKI("3/3d/Captain_Marvel_Profile.png"),
    group: "Vingadores",
  },
  {
    id: "scarlet-witch",
    name: "Feiticeira Escarlate",
    url: WIKI("6/60/Scarlet_Witch_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "vision",
    name: "Visão",
    url: WIKI("6/6e/Vision_Infobox.jpg"),
    group: "Vingadores",
  },
  {
    id: "ant-man",
    name: "Homem-Formiga",
    url: WIKI("4/46/Ant-Man_Infobox.png"),
    group: "Vingadores",
  },
  {
    id: "war-machine",
    name: "Máquina de Combate",
    url: WIKI("7/77/WarMachine-EndgameProfile.jpg"),
    group: "Vingadores",
  },
  {
    id: "falcon",
    name: "Falcão",
    url: WIKI("3/3d/Falcon_Infobox.png"),
    group: "Vingadores",
  },
  {
    id: "loki",
    name: "Loki",
    url: WIKI("b/b5/Loki_Infobox.png"),
    group: "Asgard",
  },
];

export function getAvengersAvatar(id: string): AvengersAvatar | undefined {
  return AVENGERS_AVATARS.find((a) => a.id === id);
}

export function isAvengersAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/marvelcinematicuniverse/");
}

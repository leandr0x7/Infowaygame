export interface AddamsFamilyAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/addamsfamily/images/${path}/revision/latest/scale-to-width-down/300`;

export const ADDAMS_FAMILY_AVATARS: AddamsFamilyAvatar[] = [
  { id: "wednesday", name: "Wandinha", url: WIKI("b/b4/Jenna_Ortega_012.jpg"), group: "Wandinha" },
  { id: "enid", name: "Enid Sinclair", url: WIKI("7/76/Emma_Myers_006.jpg"), group: "Wandinha" },
  { id: "morticia", name: "Mortícia", url: WIKI("8/83/Catherine_Zeta-Jones_001.jpg"), group: "Família" },
  { id: "gomez", name: "Gomez", url: WIKI("6/60/Gomez_Addams_%282022%29_001.jpg"), group: "Família" },
  { id: "uncle-fester", name: "Tio Chico", url: WIKI("9/95/Fred_Armisen_001.jpg"), group: "Família" },
  { id: "tyler", name: "Tyler Galpin", url: WIKI("0/05/Hunter_Doohan_001.jpg"), group: "Wandinha" },
  { id: "ajax", name: "Ajax Petropolus", url: WIKI("a/a3/Georgie_Farmer_001.jpg"), group: "Wandinha" },
  { id: "larissa", name: "Larissa Weems", url: WIKI("f/f4/Gwendoline_Christie_001.jpg"), group: "Nevermore" },
];

export function getAddamsFamilyAvatar(id: string) {
  return ADDAMS_FAMILY_AVATARS.find((a) => a.id === id);
}
export function isAddamsFamilyAvatarUrl(url: string) {
  return ADDAMS_FAMILY_AVATARS.some((a) => a.url === url);
}

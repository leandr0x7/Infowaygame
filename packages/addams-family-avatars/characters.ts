export interface AddamsFamilyAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const ADDAMS_FAMILY_AVATARS: AddamsFamilyAvatar[] = [
  { id: "wednesday", name: "Wandinha", url: "https://upload.wikimedia.org/wikipedia/commons/4/42/Jenna_Ortega-63799_%28cropped%29.jpg", group: "Wandinha" },
  { id: "enid", name: "Enid Sinclair", url: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Emma_Myers_2025_%282%29.png", group: "Wandinha" },
  { id: "morticia", name: "Mortícia", url: "https://upload.wikimedia.org/wikipedia/commons/0/08/Catherine_Zeta-Jones_2025.png", group: "Família" },
  { id: "gomez", name: "Gomez", url: "https://upload.wikimedia.org/wikipedia/commons/f/fc/Wednesday_NYCC_2022_1_%28Guzm%C3%A1n_cropped%29.jpg", group: "Família" },
  { id: "uncle-fester", name: "Tio Chico", url: "https://upload.wikimedia.org/wikipedia/commons/6/60/Fred_Armisen_at_Rock_Center.jpg", group: "Família" },
  { id: "tyler", name: "Tyler Galpin", url: "https://upload.wikimedia.org/wikipedia/commons/d/d2/Hunter_Doohan_in_2026-2.png", group: "Wandinha" },
  { id: "ajax", name: "Ajax Petropolus", url: "https://upload.wikimedia.org/wikipedia/commons/b/bf/Georgie_farmer_2023_%28cropped_3%29.jpg", group: "Wandinha" },
  { id: "larissa", name: "Larissa Weems", url: "https://upload.wikimedia.org/wikipedia/commons/1/18/Gwendoline_Christie_at_Berlinale_2025.jpg", group: "Nevermore" },
];

export function getAddamsFamilyAvatar(id: string) {
  return ADDAMS_FAMILY_AVATARS.find((a) => a.id === id);
}
export function isAddamsFamilyAvatarUrl(url: string) {
  return ADDAMS_FAMILY_AVATARS.some((a) => a.url === url);
}

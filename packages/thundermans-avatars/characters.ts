export interface ThundermansAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const THUNDERMANS_AVATARS: ThundermansAvatar[] = [
  { id: "phoebe", name: "Phoebe Thunderman", url: "https://static.wikia.nocookie.net/nickelodeon/images/c/ce/Phoebe_Thunderman.png/revision/latest/scale-to-width-down/300", group: "Família" },
  { id: "max", name: "Max Thunderman", url: "https://static.wikia.nocookie.net/nickelodeon/images/3/32/Max.png/revision/latest/scale-to-width-down/300", group: "Família" },
  { id: "nora", name: "Nora Thunderman", url: "https://static.wikia.nocookie.net/nickelodeon/images/c/c3/Thundermans-character_large_332x363_nora.jpg/revision/latest/scale-to-width-down/300", group: "Família" },
  { id: "billy", name: "Billy Thunderman", url: "https://static.wikia.nocookie.net/nickelodeon/images/d/d9/Billy-character-web-desktop.png/revision/latest/scale-to-width-down/300", group: "Família" },
  { id: "hank", name: "Hank Thunderman", url: "https://static.wikia.nocookie.net/nickelodeon/images/9/9f/Hank-about-web-desktop.jpg/revision/latest/scale-to-width-down/300", group: "Família" },
  { id: "barb", name: "Barb Thunderman", url: "https://static.wikia.nocookie.net/nickelodeon/images/4/47/Download-0.jpg/revision/latest/scale-to-width-down/300", group: "Família" },
  { id: "chloe", name: "Chloe Thunderman", url: "https://static.wikia.nocookie.net/nickelodeon/images/1/13/Chloe_Thunderman.jpg/revision/latest/scale-to-width-down/300", group: "Família" },
];

export function getThundermansAvatar(id: string) {
  return THUNDERMANS_AVATARS.find((a) => a.id === id);
}
export function isThundermansAvatarUrl(url: string) {
  return THUNDERMANS_AVATARS.some((a) => a.url === url);
}

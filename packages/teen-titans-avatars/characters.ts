export interface TeenTitansAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const TEEN_TITANS_AVATARS: TeenTitansAvatar[] = [
  { id: "robin", name: "Robin / Dick Grayson", url: "https://static.wikia.nocookie.net/titanstv/images/e/ec/DickGraysonT.png/revision/latest/scale-to-width-down/300", group: "Titans" },
  { id: "starfire", name: "Estelar", url: "https://static.wikia.nocookie.net/titanstv/images/6/6d/KoryS4.png/revision/latest/scale-to-width-down/300", group: "Titans" },
  { id: "raven", name: "Ravena", url: "https://static.wikia.nocookie.net/titanstv/images/5/5b/Rachel_civilian.png/revision/latest/scale-to-width-down/300", group: "Titans" },
  { id: "beast-boy", name: "Mutano", url: "https://static.wikia.nocookie.net/titanstv/images/c/cb/GarT.png/revision/latest/scale-to-width-down/300", group: "Titans" },
  { id: "cyborg", name: "Ciborgue", url: "https://static.wikia.nocookie.net/titanstv/images/f/fb/CyborgT.png/revision/latest/scale-to-width-down/300", group: "Titans" },
  { id: "slade", name: "Slade / Deathstroke", url: "https://static.wikia.nocookie.net/titanstv/images/5/5a/Deathstroke_pointing_his_sword_at_Jason.png/revision/latest/scale-to-width-down/300", group: "Vilões" },
  { id: "donna", name: "Donna Troy", url: "https://static.wikia.nocookie.net/titanstv/images/4/4a/Donna_Troy_NEW.png/revision/latest/scale-to-width-down/300", group: "Titans" },
];

export function getTeenTitansAvatar(id: string) {
  return TEEN_TITANS_AVATARS.find((a) => a.id === id);
}
export function isTeenTitansAvatarUrl(url: string) {
  return TEEN_TITANS_AVATARS.some((a) => a.url === url);
}

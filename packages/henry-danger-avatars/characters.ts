export interface HenryDangerAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const HENRY_DANGER_AVATARS: HenryDangerAvatar[] = [
  { id: "henry", name: "Henry Hart", url: "https://static.wikia.nocookie.net/nickelodeon/images/b/be/Henry%27s_profile_image.png/revision/latest/scale-to-width-down/300", group: "Kid Danger" },
  { id: "ray", name: "Captain Man", url: "https://static.wikia.nocookie.net/nickelodeon/images/5/5c/Captain_Man.png/revision/latest/scale-to-width-down/300", group: "Kid Danger" },
  { id: "jasper", name: "Jasper Dunlop", url: "https://static.wikia.nocookie.net/henrydanger/images/e/e4/Hero-jasper-s5.png/revision/latest/scale-to-width-down/300", group: "Kid Danger" },
  { id: "charlotte", name: "Charlotte Page", url: "https://static.wikia.nocookie.net/henrydanger/images/f/f3/Charlotte.png/revision/latest/scale-to-width-down/300", group: "Kid Danger" },
  { id: "schwoz", name: "Schwoz Schwartz", url: "https://static.wikia.nocookie.net/henrydanger/images/1/1e/SchwozPromo.png/revision/latest/scale-to-width-down/300", group: "Kid Danger" },
  { id: "piper", name: "Piper Hart", url: "https://static.wikia.nocookie.net/henrydanger/images/9/95/Piper_%2829%29.jpg/revision/latest/scale-to-width-down/300", group: "Família" },
];

export function getHenryDangerAvatar(id: string) {
  return HENRY_DANGER_AVATARS.find((a) => a.id === id);
}
export function isHenryDangerAvatarUrl(url: string) {
  return HENRY_DANGER_AVATARS.some((a) => a.url === url);
}

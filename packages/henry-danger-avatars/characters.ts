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
  { id: "schwoz", name: "Schwoz Schwartz", url: "https://static.wikia.nocookie.net/henrydanger/images/f/f5/The_Most_Ridiculous_Schwoz_Moments%21_%F0%9F%A4%A3_Henry_Danger/revision/latest/scale-to-width-down/300", group: "Kid Danger" },
  { id: "piper", name: "Piper Hart", url: "https://static.wikia.nocookie.net/henrydanger/images/6/6b/HD_%2ANEW%2A_%22Henry_Danger%22_-_Meet_Piper%2C_the_Sister/revision/latest/scale-to-width-down/300", group: "Família" },
];

export function getHenryDangerAvatar(id: string) {
  return HENRY_DANGER_AVATARS.find((a) => a.id === id);
}
export function isHenryDangerAvatarUrl(url: string) {
  return HENRY_DANGER_AVATARS.some((a) => a.url === url);
}

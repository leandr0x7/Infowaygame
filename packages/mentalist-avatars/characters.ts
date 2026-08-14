export interface MentalistAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const MENTALIST_AVATARS: MentalistAvatar[] = [
  { id: "patrick-jane", name: "Patrick Jane", url: "https://static.wikia.nocookie.net/thementalist/images/3/35/Patrick_Jane12.jpg/revision/latest/scale-to-width-down/300", group: "CBI" },
  { id: "teresa-lisbon", name: "Teresa Lisbon", url: "https://static.wikia.nocookie.net/thementalist/images/3/34/L.jpg/revision/latest/scale-to-width-down/300", group: "CBI" },
  { id: "kimball-cho", name: "Kimball Cho", url: "https://static.wikia.nocookie.net/thementalist/images/e/e1/4x02d.jpg/revision/latest/scale-to-width-down/300", group: "CBI" },
  { id: "wayne-rigsby", name: "Wayne Rigsby", url: "https://static.wikia.nocookie.net/thementalist/images/2/20/213504534_5x04BloodFeud7_122_253lo.jpg/revision/latest/scale-to-width-down/300", group: "CBI" },
  { id: "grace-van-pelt", name: "Grace Van Pelt", url: "https://static.wikia.nocookie.net/thementalist/images/f/fc/Van-pelt2.jpg/revision/latest/scale-to-width-down/300", group: "CBI" },
  { id: "dennis-abbott", name: "Dennis Abbott", url: "https://static.wikia.nocookie.net/thementalist/images/3/30/Abbott.jpg/revision/latest/scale-to-width-down/300", group: "FBI" },
  { id: "madeleine", name: "Madeleine Hightower", url: "https://static.wikia.nocookie.net/thementalist/images/2/2c/Madeleinehightower.jpg/revision/latest/scale-to-width-down/300", group: "CBI" },
];

export function getMentalistAvatar(id: string) {
  return MENTALIST_AVATARS.find((a) => a.id === id);
}
export function isMentalistAvatarUrl(url: string) {
  return MENTALIST_AVATARS.some((a) => a.url === url);
}

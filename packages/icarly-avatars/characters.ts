export interface ICarlyAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const ICARLY_AVATARS: ICarlyAvatar[] = [
  { id: "carly", name: "Carly Shay", url: "https://static.wikia.nocookie.net/icarly/images/4/41/Profile_-_Carly_Shay_Revival_S3.jpeg/revision/latest/scale-to-width-down/300", group: "iCarly" },
  { id: "sam", name: "Sam Puckett", url: "https://static.wikia.nocookie.net/icarly/images/2/28/Ibust_14HR.jpg/revision/latest/scale-to-width-down/300", group: "iCarly" },
  { id: "freddie", name: "Freddie Benson", url: "https://static.wikia.nocookie.net/icarly/images/d/dc/Profile_-_Freddie_Benson_Revival_S3.jpeg/revision/latest/scale-to-width-down/300", group: "iCarly" },
  { id: "spencer", name: "Spencer Shay", url: "https://static.wikia.nocookie.net/icarly/images/6/62/Profile_-_Spencer_Shay_Revival_S3.jpeg/revision/latest/scale-to-width-down/300", group: "iCarly" },
  { id: "gibby", name: "Gibby Gibson", url: "https://static.wikia.nocookie.net/icarly/images/4/46/ILMM11.jpg/revision/latest/scale-to-width-down/300", group: "iCarly" },
  { id: "t-bo", name: "T-Bo", url: "https://static.wikia.nocookie.net/icarly/images/9/99/T-bo1.png/revision/latest/scale-to-width-down/300", group: "iCarly" },
];

export function getICarlyAvatar(id: string) {
  return ICARLY_AVATARS.find((a) => a.id === id);
}
export function isICarlyAvatarUrl(url: string) {
  return ICARLY_AVATARS.some((a) => a.url === url);
}

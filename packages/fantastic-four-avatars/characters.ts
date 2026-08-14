export interface FantasticFourAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const FANTASTIC_FOUR_AVATARS: FantasticFourAvatar[] = [
  { id: "reed", name: "Mr. Fantastic", url: "https://static.wikia.nocookie.net/marvelcinematicuniverse/images/9/9f/Mister_Fantastic_Infobox.png/revision/latest/scale-to-width-down/300", group: "MCU" },
  { id: "sue", name: "Mulher Invisível", url: "https://static.wikia.nocookie.net/marvelcinematicuniverse/images/6/69/Invisible_Woman_Infobox.png/revision/latest/scale-to-width-down/300", group: "MCU" },
  { id: "johnny", name: "Tocha Humana", url: "https://static.wikia.nocookie.net/marvelcinematicuniverse/images/b/b8/Human_Torch_Infobox.png/revision/latest/scale-to-width-down/300", group: "MCU" },
  { id: "ben", name: "O Coisa", url: "https://static.wikia.nocookie.net/marvelcinematicuniverse/images/2/2a/Thing_Infobox.png/revision/latest/scale-to-width-down/300", group: "MCU" },
];

export function getFantasticFourAvatar(id: string) {
  return FANTASTIC_FOUR_AVATARS.find((a) => a.id === id);
}
export function isFantasticFourAvatarUrl(url: string) {
  return FANTASTIC_FOUR_AVATARS.some((a) => a.url === url);
}

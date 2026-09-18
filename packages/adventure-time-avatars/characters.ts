export interface AdventureTimeAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const ADVENTURE_TIME_AVATARS: AdventureTimeAvatar[] = [
  { id: "finn", name: "Finn", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/f/f3/Original_Finn.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
  { id: "jake", name: "Jake", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/3/3b/Jakesalad.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
  { id: "pb", name: "Princesa Jujuba", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/0/00/Princess_Bubblegum.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
  { id: "marceline", name: "Marceline", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/8/80/Marceline1.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
  { id: "bmo", name: "BMO", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/8/81/BMO.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
  { id: "lsp", name: "LSP", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/9/9f/Lumpy_Space.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
  { id: "ice-king", name: "Rei Gelado", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/8/83/1AT_ice_king_character.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
  { id: "flame-princess", name: "Princesa de Fogo", url: "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/3/3e/FlamePrincess.png/revision/latest/scale-to-width-down/300", group: "Hora da Aventura" },
];

export function getAdventureTimeAvatar(id: string) {
  return ADVENTURE_TIME_AVATARS.find((a) => a.id === id);
}
export function isAdventureTimeAvatarUrl(url: string) {
  return ADVENTURE_TIME_AVATARS.some((a) => a.url === url);
}

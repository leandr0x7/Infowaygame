export interface HarryPotterAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const HARRY_POTTER_AVATARS: HarryPotterAvatar[] = [
  { id: "harry", name: "Harry Potter", url: "https://static.wikia.nocookie.net/harrypotter/images/c/ce/Harry_Potter_DHF1.jpg/revision/latest/scale-to-width-down/300", group: "Grifinória" },
  { id: "hermione", name: "Hermione Granger", url: "https://static.wikia.nocookie.net/harrypotter/images/3/34/Hermione_Granger.jpg/revision/latest/scale-to-width-down/300", group: "Grifinória" },
  { id: "ron", name: "Rony Weasley", url: "https://static.wikia.nocookie.net/harrypotter/images/4/44/Ronald_Weasley_DHF1.jpg/revision/latest/scale-to-width-down/300", group: "Grifinória" },
  { id: "dumbledore", name: "Dumbledore", url: "https://static.wikia.nocookie.net/harrypotter/images/7/75/Albus_Dumbledore_%28HBPF_promo%29.jpg/revision/latest/scale-to-width-down/300", group: "Hogwarts" },
  { id: "snape", name: "Snape", url: "https://static.wikia.nocookie.net/harrypotter/images/a/a3/Severus_Snape.jpg/revision/latest/scale-to-width-down/300", group: "Hogwarts" },
  { id: "draco", name: "Draco Malfoy", url: "https://static.wikia.nocookie.net/harrypotter/images/7/7e/Draco_Malfoy_TDH.png/revision/latest/scale-to-width-down/300", group: "Sonserina" },
  { id: "luna", name: "Luna Lovegood", url: "https://static.wikia.nocookie.net/harrypotter/images/e/ed/Luna_Lovegood.jpg/revision/latest/scale-to-width-down/300", group: "Corvinal" },
  { id: "neville", name: "Neville Longbottom", url: "https://static.wikia.nocookie.net/harrypotter/images/b/ba/Neville_Longbottom_DHF2_promo_2.jpg/revision/latest/scale-to-width-down/300", group: "Grifinória" },
  { id: "mcgonagall", name: "McGonagall", url: "https://static.wikia.nocookie.net/harrypotter/images/6/65/ProfessorMcGonagall-HBP.jpg/revision/latest/scale-to-width-down/300", group: "Hogwarts" },
  { id: "hagrid", name: "Hagrid", url: "https://static.wikia.nocookie.net/harrypotter/images/f/fe/Rubeus_Hagrid.png/revision/latest/scale-to-width-down/300", group: "Hogwarts" },
];

export function getHarryPotterAvatar(id: string) {
  return HARRY_POTTER_AVATARS.find((a) => a.id === id);
}
export function isHarryPotterAvatarUrl(url: string) {
  return HARRY_POTTER_AVATARS.some((a) => a.url === url);
}

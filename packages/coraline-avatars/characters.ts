export interface CoralineAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/coraline/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const CORALINE_AVATARS: CoralineAvatar[] = [
  { id: "coraline", name: "Coraline Jones", url: WIKI("1/1f/Coraline_Jones.jpg"), group: "Mundo Real" },
  { id: "beldam", name: "Other Mother", url: WIKI("5/5e/Coralines-Other-Mother2.jpg"), group: "Outro Mundo" },
  { id: "wybie", name: "Wybie Lovat", url: WIKI("0/05/Wybie_Lovat.png"), group: "Mundo Real" },
  { id: "other-wybie", name: "Other Wybie", url: WIKI("0/0e/Other_Wybie.png"), group: "Outro Mundo" },
  { id: "cat", name: "The Cat", url: WIKI("d/d6/The_Cat.jpg"), group: "Aliados" },
  { id: "mel", name: "Mel Jones", url: WIKI("8/88/Mel_Jones-fullbody.jpg"), group: "Mundo Real" },
  { id: "charlie", name: "Charlie Jones", url: WIKI("1/16/Charlie_Jones.jpg"), group: "Mundo Real" },
  { id: "other-father", name: "Other Father", url: WIKI("4/49/Other_father.jpg"), group: "Outro Mundo" },
  { id: "spink", name: "April Spink", url: WIKI("d/d6/April_Spink.jpg"), group: "Vizinhos" },
  { id: "forcible", name: "Miriam Forcible", url: WIKI("1/12/Forcible.jpg"), group: "Vizinhos" },
  { id: "bobinsky", name: "Mr. Bobinsky", url: WIKI("1/11/Mr_Bobinsky.jpg"), group: "Vizinhos" },
  { id: "doll", name: "The Doll", url: WIKI("b/bf/Coraline_290.jpg"), group: "Outro Mundo" },
];

export function getCoralineAvatar(id: string): CoralineAvatar | undefined {
  return CORALINE_AVATARS.find((a) => a.id === id);
}

export function isCoralineAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/coraline/");
}
export interface PercyJacksonAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const PERCY_JACKSON_AVATARS: PercyJacksonAvatar[] = [
  { id: "percy", name: "Percy Jackson", url: "https://upload.wikimedia.org/wikipedia/commons/a/a7/Walker_Scobell_by_Gage_Skidmore_2.jpg", group: "Disney+" },
  { id: "annabeth", name: "Annabeth Chase", url: "https://upload.wikimedia.org/wikipedia/commons/1/1e/Leah_Sava_Jeffries_by_Gage_Skidmore_2.jpg", group: "Disney+" },
  { id: "grover", name: "Grover Underwood", url: "https://upload.wikimedia.org/wikipedia/commons/7/76/Aryan_Simhadri_by_Gage_Skidmore_2.jpg", group: "Disney+" },
  { id: "luke", name: "Luke Castellan", url: "https://upload.wikimedia.org/wikipedia/commons/f/fd/Charlie_Bushnell_by_Gage_Skidmore.jpg", group: "Disney+" },
  { id: "chiron", name: "Quíron", url: "https://upload.wikimedia.org/wikipedia/commons/6/66/Glynn_Turman_headshot.jpg", group: "Disney+" },
  { id: "poseidon", name: "Poseidon", url: "https://upload.wikimedia.org/wikipedia/commons/7/79/Toby_Stephens_by_Gage_Skidmore.jpg", group: "Deuses" },
  { id: "ares", name: "Ares", url: "https://upload.wikimedia.org/wikipedia/commons/d/d9/Adam_Copeland_by_Gage_Skidmore.jpg", group: "Deuses" },
];

export function getPercyJacksonAvatar(id: string) {
  return PERCY_JACKSON_AVATARS.find((a) => a.id === id);
}
export function isPercyJacksonAvatarUrl(url: string) {
  return PERCY_JACKSON_AVATARS.some((a) => a.url === url);
}

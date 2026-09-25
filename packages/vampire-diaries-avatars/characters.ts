export interface VampireDiariesAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/vampirediaries/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — 16 principais via Fandom CDN */
export const VAMPIRE_DIARIES_AVATARS: VampireDiariesAvatar[] = [
  { id: "elena", name: "Elena Gilbert", url: WIKI("c/c2/Elena-S8.jpg"), group: "Mystic Falls" },
  { id: "stefan", name: "Stefan Salvatore", url: WIKI("6/6f/Stefan-S8.jpg"), group: "Mystic Falls" },
  { id: "damon", name: "Damon Salvatore", url: WIKI("1/16/Damon-S8.jpg"), group: "Mystic Falls" },
  { id: "caroline", name: "Caroline Forbes", url: WIKI("9/98/Caroline-S8.jpg"), group: "Mystic Falls" },
  { id: "bonnie", name: "Bonnie Bennett", url: WIKI("8/8d/Bonnie-S8.jpg"), group: "Mystic Falls" },
  { id: "matt", name: "Matt Donovan", url: WIKI("d/d3/Legacies-S1-Matt.png"), group: "Mystic Falls" },
  { id: "tyler", name: "Tyler Lockwood", url: WIKI("2/22/Tyler-S8.jpg"), group: "Mystic Falls" },
  { id: "jeremy", name: "Jeremy Gilbert", url: WIKI("8/8e/Jeremy-S8.jpg"), group: "Mystic Falls" },
  { id: "katherine", name: "Katherine Pierce", url: WIKI("7/74/Katherine-S8.jpg"), group: "Vilões" },
  { id: "klaus", name: "Klaus Mikaelson", url: WIKI("a/a1/Legacies-S4-Klaus.png"), group: "Originais" },
  { id: "rebekah", name: "Rebekah Mikaelson", url: WIKI("b/b5/Legacies-S4-Rebekah.png"), group: "Originais" },
  { id: "elijah", name: "Elijah Mikaelson", url: WIKI("4/4d/TO-S5-Elijah.png"), group: "Originais" },
  { id: "alaric", name: "Alaric Saltzman", url: WIKI("7/75/Alaric-S8.jpg"), group: "Aliados" },
  { id: "enzo", name: "Enzo St. John", url: WIKI("4/4a/Enzo-S8.jpg"), group: "Aliados" },
  { id: "jenna", name: "Jenna Sommers", url: WIKI("a/a8/Jenna-S8.jpg"), group: "Aliados" },
  { id: "lexi", name: "Lexi Branson", url: WIKI("3/3e/Lexi-S8.jpg"), group: "Aliados" },
];

export function getVampireDiariesAvatar(id: string): VampireDiariesAvatar | undefined {
  return VAMPIRE_DIARIES_AVATARS.find((a) => a.id === id);
}

export function isVampireDiariesAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/vampirediaries/");
}

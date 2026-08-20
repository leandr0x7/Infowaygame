export interface SpiderVerseAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/marveldatabase/images/${path}/revision/latest/scale-to-width-down/300`;

/** Spider-Verse — URLs via Fandom CDN (Marvel Database) */
export const SPIDER_VERSE_AVATARS: SpiderVerseAvatar[] = [
  {
    id: "miles",
    name: "Miles Morales",
    url: WIKI("0/02/Miles_Morales_%28Earth-1610B%29_from_Spider-Man_Into_the_Spider-Verse_001.png"),
    group: "Aranhas",
  },
  {
    id: "gwen",
    name: "Spider-Gwen",
    url: WIKI("e/e6/Gwen_Stacy_%28Earth-65B%29_from_Spider-Man_Into_the_Spider-Verse_001.jpg"),
    group: "Aranhas",
  },
  {
    id: "peter-b",
    name: "Peter B. Parker",
    url: WIKI("b/be/Peter_Parker_%28Earth-616B%29_from_Spider-Man_Into_the_Spider-Verse_002.png"),
    group: "Aranhas",
  },
  {
    id: "peni",
    name: "Peni Parker",
    url: WIKI("c/c1/Peni_Parker_%28Earth-14512B%29_from_Spider-Man_Into_the_Spider-Verse_001.jpg"),
    group: "Aranhas",
  },
  {
    id: "spider-ham",
    name: "Spider-Ham",
    url: WIKI("b/be/Peter_Porker_%28Earth-8311B%29_from_Spider-Man_Into_the_Spider-Verse_001.png"),
    group: "Aranhas",
  },
  {
    id: "spider-punk",
    name: "Spider-Punk",
    url: WIKI("b/b4/Hobart_Brown_%28Earth-138B%29_from_Spider-Man_Across_the_Spider-Verse_001.jpg"),
    group: "Aranhas",
  },
  {
    id: "miguel",
    name: "Miguel O'Hara",
    url: WIKI("4/4f/Miguel_O%27Hara_%28Earth-928B%29_from_Spider-Man_Across_the_Spider-Verse_002.png"),
    group: "Aranhas",
  },
  {
    id: "jessica",
    name: "Jessica Drew",
    url: WIKI("6/6f/Jessica_Drew_%28Earth-332%29_from_Spider-Man_Across_the_Spider-Verse_001.jpeg"),
    group: "Aranhas",
  },
];

export function getSpiderVerseAvatar(id: string) {
  return SPIDER_VERSE_AVATARS.find((a) => a.id === id);
}

export function isSpiderVerseAvatarUrl(url: string) {
  return SPIDER_VERSE_AVATARS.some((a) => a.url === url);
}

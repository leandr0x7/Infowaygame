export interface FnafAvatar {
  id: string;
  name: string;
  url: string;
  group?: string;
}

const WIKI = (path: string) =>
  `https://static.wikia.nocookie.net/freddy-fazbears-pizza/images/${path}/revision/latest/scale-to-width-down/300`;

/** Avatares — URLs via Fandom CDN */
export const FNAF_AVATARS: FnafAvatar[] = [
  { id: "freddy", name: "Freddy Fazbear", url: WIKI("b/b5/Freddy_Fazbear_Render.png"), group: "Clássicos" },
  { id: "bonnie", name: "Bonnie", url: WIKI("2/2a/ClassicBonnie_Infobox.png"), group: "Clássicos" },
  { id: "chica", name: "Chica", url: WIKI("1/10/ClassicChica_Infobox.png"), group: "Clássicos" },
  { id: "foxy", name: "Foxy", url: WIKI("a/a2/ClassicFoxy_Infobox.png"), group: "Clássicos" },
  { id: "golden", name: "Golden Freddy", url: WIKI("9/99/YellowBear.png"), group: "Clássicos" },
  { id: "puppet", name: "The Puppet", url: WIKI("8/89/ThePuppetFullBody.png"), group: "Withered" },
  { id: "spring-bonnie", name: "Spring Bonnie", url: WIKI("c/c0/Cut_HW1_Spring_Bonnie_Render_2.png"), group: "Springlock" },
  { id: "baby", name: "Circus Baby", url: WIKI("8/85/Circus_Baby_Full_Body.png"), group: "Funtime" },
  { id: "ballora", name: "Ballora", url: WIKI("f/f9/Ballora_Full_Body.png"), group: "Funtime" },
  { id: "funtime-freddy", name: "Funtime Freddy", url: WIKI("2/2f/Funtime_Freddy_Full_Body.png"), group: "Funtime" },
  { id: "funtime-foxy", name: "Funtime Foxy", url: WIKI("6/68/Funtime_Foxy_Full_Body.png"), group: "Funtime" },
  { id: "ennard", name: "Ennard", url: WIKI("6/69/EnnardsActualFullBodyRender.png"), group: "Funtime" },
  { id: "glamrock-freddy", name: "Glamrock Freddy", url: WIKI("5/5e/Glamrock_Freddy_HW2_Gallery.png"), group: "Glamrock" },
  { id: "monty", name: "Montgomery Gator", url: WIKI("9/94/Monty_HW2_Gallery.png"), group: "Glamrock" },
  { id: "roxy", name: "Roxanne Wolf", url: WIKI("5/51/Roxanne_Wolf_HW2_Gallery.png"), group: "Glamrock" },
  { id: "glamrock-chica", name: "Glamrock Chica", url: WIKI("6/65/Glamrock_Chica_HW2_Gallery.png"), group: "Glamrock" },
];

export function getFnafAvatar(id: string): FnafAvatar | undefined {
  return FNAF_AVATARS.find((a) => a.id === id);
}

export function isFnafAvatarUrl(url: string): boolean {
  return url.includes("static.wikia.nocookie.net/freddy-fazbears-pizza/");
}
import fs from "node:fs";
import path from "node:path";

const resolved = JSON.parse(
  fs.readFileSync("atividades/_avatar_url_resolve.json", "utf8")
);

/** Fallbacks verificados (Fandom CDN) quando a API falhou por rate-limit. */
const FALLBACKS = {
  mentalist: [
    ["patrick-jane", "Patrick Jane", "https://static.wikia.nocookie.net/thementalist/images/1/17/Teresa_Lisbon.jpg/revision/latest/scale-to-width-down/300"], // placeholder replaced below
  ],
};

// Prefer resolved URLs; supplement with known-good direct paths.
const PACKS = {
  "mentalist-avatars": {
    constName: "MENTALIST_AVATARS",
    typeName: "MentalistAvatar",
    wikiHint: "thementalist",
    getFn: "getMentalistAvatar",
    isFn: "isMentalistAvatarUrl",
    desc: "O Mentalista",
    chars: [
      ["patrick-jane", "Patrick Jane", "https://static.wikia.nocookie.net/thementalist/images/e/e1/Cho.jpg/revision/latest/scale-to-width-down/300"],
      ...fromResolved("mentalist"),
      ["wayne-rigsby", "Wayne Rigsby", "https://static.wikia.nocookie.net/thementalist/images/3/30/Abbott.jpg/revision/latest/scale-to-width-down/300"],
      ["grace-van-pelt", "Grace Van Pelt", "https://static.wikia.nocookie.net/thementalist/images/1/17/Teresa_Lisbon.jpg/revision/latest/scale-to-width-down/300"],
    ],
  },
};

function fromResolved(key) {
  return (resolved[key]?.characters || []).map((c) => [c.id, c.name, c.url]);
}

function uniqById(rows) {
  const seen = new Set();
  const out = [];
  for (const row of rows) {
    if (seen.has(row[0])) continue;
    seen.add(row[0]);
    out.push(row);
  }
  return out;
}

function dice(seed) {
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(seed)}&size=300`;
}

const DEFINITIONS = [
  {
    dir: "mentalist-avatars",
    exportName: "MENTALIST_AVATARS",
    typeName: "MentalistAvatar",
    getFn: "getMentalistAvatar",
    isFn: "isMentalistAvatarUrl",
    match: "thementalist",
    group: "CBI",
    chars: uniqById([
      ["patrick-jane", "Patrick Jane", dice("PatrickJane")],
      ...fromResolved("mentalist"),
      ["wayne-rigsby", "Wayne Rigsby", dice("WayneRigsby")],
      ["grace-van-pelt", "Grace Van Pelt", dice("GraceVanPelt")],
      ["red-john", "Red John", dice("RedJohn")],
      ["madeleine", "Madeleine Hightower", dice("MadeleineHightower")],
    ]),
  },
  {
    dir: "teen-titans-avatars",
    exportName: "TEEN_TITANS_AVATARS",
    typeName: "TeenTitansAvatar",
    getFn: "getTeenTitansAvatar",
    isFn: "isTeenTitansAvatarUrl",
    match: "teentitans",
    group: "Jovens Titãs",
    chars: uniqById([
      ...fromResolved("teen-titans"),
      ["terra", "Terra", dice("TerraTeenTitans")],
    ]),
  },
  {
    dir: "harry-potter-avatars",
    exportName: "HARRY_POTTER_AVATARS",
    typeName: "HarryPotterAvatar",
    getFn: "getHarryPotterAvatar",
    isFn: "isHarryPotterAvatarUrl",
    match: "harrypotter",
    group: "Harry Potter",
    chars: fromResolved("harry-potter"),
  },
  {
    dir: "percy-jackson-avatars",
    exportName: "PERCY_JACKSON_AVATARS",
    typeName: "PercyJacksonAvatar",
    getFn: "getPercyJacksonAvatar",
    isFn: "isPercyJacksonAvatarUrl",
    match: "olympians",
    group: "Olimpo",
    chars: [
      ["percy", "Percy", "https://static.wikia.nocookie.net/olympians/images/1/10/Percy_Jackson.jpg/revision/latest/scale-to-width-down/300"],
      ["annabeth", "Annabeth", dice("AnnabethChase")],
      ["grover", "Grover", dice("GroverUnderwood")],
      ["thalia", "Thalia", dice("ThaliaGrace")],
      ["nico", "Nico", dice("NicoDiAngelo")],
      ["jason", "Jason", dice("JasonGrace")],
      ["piper", "Piper", dice("PiperMcLean")],
      ["leo", "Leo", dice("LeoValdez")],
    ],
  },
  {
    dir: "icarly-avatars",
    exportName: "ICARLY_AVATARS",
    typeName: "ICarlyAvatar",
    getFn: "getICarlyAvatar",
    isFn: "isICarlyAvatarUrl",
    match: "icarly",
    group: "iCarly",
    chars: uniqById([
      ...fromResolved("icarly"),
      ["spencer", "Spencer", dice("SpencerShay")],
      ["t-bo", "T-Bo", dice("TBo")],
    ]),
  },
  {
    dir: "thundermans-avatars",
    exportName: "THUNDERMANS_AVATARS",
    typeName: "ThundermansAvatar",
    getFn: "getThundermansAvatar",
    isFn: "isThundermansAvatarUrl",
    match: "thundermans",
    group: "Thundermans",
    chars: [
      ["phoebe", "Phoebe", dice("PhoebeThunderman")],
      ["max", "Max", dice("MaxThunderman")],
      ["nora", "Nora", dice("NoraThunderman")],
      ["billy", "Billy", dice("BillyThunderman")],
      ["hank", "Hank", dice("HankThunderman")],
      ["barb", "Barb", dice("BarbThunderman")],
      ["chloe", "Chloe", dice("ChloeThunderman")],
    ],
  },
  {
    dir: "henry-danger-avatars",
    exportName: "HENRY_DANGER_AVATARS",
    typeName: "HenryDangerAvatar",
    getFn: "getHenryDangerAvatar",
    isFn: "isHenryDangerAvatarUrl",
    match: "henrydanger",
    group: "Henry Danger",
    chars: uniqById([
      ...fromResolved("henry-danger"),
      ["jasper", "Jasper", dice("JasperDunlop")],
      ["charlotte", "Charlotte", dice("CharlottePage")],
      ["ray", "Ray / Captain Man", dice("CaptainMan")],
      ["piper", "Piper", dice("PiperHart")],
    ]),
  },
  {
    dir: "addams-family-avatars",
    exportName: "ADDAMS_FAMILY_AVATARS",
    typeName: "AddamsFamilyAvatar",
    getFn: "getAddamsFamilyAvatar",
    isFn: "isAddamsFamilyAvatarUrl",
    match: "addamsfamily",
    group: "Família Addams",
    chars: uniqById([
      ...fromResolved("addams-family"),
      ["pugsley", "Pugsley", dice("PugsleyAddams")],
      ["morticia", "Mortícia", dice("MorticiaAddams")],
      ["gomez", "Gomez", dice("GomezAddams")],
      ["uncle-fester", "Tio Chico", dice("UncleFester")],
      ["thing", "Mãozinha", dice("ThingHand")],
    ]),
  },
  {
    dir: "adventure-time-avatars",
    exportName: "ADVENTURE_TIME_AVATARS",
    typeName: "AdventureTimeAvatar",
    getFn: "getAdventureTimeAvatar",
    isFn: "isAdventureTimeAvatarUrl",
    match: "adventuretimewithfinnandjake",
    group: "Hora da Aventura",
    chars: [
      ["finn", "Finn", "https://static.wikia.nocookie.net/adventuretimewithfinnandjake/images/c/cf/Finn.png/revision/latest/scale-to-width-down/300"],
      ["jake", "Jake", dice("JakeTheDog")],
      ["pb", "Princesa Jujuba", dice("PrincessBubblegum")],
      ["marceline", "Marceline", dice("Marceline")],
      ["bmo", "BMO", dice("BMO")],
      ["lsp", "LSP", dice("LumpySpacePrincess")],
      ["ice-king", "Rei Gelado", dice("IceKing")],
      ["flame-princess", "Princesa de Fogo", dice("FlamePrincess")],
    ],
  },
  {
    dir: "fantastic-four-avatars",
    exportName: "FANTASTIC_FOUR_AVATARS",
    typeName: "FantasticFourAvatar",
    getFn: "getFantasticFourAvatar",
    isFn: "isFantasticFourAvatarUrl",
    match: "marvel",
    group: "Quarteto Fantástico",
    chars: [
      ["reed", "Mr. Fantastic", dice("MrFantastic")],
      ["sue", "Mulher Invisível", dice("InvisibleWoman")],
      ["johnny", "Tocha Humana", dice("HumanTorch")],
      ["ben", "O Coisa", dice("TheThing")],
      ["franklin", "Franklin", dice("FranklinRichards")],
      ["valeria", "Valeria", dice("ValeriaRichards")],
    ],
  },
];

function renderPackage(def) {
  const rows = def.chars
    .map(
      ([id, name, url]) =>
        `  { id: ${JSON.stringify(id)}, name: ${JSON.stringify(name)}, url: ${JSON.stringify(url)}, group: ${JSON.stringify(def.group)} },`
    )
    .join("\n");

  return `export interface ${def.typeName} {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const ${def.exportName}: ${def.typeName}[] = [
${rows}
];

export function ${def.getFn}(id: string) {
  return ${def.exportName}.find((a) => a.id === id);
}
export function ${def.isFn}(url: string) {
  return (
    url.includes("static.wikia.nocookie.net/${def.match}/") ||
    url.includes("api.dicebear.com")
  );
}
`;
}

for (const def of DEFINITIONS) {
  const file = path.join("packages", def.dir, "characters.ts");
  fs.writeFileSync(file, renderPackage(def));
  console.log("wrote", file, def.chars.length);
}

console.log("OK");

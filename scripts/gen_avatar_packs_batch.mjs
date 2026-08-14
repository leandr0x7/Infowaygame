import fs from "node:fs";
import path from "node:path";

const UA = { "User-Agent": "InfoPlayAvatars/1.0 (educational classroom app)" };

async function wikiPhoto(title) {
  const r = await fetch(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
    { headers: UA }
  );
  if (!r.ok) {
    console.log("HTTP", r.status, title);
    return null;
  }
  const j = await r.json();
  const url = (j.originalimage?.source || j.thumbnail?.source || "").split("?")[0];
  if (!url) {
    console.log("NOIMG", title);
    return null;
  }
  return url;
}

function render(iface, exportName, getFn, isFn, chars) {
  const rows = chars
    .map(
      (c) =>
        `  { id: ${JSON.stringify(c.id)}, name: ${JSON.stringify(c.name)}, url: ${JSON.stringify(c.url)}, group: ${JSON.stringify(c.group)} },`
    )
    .join("\n");
  return `export interface ${iface} {
  id: string;
  name: string;
  url: string;
  group?: string;
}

export const ${exportName}: ${iface}[] = [
${rows}
];

export function ${getFn}(id: string) {
  return ${exportName}.find((a) => a.id === id);
}
export function ${isFn}(url: string) {
  return ${exportName}.some((a) => a.url === url);
}
`;
}

const PACKS = [
  {
    file: "packages/percy-jackson-avatars/characters.ts",
    iface: "PercyJacksonAvatar",
    exportName: "PERCY_JACKSON_AVATARS",
    getFn: "getPercyJacksonAvatar",
    isFn: "isPercyJacksonAvatarUrl",
    chars: [
      { id: "percy", name: "Percy Jackson", group: "Disney+", wiki: "Walker_Scobell" },
      { id: "annabeth", name: "Annabeth Chase", group: "Disney+", wiki: "Leah_Jeffries" },
      { id: "grover", name: "Grover Underwood", group: "Disney+", wiki: "Aryan_Simhadri" },
      { id: "luke", name: "Luke Castellan", group: "Disney+", wiki: "Charlie_Bushnell" },
      { id: "chiron", name: "Quíron", group: "Disney+", wiki: "Glynn_Turman" },
      { id: "poseidon", name: "Poseidon", group: "Deuses", wiki: "Toby_Stephens" },
      { id: "clarisse", name: "Clarisse La Rue", group: "Disney+", wiki: "Dior_Goodjohn" },
      { id: "ares", name: "Ares", group: "Deuses", wiki: "Adam_Copeland" },
    ],
  },
  {
    file: "packages/addams-family-avatars/characters.ts",
    iface: "AddamsFamilyAvatar",
    exportName: "ADDAMS_FAMILY_AVATARS",
    getFn: "getAddamsFamilyAvatar",
    isFn: "isAddamsFamilyAvatarUrl",
    chars: [
      { id: "wednesday", name: "Wandinha", group: "Wandinha", wiki: "Jenna_Ortega" },
      { id: "enid", name: "Enid Sinclair", group: "Wandinha", wiki: "Emma_Myers" },
      { id: "pugsley", name: "Pugsley", group: "Família", wiki: "Isaac_Ordonez" },
      { id: "morticia", name: "Mortícia", group: "Família", wiki: "Catherine_Zeta-Jones" },
      { id: "gomez", name: "Gomez", group: "Família", wiki: "Luis_Guzmán" },
      { id: "uncle-fester", name: "Tio Chico", group: "Família", wiki: "Fred_Armisen" },
      { id: "tyler", name: "Tyler Galpin", group: "Wandinha", wiki: "Hunter_Doohan" },
      { id: "ajax", name: "Ajax Petropolus", group: "Wandinha", wiki: "Georgie_Farmer" },
    ],
  },
  {
    file: "packages/teen-titans-avatars/characters.ts",
    iface: "TeenTitansAvatar",
    exportName: "TEEN_TITANS_AVATARS",
    getFn: "getTeenTitansAvatar",
    isFn: "isTeenTitansAvatarUrl",
    chars: [
      { id: "robin", name: "Robin / Dick Grayson", group: "Titans", keep: "https://static.wikia.nocookie.net/titanstv/images/e/ec/DickGraysonT.png/revision/latest/scale-to-width-down/300" },
      { id: "starfire", name: "Estelar", group: "Titans", keep: "https://static.wikia.nocookie.net/titanstv/images/6/6d/KoryS4.png/revision/latest/scale-to-width-down/300" },
      { id: "raven", name: "Ravena", group: "Titans", keep: "https://static.wikia.nocookie.net/titanstv/images/5/5b/Rachel_civilian.png/revision/latest/scale-to-width-down/300" },
      { id: "beast-boy", name: "Mutano", group: "Titans", keep: "https://static.wikia.nocookie.net/titanstv/images/c/cb/GarT.png/revision/latest/scale-to-width-down/300" },
      { id: "cyborg", name: "Ciborgue", group: "Titans", keep: "https://static.wikia.nocookie.net/titanstv/images/f/fb/CyborgT.png/revision/latest/scale-to-width-down/300" },
      { id: "slade", name: "Slade / Deathstroke", group: "Vilões", keep: "https://static.wikia.nocookie.net/titanstv/images/5/5a/Deathstroke_pointing_his_sword_at_Jason.png/revision/latest/scale-to-width-down/300" },
      { id: "donna", name: "Donna Troy", group: "Titans", keep: "https://static.wikia.nocookie.net/titanstv/images/4/4a/Donna_Troy_NEW.png/revision/latest/scale-to-width-down/300" },
      { id: "terra", name: "Terra", group: "Titans", wiki: "Chelsea_Zhang" },
    ],
  },
];

for (const pack of PACKS) {
  const out = [];
  for (const ch of pack.chars) {
    if (ch.keep) {
      out.push({ id: ch.id, name: ch.name, group: ch.group, url: ch.keep });
      console.log("KEEP", ch.id);
      continue;
    }
    const url = await wikiPhoto(ch.wiki);
    if (url) {
      out.push({ id: ch.id, name: ch.name, group: ch.group, url });
      console.log("OK", ch.id, url.slice(0, 90));
    } else {
      console.log("MISS", ch.id, ch.wiki);
    }
  }
  fs.writeFileSync(pack.file, render(pack.iface, pack.exportName, pack.getFn, pack.isFn, out));
  console.log("wrote", pack.file, out.length);
}

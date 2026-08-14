import fs from "node:fs";

async function fandomUrl(wiki, file) {
  const api =
    `https://${wiki}.fandom.com/api.php?action=query&titles=File:${encodeURIComponent(file)}` +
    `&prop=imageinfo&iiprop=url&format=json`;
  const r = await fetch(api, {
    headers: { "User-Agent": "InfoPlayAvatarFix/1.0" },
  });
  if (!r.ok) return null;
  const j = await r.json();
  const pages = Object.values(j.query?.pages || {});
  for (const p of pages) {
    if (p.imageinfo?.[0]?.url) return p.imageinfo[0].url;
  }
  return null;
}

function scale(url) {
  if (!url) return null;
  return url.replace(
    /\/revision\/latest.*/,
    "/revision/latest/scale-to-width-down/300"
  );
}

const packs = {
  mentalist: {
    wiki: "mentalist",
    alts: ["thementalist"],
    chars: [
      ["patrick-jane", "Patrick Jane", ["Patrick Jane.jpg", "Jane.jpg", "Patrick_Jane.jpg"]],
      ["teresa-lisbon", "Teresa Lisbon", ["Teresa Lisbon.jpg", "Lisbon.jpg"]],
      ["kimball-cho", "Kimball Cho", ["Kimball Cho.jpg", "Cho.jpg"]],
      ["wayne-rigsby", "Wayne Rigsby", ["Wayne Rigsby.jpg", "Rigsby.jpg"]],
      ["grace-van-pelt", "Grace Van Pelt", ["Grace Van Pelt.jpg", "Van Pelt.jpg"]],
      ["red-john", "Red John", ["Red John.jpg", "Red_John.jpg"]],
      ["dennis-abbott", "Dennis Abbott", ["Dennis Abbott.jpg", "Abbott.jpg"]],
      ["madeleine", "Madeleine Hightower", ["Madeleine Hightower.jpg", "Hightower.jpg"]],
    ],
  },
  "teen-titans": {
    wiki: "teentitans",
    chars: [
      ["robin", "Robin", ["Robin.png", "Robin.jpg"]],
      ["starfire", "Estelar", ["Starfire.png", "Starfire.jpg"]],
      ["raven", "Ravena", ["Raven.png", "Raven.jpg"]],
      ["beast-boy", "Mutano", ["Beast Boy.png", "Beast_Boy.png"]],
      ["cyborg", "Ciborgue", ["Cyborg.png", "Cyborg.jpg"]],
      ["terra", "Terra", ["Terra.png", "Terra.jpg"]],
      ["slade", "Slade", ["Slade.png", "Slade.jpg"]],
      ["jinx", "Jinx", ["Jinx.png", "Jinx.jpg"]],
    ],
  },
  "harry-potter": {
    wiki: "harrypotter",
    chars: [
      ["harry", "Harry", ["Harry Potter.jpg", "Harry_Potter.jpg"]],
      ["hermione", "Hermione", ["Hermione Granger.jpg"]],
      ["ron", "Rony Weasley", ["Ron Weasley.jpg"]],
      ["dumbledore", "Dumbledore", ["Albus Dumbledore.jpg"]],
      ["snape", "Snape", ["Severus Snape.jpg"]],
      ["draco", "Draco", ["Draco Malfoy.jpg"]],
      ["luna", "Luna", ["Luna Lovegood.jpg"]],
      ["neville", "Neville", ["Neville Longbottom.jpg"]],
      ["mcgonagall", "McGonagall", ["Minerva McGonagall.jpg"]],
      ["hagrid", "Hagrid", ["Rubeus Hagrid.jpg"]],
    ],
  },
  "percy-jackson": {
    wiki: "olympians",
    chars: [
      ["percy", "Percy", ["Percy Jackson.jpg"]],
      ["annabeth", "Annabeth", ["Annabeth Chase.jpg"]],
      ["grover", "Grover", ["Grover Underwood.jpg"]],
      ["thalia", "Thalia", ["Thalia Grace.jpg"]],
      ["nico", "Nico", ["Nico di Angelo.jpg"]],
      ["jason", "Jason", ["Jason Grace.jpg"]],
      ["piper", "Piper", ["Piper McLean.jpg"]],
      ["leo", "Leo", ["Leo Valdez.jpg"]],
    ],
  },
  icarly: {
    wiki: "icarly",
    chars: [
      ["carly", "Carly", ["Carly Shay.jpg"]],
      ["sam", "Sam", ["Sam Puckett.jpg"]],
      ["freddie", "Freddie", ["Freddie Benson.jpg"]],
      ["spencer", "Spencer", ["Spencer Shay.jpg"]],
      ["gibby", "Gibby", ["Gibby.jpg", "Gibby Gibson.jpg"]],
      ["t-bo", "T-Bo", ["T-Bo.jpg", "T Bo.jpg"]],
    ],
  },
  thundermans: {
    wiki: "thundermans",
    chars: [
      ["phoebe", "Phoebe", ["Phoebe Thunderman.jpg", "Phoebe.jpg"]],
      ["max", "Max", ["Max Thunderman.jpg", "Max.jpg"]],
      ["nora", "Nora", ["Nora Thunderman.jpg"]],
      ["billy", "Billy", ["Billy Thunderman.jpg"]],
      ["hank", "Hank", ["Hank Thunderman.jpg"]],
      ["barb", "Barb", ["Barb Thunderman.jpg"]],
      ["chloe", "Chloe", ["Chloe Thunderman.jpg"]],
    ],
  },
  "henry-danger": {
    wiki: "henrydanger",
    chars: [
      ["henry", "Henry", ["Henry Hart.jpg", "Henry Danger.jpg"]],
      ["jasper", "Jasper", ["Jasper Dunlop.jpg"]],
      ["charlotte", "Charlotte", ["Charlotte Page.jpg"]],
      ["ray", "Ray", ["Ray Manchester.jpg", "Captain Man.jpg"]],
      ["schwoz", "Schwoz", ["Schwoz Schwartz.jpg", "Schwoz.jpg"]],
      ["piper", "Piper", ["Piper Hart.jpg"]],
    ],
  },
  "addams-family": {
    wiki: "addamsfamily",
    chars: [
      ["wednesday", "Wandinha", ["Wednesday Addams.jpg", "Wednesday.jpg"]],
      ["pugsley", "Pubert / Pugsley", ["Pugsley Addams.jpg", "Pugsley.jpg"]],
      ["morticia", "Mortícia", ["Morticia Addams.jpg"]],
      ["gomez", "Gomez", ["Gomez Addams.jpg"]],
      ["uncle-fester", "Tio Chico", ["Uncle Fester.jpg", "Fester.jpg"]],
      ["grandmother", "Vó", ["Grandmama.jpg", "Grandmama Addams.jpg"]],
      ["thing", "Mãozinha", ["Thing.jpg", "Thing Hand.jpg"]],
    ],
  },
  "adventure-time": {
    wiki: "adventuretimewithfinnandjake",
    chars: [
      ["finn", "Finn", ["Finn.png"]],
      ["jake", "Jake", ["Jake.png"]],
      ["pb", "Princesa Jujuba", ["Princess Bubblegum.png"]],
      ["marceline", "Marceline", ["Marceline.png"]],
      ["bmo", "BMO", ["BMO.png"]],
      ["lsp", "Doce Princesa LSP", ["Lumpy Space Princess.png"]],
      ["ice-king", "Rei Gelado", ["Ice King.png"]],
      ["flame-princess", "Princesa de Fogo", ["Flame Princess.png"]],
    ],
  },
  "fantastic-four": {
    wiki: "marvel",
    chars: [
      ["reed", "Mr. Fantastic", ["Reed Richards (Earth-616).jpg", "Mr Fantastic.jpg"]],
      ["sue", "Mulher Invisível", ["Susan Storm (Earth-616).jpg", "Invisible Woman.jpg"]],
      ["johnny", "Tocha Humana", ["Jonathan Storm (Earth-616).jpg", "Human Torch.jpg"]],
      ["ben", "O Coisa", ["Benjamin Grimm (Earth-616).jpg", "The Thing.jpg"]],
      ["franklin", "Franklin", ["Franklin Richards (Earth-616).jpg"]],
      ["valeria", "Valeria", ["Valeria Richards (Earth-616).jpg"]],
    ],
  },
};

async function resolveChar(wiki, alts, files) {
  for (const w of [wiki, ...(alts || [])]) {
    for (const file of files) {
      const u = scale(await fandomUrl(w, file));
      if (u) return { wiki: w, file, url: u };
    }
  }
  return null;
}

const out = {};
for (const [pack, cfg] of Object.entries(packs)) {
  out[pack] = { wiki: cfg.wiki, characters: [] };
  for (const [id, name, files] of cfg.chars) {
    const hit = await resolveChar(cfg.wiki, cfg.alts, files);
    if (hit) {
      out[pack].characters.push({ id, name, ...hit });
      console.log("OK", pack, id);
    } else {
      console.log("MISS", pack, id);
    }
  }
}

fs.mkdirSync("atividades", { recursive: true });
fs.writeFileSync(
  "atividades/_avatar_url_resolve.json",
  JSON.stringify(out, null, 2)
);
console.log("DONE");

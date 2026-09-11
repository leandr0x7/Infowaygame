const games = [
  { id: "drive-mad", slugs: ["drive-mad"] },
  { id: "venge-io", slugs: ["venge-io", "vengeio"] },
  { id: "rodeo-stampede", slugs: ["rodeo-stampede"] },
  { id: "vectaria-io", slugs: ["vectaria", "vectaria-io"] },
  { id: "monkey-mart", slugs: ["monkey-mart"] },
  { id: "gold-digger-frvr", slugs: ["gold-digger-frvr", "gold-digger"] },
  { id: "soccer-skills-world-cup", slugs: ["soccer-skills-world-cup"] },
  { id: "master-chess", slugs: ["master-chess"] },
  { id: "brain-test", slugs: ["brain-test-tricky-puzzles", "brain-test"] },
  { id: "crossy-road", slugs: ["crossy-road"] },
  { id: "narrow-one", slugs: ["narrow-one"] },
  { id: "tetris", slugs: ["tetris"] },
  { id: "level-devil", slugs: ["level-devil"] },
  { id: "wbwwb", slugs: ["we-become-what-we-behold"] },
  { id: "who-is", slugs: ["who-is", "who-is-brain-teaser-and-riddles"] },
];

async function ogFromPoki(slug) {
  const url = `https://poki.com/br/g/${slug}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    redirect: "follow",
  });
  if (!res.ok) return null;
  const html = await res.text();
  const m =
    html.match(/property="og:image"\s+content="([^"]+)"/i) ||
    html.match(/content="([^"]+)"\s+property="og:image"/i);
  return m?.[1] ?? null;
}

for (const g of games) {
  let found = null;
  for (const slug of g.slugs) {
    try {
      found = await ogFromPoki(slug);
      if (found) {
        console.log(`${g.id}\t${slug}\t${found}`);
        break;
      }
    } catch (e) {
      // continue
    }
  }
  if (!found) console.log(`${g.id}\tMISSING`);
}

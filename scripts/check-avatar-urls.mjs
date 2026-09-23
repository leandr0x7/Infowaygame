import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("packages");
const dirs = (await readdir(root, { withFileTypes: true }))
  .filter((d) => d.isDirectory() && d.name.endsWith("-avatars"))
  .map((d) => d.name);

const urls = [];

for (const dir of dirs) {
  const file = path.join(root, dir, "characters.ts");
  const text = await readFile(file, "utf8");
  const wikiFns = [
    ...text.matchAll(/const (\w+) = \(\w+: string\) =>\s*`([^`]+)`/g),
  ];
  const expanded = new Set();

  for (const match of text.matchAll(/url:\s*([A-Z][A-Z0-9_]*)\("([^"]+)"\)/g)) {
    const fnName = match[1];
    const inner = match[2];
    if (inner.startsWith("http")) {
      expanded.add(inner);
      continue;
    }
    const tpl = wikiFns.find((entry) => entry[1] === fnName)?.[2];
    if (tpl) expanded.add(tpl.replace("${path}", inner).replace("${imgPath}", inner));
  }
  for (const match of text.matchAll(/url:\s*"(https:[^"]+)"/g)) {
    expanded.add(match[1]);
  }

  for (const u of expanded) urls.push({ pack: dir, url: u });
}

const ua =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

const wikiHost = {
  olympians: "riordan.fandom.com",
  marveldatabase: "marvel.fandom.com",
  jjba: "jojo.fandom.com",
};

function refererFor(url) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.endsWith("wikia.nocookie.net")) {
      const wiki = parsed.pathname.split("/").filter(Boolean)[0];
      const host = (wiki && wikiHost[wiki]) || (wiki ? `${wiki}.fandom.com` : "www.fandom.com");
      return `https://${host}/`;
    }
    if (parsed.hostname.includes("wikimedia") || parsed.hostname.includes("wikipedia")) {
      return "https://commons.wikimedia.org/";
    }
    return `${parsed.protocol}//${parsed.host}/`;
  } catch {
    return "https://www.fandom.com/";
  }
}

async function inspect(url) {
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": ua,
        Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        Referer: refererFor(url),
      },
      redirect: "follow",
    });
    const type = res.headers.get("content-type") ?? "";
    const ok = res.ok && type.startsWith("image/");
    return { status: res.status, type, ok };
  } catch (e) {
    return { status: String(e?.cause?.code || e?.message || "ERR"), type: "", ok: false };
  }
}

const broken = [];
const CONCURRENCY = 4;
let i = 0;
async function worker() {
  while (i < urls.length) {
    const item = urls[i++];
    const result = await inspect(item.url);
    if (!result.ok) {
      broken.push({ ...item, ...result });
      console.log("FAIL", result.status, result.type, item.pack, item.url.slice(0, 120));
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
console.log(`\nchecked ${urls.length} urls, broken ${broken.length}`);
if (broken.length) {
  for (const b of broken) {
    console.log(JSON.stringify(b));
  }
  process.exitCode = 1;
}

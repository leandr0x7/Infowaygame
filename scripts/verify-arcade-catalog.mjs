import { readFileSync } from "fs";

const src = readFileSync("src/lib/games/arcade-catalog.ts", "utf8");
const urls = [...src.matchAll(/url: "([^"]+)"/g)].map((m) => m[1]);

for (const url of urls) {
  const res = await fetch(url, {
    redirect: "follow",
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  const text = await res.text().catch(() => "");
  const bad =
    res.status >= 400 ||
    /404|not found|page not found/i.test(text.slice(0, 8000));
  console.log(`${bad ? "BAD" : "OK"}\t${res.status}\t${url}`);
}

import { readFileSync } from "fs";

const src = readFileSync("src/lib/games/arcade-catalog.ts", "utf8");
const urls = [...src.matchAll(/url: (?:POKI\("([^"]+)"\)|"([^"]+)")/g)].map((m) =>
  m[1] ? `https://poki.com/br/g/${m[1]}` : m[2],
);

function hostOf(u) {
  try {
    return new URL(u).host.replace(/^www\./, "");
  } catch {
    return "";
  }
}

for (const url of urls) {
  const res = await fetch(url, {
    redirect: "follow",
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  const finalUrl = res.url || url;
  const hijack = hostOf(finalUrl) !== hostOf(url);
  const text = await res.text().catch(() => "");
  const bad =
    res.status >= 400 ||
    hijack ||
    /404|not found|page not found/i.test(text.slice(0, 8000));
  console.log(
    `${bad ? "BAD" : "OK"}\t${res.status}\t${url}${hijack ? ` -> ${finalUrl}` : ""}`,
  );
}

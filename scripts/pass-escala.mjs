/**
 * Pass de escala (Etapa 8) — 4 prints: cume, mid, íngreme, vila.
 *
 *   npm run dev
 *   node scripts/pass-escala.mjs
 *
 * Saída: docs/refs/snowboard/escala-pass/
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const URL = process.env.DBG_URL || "http://localhost:3000/dev-ice";
const OUT = path.resolve("docs/refs/snowboard/escala-pass");
fs.mkdirSync(OUT, { recursive: true });

const START = 82;
const RUN = 874;
const scrollAt = (t) => START + t * RUN;

/** Quatro ângulos do pass de escala. */
const SHOTS = [
  { file: "01-cume.png", label: "cume", t: 0.05, x: 0 },
  { file: "02-mid.png", label: "mid / park", t: 0.38, x: 4 },
  { file: "03-steep.png", label: "íngreme", t: 0.58, x: 0 },
  { file: "04-vila.png", label: "vila", t: 0.93, x: -4 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    "--window-size=1280,720",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--no-sandbox",
  ],
  defaultViewport: { width: 1280, height: 720 },
});

const page = await browser.newPage();
const log = [];
page.on("console", (m) => {
  if (m.type() === "error") log.push(`[err] ${m.text()}`);
});

await browser.setCookie({
  name: "sb-dbg-auth-token",
  value: "dbg",
  domain: "localhost",
  path: "/",
});

await page.goto(URL, { waitUntil: "networkidle2", timeout: 120000 });
await sleep(4000);

const started = await page.evaluate(() => {
  const b = Array.from(document.querySelectorAll("button")).find((x) =>
    /TOQUE PARA/i.test(x.textContent || "")
  );
  if (!b) return false;
  b.click();
  return true;
});
log.push(`start: ${started}`);
await sleep(6000); // load GLB + terrain

for (const shot of SHOTS) {
  const scroll = scrollAt(shot.t);
  const warped = await page.evaluate(
    (s, x) => window.__INFO_ICE_WARP?.(s, x) ?? null,
    scroll,
    shot.x
  );
  log.push(`warp ${shot.label}: ${JSON.stringify(warped)}`);
  await sleep(2500);
  const dbg = await page.evaluate(() => window.__INFO_ICE_DBG?.() ?? null);
  log.push(
    `dbg ${shot.label}: scroll=${dbg?.player?.scroll} calls=${dbg?.render?.calls} terrain=${dbg?.terrainMeshes}`
  );
  const dest = path.join(OUT, shot.file);
  await page.screenshot({ path: dest });
  log.push(`shot ${dest}`);
}

fs.writeFileSync(path.join(OUT, "pass-log.txt"), log.join("\n"), "utf8");
console.log(log.join("\n"));
await browser.close();

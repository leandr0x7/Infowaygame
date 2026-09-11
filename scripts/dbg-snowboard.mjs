/**
 * Teste automatizado do INFO ICE (render + descida + remount).
 *
 *   npm run dev                       # servidor em localhost:3000
 *   npm i --no-save puppeteer-core    # dirige o Chrome local
 *   node scripts/dbg-snowboard.mjs    # screenshots em .debug/
 *
 * Usa a rota dev `/dev-ice` (sem guard de sessão) e a sonda
 * `window.__INFO_ICE_DBG()` exposta pelo GameCanvas fora de produção.
 */
import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const URL = process.env.DBG_URL || "http://localhost:3000/dev-ice";
const OUT = path.resolve(".debug");
fs.mkdirSync(OUT, { recursive: true });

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
const logs = [];
const fails = [];
page.on("console", (m) => {
  const t = m.text();
  if (m.type() === "error" || /scene branch/.test(t)) fails.push(t);
  if (!/ICE-DBG/.test(t)) logs.push(`[${m.type()}] ${t}`);
});
page.on("pageerror", (e) => fails.push(`pageerror: ${e.message}`));
page.on("requestfailed", (r) =>
  fails.push(`reqfail ${r.url()} :: ${r.failure()?.errorText}`)
);
page.on("response", (r) => {
  if (r.status() >= 400) fails.push(`http ${r.status()} ${r.url()}`);
});

// Middleware só checa presença de cookie sb-*auth-token (sem validar)
await browser.setCookie({
  name: "sb-dbg-auth-token",
  value: "dbg",
  domain: "localhost",
  path: "/",
});

const probe = () =>
  page.evaluate(() => window.__INFO_ICE_DBG?.() ?? null).catch(() => null);

const clickText = (re) =>
  page.evaluate((src) => {
    const rx = new RegExp(src, "i");
    const b = Array.from(document.querySelectorAll("button")).find((x) =>
      rx.test(x.textContent || "")
    );
    if (!b) return false;
    b.click();
    return true;
  }, re.source);

async function ride(tag, seconds) {
  const samples = [];
  for (let i = 0; i < seconds; i += 3) {
    await sleep(3000);
    const d = await probe();
    if (d)
      samples.push({
        t: i + 3,
        scroll: d.player.scroll,
        speed: d.player.speed,
        y: d.player.y,
        calls: d.render.calls,
        tris: d.render.tris,
      });
  }
  await page.screenshot({ path: path.join(OUT, `${tag}.png`) });
  return samples;
}

await page.goto(URL, { waitUntil: "networkidle2", timeout: 90000 });
await sleep(3000);
await page.screenshot({ path: path.join(OUT, "1-lobby.png") });

const ok1 = await clickText(/TOQUE PARA/);
logs.push(`[test] run 1 start: ${ok1}`);
const run1 = await ride("2-ride", 54);
logs.push(`[test] run1 ${JSON.stringify(run1)}`);

// Sair para o lobby e voltar — remonta o canvas (causa original da tela branca)
const okExit = await clickText(/^SAIR$/);
logs.push(`[test] sair: ${okExit}`);
await sleep(2500);
await page.screenshot({ path: path.join(OUT, "3-lobby-again.png") });
const ok2 = await clickText(/TOQUE PARA/);
logs.push(`[test] run 2 start: ${ok2}`);
const run2 = await ride("4-ride-again", 9);
logs.push(`[test] run2 ${JSON.stringify(run2)}`);

const verdict = [];
const noDraw = [...run1, ...run2].filter((s) => s.calls === 0);
verdict.push(noDraw.length === 0 ? "PASS render" : `FAIL render (${noDraw.length} frames sem draw)`);
const stalled = run1.filter((s, i) => i > 0 && s.speed < 1 && s.scroll < 500);
verdict.push(stalled.length === 0 ? "PASS descida" : `FAIL descida (parou em ${stalled.map((s) => s.scroll).join(", ")})`);
const advanced = run1.length && run1[run1.length - 1].scroll - run1[0].scroll > 100;
verdict.push(advanced ? "PASS avanço" : "FAIL avanço (rider não percorreu o mapa)");
verdict.push(run2.every((s) => s.calls > 0) && run2.length ? "PASS remount" : "FAIL remount");
const nan = [...run1, ...run2].some((s) => !Number.isFinite(s.y) || !Number.isFinite(s.scroll));
verdict.push(nan ? "FAIL NaN na física" : "PASS física finita");
const voided = run1.filter((s) => s.y < -20);
verdict.push(
  voided.length === 0
    ? "PASS sem queda no vazio"
    : `FAIL queda no vazio (y ${voided.map((s) => s.y).join(", ")})`
);
verdict.push(fails.length === 0 ? "PASS sem erros" : `FAIL erros: ${fails.slice(0, 5).join(" | ")}`);

fs.writeFileSync(
  path.join(OUT, "console.log"),
  [...logs, "", ...fails, "", ...verdict].join("\n"),
  "utf8"
);
console.log(logs.join("\n"));
console.log("\n=== VERDICT ===\n" + verdict.join("\n"));
await browser.close();

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const src = process.argv[2];
const outDir = path.join(process.cwd(), "public");

async function circularPng(size, { pad = 0.06, opaqueSquare = false } = {}) {
  const inner = Math.round(size * (1 - pad * 2));
  const offset = Math.round((size - inner) / 2);

  const logo = await sharp(src)
    .resize(inner, inner, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    })
    .png()
    .toBuffer();

  // Start with black disc (or full black square for Apple)
  const canvas = await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    },
  })
    .composite([{ input: logo, top: offset, left: offset }])
    .png()
    .toBuffer();

  if (opaqueSquare) {
    // Apple touch: square black canvas (home screen already rounds)
    return canvas;
  }

  const r = size / 2;
  const svg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">` +
      `<circle cx="${r}" cy="${r}" r="${r}" fill="white"/></svg>`
  );

  return sharp(canvas)
    .ensureAlpha()
    .composite([{ input: svg, blend: "dest-in" }])
    .png()
    .toBuffer();
}

async function main() {
  if (!src || !fs.existsSync(src)) {
    throw new Error("Source logo missing: " + src);
  }

  const jobs = [
    { file: "favicon-32x32.png", size: 32 },
    { file: "favicon.png", size: 48 },
    { file: "icon-192x192.png", size: 192 },
    { file: "icon-512x512.png", size: 512 },
    { file: "apple-touch-icon.png", size: 180, opaqueSquare: true },
    { file: "logo-infoway-circular.png", size: 1024 },
  ];

  for (const job of jobs) {
    const buf = await circularPng(job.size, {
      pad: job.size <= 48 ? 0.04 : 0.05,
      opaqueSquare: !!job.opaqueSquare,
    });
    fs.writeFileSync(path.join(outDir, job.file), buf);
    console.log("wrote", job.file);
  }

  // Maskable: black square, logo in safe zone (~72%)
  const mSize = 512;
  const safe = Math.round(mSize * 0.72);
  const logo = await sharp(src)
    .resize(safe, safe, {
      fit: "contain",
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: mSize,
      height: mSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 1 },
    },
  })
    .composite([
      {
        input: logo,
        top: Math.round((mSize - safe) / 2),
        left: Math.round((mSize - safe) / 2),
      },
    ])
    .png()
    .toFile(path.join(outDir, "icon-maskable-512x512.png"));
  console.log("wrote icon-maskable-512x512.png");

  // Copy 32px as favicon.ico fallback (PNG bytes; modern browsers OK with link to png)
  fs.copyFileSync(
    path.join(outDir, "favicon-32x32.png"),
    path.join(outDir, "favicon.ico")
  );
  console.log("wrote favicon.ico");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

import * as THREE from "three";

/**
 * Texturas de texto em canvas, criadas uma vez e cacheadas.
 * Estilos neutros de propósito: a cor NÃO entrega a categoria (é o que o aluno aprende).
 */

export type LabelStyle = "tag" | "placa" | "portao";

const cache = new Map<string, THREE.CanvasTexture>();

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const LABEL_ASPECT: Record<LabelStyle, number> = { tag: 4, placa: 2, portao: 2.6 };

export function labelTexture(text: string, style: LabelStyle): THREE.CanvasTexture {
  const key = `${style}:${text}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const H = style === "tag" ? 96 : 192;
  const W = Math.round(H * LABEL_ASPECT[style]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  if (style === "tag") {
    ctx.fillStyle = "rgba(15,23,42,0.78)";
    roundRect(ctx, 4, 8, W - 8, H - 16, (H - 16) / 2);
    ctx.fill();
  } else if (style === "placa") {
    ctx.fillStyle = "#f8fafc";
    roundRect(ctx, 6, 6, W - 12, H - 12, 28);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#334155";
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "rgba(224,242,254,0.95)");
    g.addColorStop(1, "rgba(125,211,252,0.92)");
    ctx.fillStyle = g;
    roundRect(ctx, 6, 6, W - 12, H - 12, 36);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.stroke();
  }

  const dark = style !== "tag";
  ctx.fillStyle = dark ? "#0f172a" : "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = Math.round(H * (style === "tag" ? 0.5 : 0.42));
  ctx.font = `900 ${size}px system-ui, "Segoe UI", Arial, sans-serif`;
  while (ctx.measureText(text).width > W * 0.86 && size > 12) {
    size -= 2;
    ctx.font = `900 ${size}px system-ui, "Segoe UI", Arial, sans-serif`;
  }
  ctx.fillText(text, W / 2, H / 2 + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
}

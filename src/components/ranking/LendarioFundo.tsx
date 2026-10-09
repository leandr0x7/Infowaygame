"use client";

import { useEffect, useRef } from "react";

/**
 * Fundo do Lendário no ranking: preto, com o brasão da patente ao fundo e raios realistas.
 * Os raios são gerados na hora (deslocamento do ponto médio + ramificações), acendem, piscam
 * e clareiam o retângulo. Só decoração (não captura clique) e pausa fora da tela.
 */

type Pt = { x: number; y: number };
type Segmento = { pts: Pt[]; w: number };
type Descarga = { segs: Segmento[]; t0: number; dur: number; origem: Pt; forca: number };

/** Linha em zigue-zague natural (subdivisão com deslocamento) e galhos que saem dela. */
function gerarRaio(a: Pt, b: Pt, largura: number, out: Segmento[], prof = 0) {
  const comp = Math.hypot(b.x - a.x, b.y - a.y);
  let desloc = comp * 0.32;
  let pts: Pt[] = [a, b];
  for (let i = 0; i < 6; i++) {
    const novo: Pt[] = [];
    for (let j = 0; j < pts.length - 1; j++) {
      const p = pts[j]!;
      const q = pts[j + 1]!;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const len = Math.hypot(dx, dy) || 1;
      const off = (Math.random() - 0.5) * desloc;
      novo.push(p, { x: (p.x + q.x) / 2 - (dy / len) * off, y: (p.y + q.y) / 2 + (dx / len) * off });
    }
    novo.push(pts[pts.length - 1]!);
    pts = novo;
    desloc *= 0.52;
  }
  out.push({ pts, w: largura });
  if (prof >= 3) return;
  const chance = 0.07 - prof * 0.015;
  for (let i = 4; i < pts.length - 4; i++) {
    if (Math.random() > chance) continue;
    const p = pts[i]!;
    const ref = pts[i + 3]!;
    const ang = Math.atan2(ref.y - p.y, ref.x - p.x) + (Math.random() - 0.5) * 1.5;
    const tam = comp * (0.12 + Math.random() * 0.28) * (1 - prof * 0.3);
    gerarRaio(p, { x: p.x + Math.cos(ang) * tam, y: p.y + Math.sin(ang) * tam }, largura * 0.62, out, prof + 1);
  }
}

/** Intensidade ao longo da descarga: sobe rápido, pisca de novo e some. */
function brilho(t: number) {
  const f = (x: number) => (x < 0 ? 0 : x < 0.035 ? x / 0.035 : Math.exp(-(x - 0.035) / 0.1));
  return Math.min(1, f(t) + 0.85 * f(t - 0.13) + 0.55 * f(t - 0.3) + 0.3 * f(t - 0.5));
}

function novaDescarga(w: number, h: number, agora: number): Descarga {
  const segs: Segmento[] = [];
  const tipo = Math.random();
  let origem: Pt;
  const base = Math.max(1.3, h / 38);
  if (tipo < 0.4) {
    // cai do alto
    origem = { x: w * (0.1 + Math.random() * 0.8), y: -2 };
    gerarRaio(origem, { x: origem.x + (Math.random() - 0.5) * w * 0.25, y: h * (0.8 + Math.random() * 0.5) }, base, segs);
  } else if (tipo < 0.75) {
    // vem de um lado, atravessando o retângulo
    const esq = Math.random() < 0.5;
    origem = { x: esq ? -2 : w + 2, y: h * (0.1 + Math.random() * 0.8) };
    gerarRaio(origem, { x: w * (esq ? 0.45 + Math.random() * 0.4 : 0.15 + Math.random() * 0.4), y: h * (0.2 + Math.random() * 0.7) }, base, segs);
  } else {
    // dois raios abrindo do topo, como nas referências
    origem = { x: w * (0.2 + Math.random() * 0.6), y: -2 };
    gerarRaio(origem, { x: origem.x - w * 0.3, y: h * 0.9 }, base * 0.9, segs);
    gerarRaio(origem, { x: origem.x + w * 0.3, y: h * 0.9 }, base * 0.9, segs);
  }
  return { segs, t0: agora, dur: 520 + Math.random() * 380, origem, forca: 0.75 + Math.random() * 0.25 };
}

function desenhar(ctx: CanvasRenderingContext2D, w: number, h: number, ativas: Descarga[], agora: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  for (const d of ativas) {
    const a = brilho((agora - d.t0) / d.dur) * d.forca;
    if (a <= 0.01) continue;

    // clarão suave ao redor de onde o raio nasce (o retângulo "clareia")
    const raio = Math.max(w, h) * 0.7;
    const oy = Math.max(0, d.origem.y);
    const g = ctx.createRadialGradient(d.origem.x, oy, 0, d.origem.x, oy, raio);
    g.addColorStop(0, `rgba(150,200,255,${0.32 * a})`);
    g.addColorStop(1, "rgba(150,200,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const s of d.segs) {
      ctx.beginPath();
      s.pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.strokeStyle = `rgba(90,160,255,${0.22 * a})`;
      ctx.lineWidth = s.w * 5;
      ctx.stroke();
      ctx.strokeStyle = `rgba(190,225,255,${0.55 * a})`;
      ctx.lineWidth = s.w * 2;
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${a})`;
      ctx.lineWidth = Math.max(0.6, s.w * 0.8);
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = "source-over";
}

export function Raios() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const pai = canvas?.parentElement;
    if (!canvas || !pai) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let visivel = true;
    let rodando = false;
    let ativas: Descarga[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    let raf = 0;

    const medir = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = pai.clientWidth;
      h = pai.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(pai);
    const io = new IntersectionObserver(([e]) => (visivel = !!e?.isIntersecting));
    io.observe(pai);

    const quadro = (agora: number) => {
      ativas = ativas.filter((d) => agora - d.t0 < d.dur);
      desenhar(ctx, w, h, ativas, agora);
      if (ativas.length > 0) {
        raf = requestAnimationFrame(quadro);
      } else {
        rodando = false;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const agendar = () => {
      timer = setTimeout(() => {
        if (visivel && w > 0 && ativas.length < 3) {
          ativas.push(novaDescarga(w, h, performance.now()));
          // às vezes cai um segundo logo em seguida
          if (Math.random() < 0.35) ativas.push(novaDescarga(w, h, performance.now() + 140));
          if (!rodando) {
            rodando = true;
            raf = requestAnimationFrame(quadro);
          }
        }
        agendar();
      }, 700 + Math.random() * 1900);
    };
    // primeiro raio logo de cara
    timer = setTimeout(agendar, 250);

    return () => {
      if (timer) clearTimeout(timer);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export function LendarioFundo() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden>
      {/* brasão da patente ao fundo, à direita */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/patentes/lendario.png"
        alt=""
        className="absolute -right-2 top-1/2 h-[170%] w-auto -translate-y-1/2 opacity-[0.3]"
      />
      <Raios />
    </div>
  );
}

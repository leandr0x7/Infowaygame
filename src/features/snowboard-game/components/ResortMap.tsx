"use client";

import { useMemo, useState } from "react";
import { Map as MapIcon, X } from "lucide-react";
import { mountainProgress } from "../lib/heightmap";
import {
  MINIMAP,
  MINIMAP_HUD,
  fontFromHeight01,
  hudPct,
} from "../lib/hudLayout";

function pisteXAt(t: number) {
  return Math.sin(t * Math.PI) * 24 + Math.sin(t * Math.PI * 2.05 + 0.35) * 11;
}

function mapPt(t: number, localX = 0) {
  const x = 118 + pisteXAt(t) * 1.45 + localX * 1.35 + (1 - t) * 26;
  const y = 28 + t * 228;
  return { x, y };
}

function poly(points: { x: number; y: number }[]) {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

const LANDMARKS: { t: number; label: string; dx: number }[] = [
  { t: 0.04, label: "Cume", dx: 28 },
  { t: 0.18, label: "Asa", dx: 30 },
  { t: 0.22, label: "Pista", dx: 34 },
  { t: 0.26, label: "Lifts", dx: -40 },
  { t: 0.32, label: "Mata", dx: -36 },
  { t: 0.43, label: "Cânion", dx: 34 },
  { t: 0.59, label: "Park", dx: 32 },
  { t: 0.66, label: "Colinas", dx: 36 },
  { t: 0.72, label: "Vilarejo", dx: -40 },
  { t: 0.82, label: "Wake", dx: 36 },
  { t: 0.88, label: "Zip", dx: -38 },
  { t: 0.98, label: "Vale", dx: -28 },
];

export function ResortMapSvg({
  progress,
  lifting,
  showLabels,
}: {
  progress: number;
  lifting?: boolean;
  showLabels?: boolean;
}) {
  const t = Math.max(0, Math.min(1, progress));

  const { pisteD, liftD, massif, forestL, forestR, village, lake } = useMemo(() => {
    const piste: { x: number; y: number }[] = [];
    for (let i = 0; i <= 36; i++) piste.push(mapPt(i / 36));
    const pisteD = `M ${piste.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")}`;

    const a = mapPt(0.02, 22);
    const b = mapPt(0.98, 22);
    const liftD = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;

    const left = Array.from({ length: 12 }, (_, i) => mapPt(i / 11, -38 - (i % 3) * 4));
    const right = Array.from({ length: 12 }, (_, i) =>
      mapPt(1 - i / 11, 40 + (i % 3) * 5)
    );
    const massif = poly([...left, ...right]);

    const forestL = poly([
      mapPt(0.18, -14),
      mapPt(0.48, -16),
      mapPt(0.48, -32),
      mapPt(0.18, -30),
    ]);
    const forestR = poly([
      mapPt(0.2, 14),
      mapPt(0.46, 16),
      mapPt(0.46, 34),
      mapPt(0.2, 32),
    ]);

    const village = [0.56, 0.62, 0.68, 0.74, 0.78].flatMap((vt, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const p = mapPt(vt, side * 18);
      return [{ x: p.x - 3.2, y: p.y - 2.4, w: 6.4, h: 5.2, hue: i % 3 }];
    });

    const lakeC = mapPt(0.82, 28);
    return { pisteD, liftD, massif, forestL, forestR, village, lake: lakeC };
  }, []);

  const rider = lifting ? mapPt(t, 22) : mapPt(t, 0);
  const bridge = mapPt(0.43, 14);

  return (
    <svg
      viewBox="0 0 240 280"
      className="h-full w-full"
      aria-label="Mapa da descida InfoPlay"
    >
      <defs>
        <linearGradient id="ip-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f7fb" />
          <stop offset="55%" stopColor="#d5e0ec" />
          <stop offset="100%" stopColor="#9eb0c4" />
        </linearGradient>
      </defs>

      <polygon points={massif} fill="url(#ip-snow)" stroke="#8aa0b8" strokeWidth="1.2" />
      <polygon points={forestL} fill="#4d6a55" opacity="0.55" />
      <polygon points={forestR} fill="#4d6a55" opacity="0.5" />

      <polyline
        points={`${mapPt(0.38, 8).x},${mapPt(0.38, 8).y} ${mapPt(0.48, 10).x},${mapPt(0.48, 10).y} ${mapPt(0.52, 22).x},${mapPt(0.52, 22).y}`}
        fill="none"
        stroke="#3d322c"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.55"
      />

      <path
        d={pisteD}
        fill="none"
        stroke={MINIMAP.pisteColor}
        strokeWidth={MINIMAP.pisteWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pisteD}
        fill="none"
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.85"
      />

      <rect
        x={bridge.x - 7}
        y={bridge.y - 1.6}
        width="14"
        height="3.2"
        rx="0.6"
        fill="#ea580c"
        transform={`rotate(-28 ${bridge.x} ${bridge.y})`}
      />

      <ellipse cx={lake.x} cy={lake.y} rx="16" ry="9" fill="#2f6d7e" opacity="0.85" />

      {village.map((h, i) => (
        <rect
          key={i}
          x={h.x}
          y={h.y}
          width={h.w}
          height={h.h}
          rx="0.6"
          fill={h.hue === 0 ? "#6b3a28" : h.hue === 1 ? "#8b4a32" : "#4a5568"}
        />
      ))}

      <path
        d={liftD}
        fill="none"
        stroke="#c2410c"
        strokeWidth={1.6 * MINIMAP.iconLiftSize}
        strokeDasharray="4 3.5"
        opacity="0.9"
      />

      {showLabels &&
        LANDMARKS.map((m) => {
          const p = mapPt(m.t, 0);
          return (
            <text
              key={m.label}
              x={p.x + m.dx}
              y={p.y + 1}
              fill="#1e293b"
              fontSize="8.5"
              fontWeight="700"
              fontFamily="system-ui, sans-serif"
            >
              {m.label}
            </text>
          );
        })}

      <circle
        cx={rider.x}
        cy={rider.y}
        r={5.2 * MINIMAP.featureSpotFlagSize * 0.55}
        fill={MINIMAP.featureSpotFill}
      />
      <circle
        cx={rider.x}
        cy={rider.y}
        r={3.4 * MINIMAP.iconShadowScale * 0.85}
        fill="#22d3ee"
        stroke={MINIMAP.featureSpotEdge}
        strokeWidth="1.4"
      />
    </svg>
  );
}

export function LobbyResortMap() {
  return (
    <div className="rounded-xl border border-slate-700 bg-gradient-to-b from-sky-100/90 to-slate-300/80 p-3">
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        Mapa da descida
      </p>
      <p className="mb-2 text-[10px] leading-snug text-slate-500">
        Uma montanha, cume → vale. O ponto ciano é a largada.
      </p>
      <div className="mx-auto aspect-[240/280] w-full max-w-[16rem]">
        <ResortMapSvg progress={0} showLabels />
      </div>
    </div>
  );
}

export function HudResortMap({
  worldScroll,
  lifting,
}: {
  worldScroll: number;
  lifting: boolean;
}) {
  const [open, setOpen] = useState(false);
  const progress = mountainProgress(worldScroll);

  return (
    <>
      <div
        className="pointer-events-auto absolute z-20 flex flex-col items-start"
        style={{
          left: hudPct(MINIMAP_HUD.left),
          top: hudPct(MINIMAP_HUD.top),
          gap: "0.35rem",
        }}
      >
        <button
          type="button"
          data-maneuver
          aria-label="Abrir mapa"
          className="flex items-center justify-center rounded-md border border-white/20 text-white/90 backdrop-blur-md active:scale-95"
          style={{
            width: "2rem",
            height: "2rem",
            background: MINIMAP.colorLeft,
            opacity: MINIMAP.alphaLeft + 0.15,
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
        >
          <MapIcon size={14} />
        </button>
        <button
          type="button"
          data-maneuver
          aria-label="Mapa da descida"
          className="overflow-hidden rounded-xl border shadow-lg backdrop-blur-sm"
          style={{
            width: `${MINIMAP_HUD.widthRem}rem`,
            height: `${MINIMAP_HUD.heightRem}rem`,
            borderColor: MINIMAP.colorLeftLine,
            background: `linear-gradient(180deg, ${MINIMAP.leftBkgRgbMul}, rgba(200,220,240,0.75))`,
            opacity: MINIMAP.alphaLeft + 0.2,
            boxShadow: `0 0 0 1px rgba(0,0,0,${MINIMAP.iconShadowAlpha})`,
          }}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }}
        >
          <ResortMapSvg progress={progress} lifting={lifting} />
        </button>
        <p
          className="max-w-[7rem] font-semibold uppercase tracking-wide"
          style={{
            fontSize: fontFromHeight01(MINIMAP.row0Height01),
            color: MINIMAP.sceneNameColor,
            textShadow: "0 1px 4px rgba(0,0,0,0.5)",
          }}
        >
          Data Avalanche
        </p>
      </div>

      {open && (
        <div
          className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border border-white/20 p-4 shadow-2xl"
            style={{ background: "linear-gradient(180deg, #e8f0f8, #b8c8d8)" }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              data-maneuver
              className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/70 text-white"
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
              }}
              aria-label="Fechar mapa"
            >
              <X size={16} />
            </button>
            <p
              className="pr-10 font-black uppercase tracking-wide text-slate-800"
              style={{ fontSize: fontFromHeight01(MINIMAP.sceneNameHeight01 * 0.55) }}
            >
              Data Avalanche
            </p>
            <p
              className="mt-0.5 text-slate-600"
              style={{ fontSize: fontFromHeight01(MINIMAP.listHeight01 * 0.7) }}
            >
              {lifting ? "No teleférico, de volta ao cume." : "Você está no ponto ciano."}
            </p>
            <div className="mx-auto mt-2 aspect-[240/280] w-full max-w-[18rem]">
              <ResortMapSvg progress={progress} lifting={lifting} showLabels />
            </div>
            <div
              className="mx-auto mt-3 flex items-center justify-center rounded-lg"
              style={{
                width: "70%",
                minHeight: "2.2rem",
                background: `rgba(0,0,0,${1 - MINIMAP.lowerCenterAlpha})`,
                color: MINIMAP.listColor,
                fontSize: fontFromHeight01(MINIMAP.listHeight01 * 0.65),
              }}
            >
              Toque para fechar · orientação só
            </div>
          </div>
        </div>
      )}
    </>
  );
}

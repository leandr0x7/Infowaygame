"use client";

import { useMemo, useState } from "react";
import { Map as MapIcon, X } from "lucide-react";
import { MAP_LABEL_IDS, ROUTE_WAYPOINTS } from "../config/routeWaypoints";
import { mountainProgress } from "../lib/heightmap";
import {
  MINIMAP,
  MINIMAP_HUD,
  fontFromHeight01,
  hudPct,
} from "../lib/hudLayout";

/** Lateral suave a partir dos marcos reais da rota. */
function pisteXAt(t: number) {
  const wps = ROUTE_WAYPOINTS;
  if (wps.length === 0) return 0;
  if (t <= wps[0].t) return wps[0].x * 0.35;
  for (let i = 0; i < wps.length - 1; i++) {
    const a = wps[i];
    const b = wps[i + 1];
    if (t <= b.t) {
      const u = (t - a.t) / Math.max(1e-3, b.t - a.t);
      return (a.x + (b.x - a.x) * u) * 0.35;
    }
  }
  return wps[wps.length - 1].x * 0.35;
}

function mapPt(t: number, localX = 0) {
  const x = 120 + pisteXAt(t) + localX * 1.2;
  const y = 26 + t * 232;
  return { x, y };
}

function poly(points: { x: number; y: number }[]) {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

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

  const { pisteD, liftD, massif, ridge, cliff, park, steep, breath, town, lake, glade, blue, powBowl } =
    useMemo(() => {
      const piste: { x: number; y: number }[] = [];
      for (let i = 0; i <= 40; i++) piste.push(mapPt(i / 40));
      const pisteD = `M ${piste.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L ")}`;

      // Lift: cume → ZONE_LIFT_BOARD (~0.94) pós-alongar neve
      const a = mapPt(0.06, 16);
      const b = mapPt(0.94, 12);
      const liftD = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;

      const left = Array.from({ length: 14 }, (_, i) =>
        mapPt(i / 13, -42 - (i % 3) * 3)
      );
      const right = Array.from({ length: 14 }, (_, i) =>
        mapPt(1 - i / 13, 46 + (i % 3) * 4)
      );
      const massif = poly([...left, ...right]);

      // ZONE_RIDGE_IN → OUT (~0.26–0.77)
      const ridge = poly([
        mapPt(0.26, -10),
        mapPt(0.77, -14),
        mapPt(0.77, -32),
        mapPt(0.26, -28),
      ]);
      // ZONE_CLIFF (~0.35–0.63) left drop-off
      const cliff = poly([
        mapPt(0.35, -18),
        mapPt(0.63, -20),
        mapPt(0.63, -36),
        mapPt(0.35, -34),
      ]);
      // ZONE_PARK (~0.39)
      const park = poly([
        mapPt(0.36, 8),
        mapPt(0.42, 10),
        mapPt(0.42, 22),
        mapPt(0.36, 20),
      ]);
      // ZONE_STEEP_IN → OUT (~0.50–0.73)
      const steep = poly([
        mapPt(0.5, -6),
        mapPt(0.73, -8),
        mapPt(0.73, 8),
        mapPt(0.5, 6),
      ]);
      // ZONE_BREATHER (~0.87)
      const breath = poly([
        mapPt(0.84, -14),
        mapPt(0.9, -14),
        mapPt(0.9, 14),
        mapPt(0.84, 14),
      ]);
      // C1 Glade L (~0.12–0.43)
      const glade = poly([
        mapPt(0.12, -18),
        mapPt(0.43, -8),
        mapPt(0.43, -22),
        mapPt(0.12, -32),
      ]);
      // C2 Blue R (~0.08–0.43)
      const blue = poly([
        mapPt(0.08, 14),
        mapPt(0.43, 8),
        mapPt(0.43, 24),
        mapPt(0.08, 30),
      ]);
      // C3 Powder bowl R (~0.52–0.85)
      const powBowl = poly([
        mapPt(0.52, 18),
        mapPt(0.72, 28),
        mapPt(0.85, 16),
        mapPt(0.72, 10),
      ]);
      // ZONE_TOWN (~0.96)
      const town = [0.93, 0.96, 0.98].flatMap((vt, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const p = mapPt(vt, side * 14);
        return [{ x: p.x - 3, y: p.y - 2.2, w: 5.8, h: 4.6 }];
      });
      const lake = mapPt(0.94, 22);

      return {
        pisteD,
        liftD,
        massif,
        ridge,
        cliff,
        park,
        steep,
        breath,
        town,
        lake,
        glade,
        blue,
        powBowl,
      };
    }, []);

  const rider = lifting ? mapPt(t, 16) : mapPt(t, 0);
  const labelIds = new Set<string>(MAP_LABEL_IDS);

  return (
    <svg
      viewBox="0 0 240 280"
      className="h-full w-full"
      aria-label="Mapa da descida INFO ICE"
    >
      <defs>
        <linearGradient id="ip-snow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f7fb" />
          <stop offset="55%" stopColor="#d5e0ec" />
          <stop offset="100%" stopColor="#9eb0c4" />
        </linearGradient>
      </defs>

      <polygon points={massif} fill="url(#ip-snow)" stroke="#8aa0b8" strokeWidth="1.2" />
      <polygon points={ridge} fill="#6b7280" opacity="0.35" />
      <polygon points={cliff} fill="#78716c" opacity="0.4" />
      <polygon points={glade} fill="#166534" opacity="0.28" />
      <polygon points={blue} fill="#2563eb" opacity="0.22" />
      <polygon points={powBowl} fill="#e0f2fe" opacity="0.45" stroke="#7dd3fc" strokeWidth="0.8" />
      <polygon points={park} fill="#34d399" opacity="0.28" />
      <polygon points={steep} fill="#f87171" opacity="0.18" />
      <polygon points={breath} fill="#fde68a" opacity="0.22" />

      <path
        d={liftD}
        fill="none"
        stroke="#64748b"
        strokeWidth="2.2"
        strokeDasharray="4 3"
        opacity="0.75"
      />
      <path
        d={pisteD}
        fill="none"
        stroke="#e2e8f0"
        strokeWidth="10"
        strokeLinecap="round"
        opacity="0.95"
      />
      <path
        d={pisteD}
        fill="none"
        stroke="#94a3b8"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {town.map((b, i) => (
        <rect
          key={i}
          x={b.x}
          y={b.y}
          width={b.w}
          height={b.h}
          rx={0.8}
          fill={i % 2 === 0 ? "#b45309" : "#92400e"}
          opacity="0.85"
        />
      ))}

      <ellipse
        cx={lake.x}
        cy={lake.y}
        rx="14"
        ry="7"
        fill="#7dd3fc"
        stroke="#38bdf8"
        strokeWidth="1.2"
        opacity="0.75"
      />

      {showLabels &&
        ROUTE_WAYPOINTS.filter((wp) => labelIds.has(wp.id)).map((wp) => {
          const p = mapPt(wp.t, Math.sign(wp.x || 1) * 26);
          return (
            <g key={wp.id}>
              <circle cx={mapPt(wp.t).x} cy={mapPt(wp.t).y} r="2.2" fill="#475569" />
              <text
                x={p.x}
                y={p.y}
                textAnchor={wp.x >= 0 ? "start" : "end"}
                fontSize="8"
                fontWeight="700"
                fill="#334155"
              >
                {wp.label}
              </text>
            </g>
          );
        })}

      <circle
        cx={rider.x}
        cy={rider.y}
        r="5"
        fill="#22d3ee"
        stroke="#0e7490"
        strokeWidth="1.6"
      />
      <circle cx={rider.x} cy={rider.y} r="2" fill="#ecfeff" />
    </svg>
  );
}

export function LobbyResortMap() {
  return (
    <div className="rounded-xl border border-slate-700 bg-gradient-to-b from-sky-100/90 to-slate-300/80 p-3">
      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
        INFO ICE · nossa descida
      </p>
      <p className="mb-2 text-[10px] leading-snug text-slate-500">
        Cume → azul / glade / face → penhasco / park → bowl de pó → íngreme →
        respiro → base / lift → cidadizinha e lago. Ponto ciano = você (largada no
        cume).
      </p>
      <div className="mx-auto aspect-[240/280] w-full max-w-[16rem]">
        <ResortMapSvg progress={0.02} showLabels />
      </div>
    </div>
  );
}

export function HudResortMap({
  worldScroll,
  lifting,
  /** Classe CSS extra no botão (ex.: explorar sob o Sair) */
  buttonClassName,
}: {
  worldScroll: number;
  lifting: boolean;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const progress = mountainProgress(worldScroll);
  const useDefaultPos = !buttonClassName;

  return (
    <>
      <button
        type="button"
        data-maneuver
        aria-label="Abrir mapa"
        className={
          buttonClassName ??
          "pointer-events-auto absolute z-20 flex items-center gap-1.5 rounded-md border border-white/25 bg-black/55 px-2.5 py-1.5 text-white/95 backdrop-blur-md active:scale-95"
        }
        style={
          useDefaultPos
            ? {
                left: hudPct(MINIMAP_HUD.left),
                top: hudPct(MINIMAP_HUD.top),
                fontSize: fontFromHeight01(MINIMAP.row0Height01 * 1.15),
              }
            : undefined
        }
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        <MapIcon size={14} />
        <span className="font-semibold uppercase tracking-wide">Mapa</span>
      </button>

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
              INFO ICE
            </p>
            <p
              className="mt-0.5 text-slate-600"
              style={{ fontSize: fontFromHeight01(MINIMAP.listHeight01 * 0.7) }}
            >
              {lifting
                ? "No teleférico, de volta ao cume."
                : "Você está no ponto ciano."}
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

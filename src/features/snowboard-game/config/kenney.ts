/**
 * Dressing CC0 Kenney (www.kenney.nl) — genérico, só visual na pista.
 * Fontes: Car Kit, Holiday Kit, City Kit Suburban.
 */

export const KENNEY_CARS = [
  { id: "sedan", path: "/models/kenney/cars/sedan.glb", scale: 2.45 },
  { id: "sedan-sports", path: "/models/kenney/cars/sedan-sports.glb", scale: 2.4 },
  { id: "suv", path: "/models/kenney/cars/suv.glb", scale: 2.5 },
  { id: "hatchback", path: "/models/kenney/cars/hatchback-sports.glb", scale: 2.35 },
  { id: "van", path: "/models/kenney/cars/van.glb", scale: 2.4 },
  { id: "truck", path: "/models/kenney/cars/truck.glb", scale: 2.3 },
] as const;

export const KENNEY_TREES = [
  { path: "/models/kenney/trees/tree-snow-a.glb", scale: 2.8 },
  { path: "/models/kenney/trees/tree-snow-b.glb", scale: 3.1 },
  { path: "/models/kenney/trees/tree-snow-c.glb", scale: 2.6 },
] as const;

export const KENNEY_BUILDINGS = [
  { path: "/models/kenney/buildings/building-type-a.glb", scale: 1.55 },
  { path: "/models/kenney/buildings/building-type-b.glb", scale: 1.45 },
  { path: "/models/kenney/buildings/building-type-c.glb", scale: 1.5 },
  { path: "/models/kenney/buildings/building-type-d.glb", scale: 1.4 },
  { path: "/models/kenney/buildings/building-type-e.glb", scale: 1.48 },
] as const;

export const KENNEY_PROPS = {
  fence: { path: "/models/kenney/buildings/fence.glb", scale: 2.2 },
  fenceLow: { path: "/models/kenney/buildings/fence-low.glb", scale: 2.4 },
  rocksLarge: { path: "/models/kenney/rocks/rocks-large.glb", scale: 2.6 },
  rocksMedium: { path: "/models/kenney/rocks/rocks-medium.glb", scale: 2.2 },
  sled: { path: "/models/kenney/props/sled.glb", scale: 1.8 },
  snowman: { path: "/models/kenney/props/snowman.glb", scale: 1.6 },
} as const;

export function getKenneyDressingPaths(): string[] {
  return [
    ...KENNEY_CARS.map((c) => c.path),
    ...KENNEY_TREES.map((t) => t.path),
    ...KENNEY_BUILDINGS.map((b) => b.path),
    KENNEY_PROPS.fence.path,
    KENNEY_PROPS.fenceLow.path,
    KENNEY_PROPS.rocksLarge.path,
    KENNEY_PROPS.rocksMedium.path,
    KENNEY_PROPS.sled.path,
    KENNEY_PROPS.snowman.path,
  ];
}

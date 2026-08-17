/**
 * Catálogo central de assets 3D — Data Avalanche / Hardware Runner
 * Caminhos relativos a /public (servidos em /models/...)
 */

export interface ModelTransform {
  scale: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
}

export interface CharacterAsset {
  id: string;
  name: string;
  skin: string;
  description: string;
  path: string;
  transform: ModelTransform;
}

export interface BoardAsset {
  id: string;
  name: string;
  color: string;
  description: string;
  path: string;
  transform: ModelTransform;
  /** Offset da prancha em relação ao personagem */
  boardOffset: [number, number, number];
}

export interface CollectibleAsset {
  id: string;
  name: string;
  path: string;
  points: number;
  timeBonus: number;
  spawnWeight: number;
  transform: ModelTransform;
}

export interface ObstacleAsset {
  id: string;
  name: string;
  path: string;
  timePenalty: number;
  spawnWeight: number;
  transform: ModelTransform;
  /** Multiplicador de cor em obstáculos reutilizados (ex: virus) */
  emissiveTint?: string;
}

export interface EnvironmentAsset {
  id: string;
  name: string;
  path: string;
  side: "left" | "right" | "both";
  spawnWeight: number;
  transform: ModelTransform;
}

export type SpawnAssetId = CollectibleAsset["id"] | ObstacleAsset["id"];

const DEFAULT_CHAR_TRANSFORM: ModelTransform = {
  scale: 0.28,
  rotation: [0, Math.PI, 0],
  position: [0, 0, 0],
};

export const CHARACTERS: CharacterAsset[] = [
  {
    id: "penguin",
    name: "Pingüim Dev",
    skin: "Arctic Coder",
    description: "Equilibrado — ideal para iniciantes.",
    path: "/models/characters/penguin.glb",
    transform: { ...DEFAULT_CHAR_TRANSFORM, scale: 0.35 },
  },
  {
    id: "carl",
    name: "Carl",
    skin: "Startup Bro",
    description: "Veloz e ágil na neve.",
    path: "/models/characters/carl.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "business-man",
    name: "Executivo",
    skin: "Corporate",
    description: "Postura séria, curvas precisas.",
    path: "/models/characters/business-man.glb",
    transform: { ...DEFAULT_CHAR_TRANSFORM, scale: 0.4 },
  },
  {
    id: "snowman",
    name: "Boneco de Neve",
    skin: "Frostbyte",
    description: "Resistente ao gelo extremo.",
    path: "/models/characters/snowman.glb",
    transform: { ...DEFAULT_CHAR_TRANSFORM, scale: 0.5 },
  },
  {
    id: "santa",
    name: "Santa Data",
    skin: "Holiday Hack",
    description: "Entrega periféricos em alta velocidade.",
    path: "/models/characters/santa.glb",
    transform: { ...DEFAULT_CHAR_TRANSFORM, scale: 0.42 },
  },
  {
    id: "gnome",
    name: "Gnomo",
    skin: "Kernel Dwarf",
    description: "Baixo centro de gravidade.",
    path: "/models/characters/gnome.glb",
    transform: { ...DEFAULT_CHAR_TRANSFORM, scale: 0.38 },
  },
  {
    id: "skeleton",
    name: "Esqueleto",
    skin: "Debug Mode",
    description: "Modo hardcore desbloqueado.",
    path: "/models/characters/skeleton.glb",
    transform: { ...DEFAULT_CHAR_TRANSFORM, scale: 0.48 },
  },
  {
    id: "orangutan",
    name: "Orangotango",
    skin: "Chaos Monkey",
    description: "Imprevisível e divertido.",
    path: "/models/characters/orangutan.glb",
    transform: { ...DEFAULT_CHAR_TRANSFORM, scale: 0.32 },
  },
];

export const BOARDS: BoardAsset[] = [
  {
    id: "classic-cyan",
    name: "Infoway Cyan",
    color: "#06b6d4",
    description: "Prancha oficial — fluxo estável.",
    path: "/models/boards/classic-surf.glb",
    transform: { scale: 0.045, rotation: [Math.PI / 2, 0, Math.PI / 2], position: [0, 0, 0] },
    boardOffset: [0, 0, 0.05],
  },
  {
    id: "neon-pink",
    name: "Neon Pink",
    color: "#ec4899",
    description: "Estilo arcade retro.",
    path: "/models/boards/classic-surf.glb",
    transform: { scale: 0.045, rotation: [Math.PI / 2, 0, Math.PI / 2], position: [0, 0, 0] },
    boardOffset: [0, 0, 0.05],
  },
  {
    id: "volt-yellow",
    name: "Volt Yellow",
    color: "#eab308",
    description: "Boost visual de velocidade.",
    path: "/models/boards/classic-surf.glb",
    transform: { scale: 0.045, rotation: [Math.PI / 2, 0, Math.PI / 2], position: [0, 0, 0] },
    boardOffset: [0, 0, 0.05],
  },
  {
    id: "midnight",
    name: "Midnight",
    color: "#6366f1",
    description: "Stealth run na montanha.",
    path: "/models/boards/classic-surf.glb",
    transform: { scale: 0.045, rotation: [Math.PI / 2, 0, Math.PI / 2], position: [0, 0, 0] },
    boardOffset: [0, 0, 0.05],
  },
];

export const COLLECTIBLES: CollectibleAsset[] = [
  {
    id: "mouse",
    name: "Mouse USB",
    path: "/models/collectibles/mouse.glb",
    points: 50,
    timeBonus: 2,
    spawnWeight: 22,
    transform: { scale: 0.8, rotation: [0, 0, 0] },
  },
  {
    id: "keyboard",
    name: "Teclado",
    path: "/models/collectibles/keyboard.glb",
    points: 50,
    timeBonus: 2,
    spawnWeight: 20,
    transform: { scale: 0.7, rotation: [0, Math.PI / 4, 0] },
  },
  {
    id: "webcam",
    name: "Webcam HD",
    path: "/models/collectibles/webcam.glb",
    points: 60,
    timeBonus: 2,
    spawnWeight: 12,
    transform: { scale: 0.9, rotation: [0, 0, 0] },
  },
  {
    id: "monitor",
    name: "Monitor",
    path: "/models/collectibles/monitor.glb",
    points: 70,
    timeBonus: 3,
    spawnWeight: 10,
    transform: { scale: 1.2, rotation: [0, 0, 0] },
  },
  {
    id: "printer",
    name: "Impressora",
    path: "/models/collectibles/printer.glb",
    points: 65,
    timeBonus: 2,
    spawnWeight: 8,
    transform: { scale: 1.1, rotation: [0, 0, 0] },
  },
  {
    id: "flash-drive",
    name: "Pen Drive",
    path: "/models/collectibles/flash-drive.glb",
    points: 80,
    timeBonus: 3,
    spawnWeight: 8,
    transform: { scale: 1.4, rotation: [0, 0, 0] },
  },
  {
    id: "crystal",
    name: "Cristal XP",
    path: "/models/collectibles/crystal.glb",
    points: 100,
    timeBonus: 4,
    spawnWeight: 5,
    transform: { scale: 1.5, rotation: [0, 0, 0] },
  },
  {
    id: "treasure-chest",
    name: "Baú Bônus",
    path: "/models/collectibles/treasure-chest.glb",
    points: 120,
    timeBonus: 5,
    spawnWeight: 3,
    transform: { scale: 0.6, rotation: [0, 0, 0] },
  },
];

export const OBSTACLES: ObstacleAsset[] = [
  {
    id: "badger",
    name: "Bug Badger",
    path: "/models/obstacles/badger.glb",
    timePenalty: 3,
    spawnWeight: 10,
    transform: { scale: 0.5, rotation: [0, Math.PI, 0] },
  },
  {
    id: "virus-g",
    name: "Vírus G",
    path: "/models/obstacles/virus-g.glb",
    timePenalty: 4,
    spawnWeight: 8,
    transform: { scale: 2.5, rotation: [0, 0, 0] },
    emissiveTint: "#ef4444",
  },
];

export const ENVIRONMENT: EnvironmentAsset[] = [
  {
    id: "pine-tree-chris",
    name: "Pinheiro Chris",
    path: "/models/environment/trees/pine-tree-chris.glb",
    side: "both",
    spawnWeight: 14,
    transform: { scale: 2.4, rotation: [0, 0, 0] },
  },
  {
    id: "pine-tree-quaternius",
    name: "Pinheiro Quaternius",
    path: "/models/environment/trees/pine-tree-quaternius.glb",
    side: "both",
    spawnWeight: 12,
    transform: { scale: 2.0, rotation: [0, 0, 0] },
  },
  {
    id: "pine-trees",
    name: "Pinheiros Grupo",
    path: "/models/environment/trees/pine-trees.glb",
    side: "both",
    spawnWeight: 10,
    transform: { scale: 1.6, rotation: [0, 0, 0] },
  },
  {
    id: "birch-snow",
    name: "Bétula Nevada",
    path: "/models/environment/trees/birch-snow.glb",
    side: "both",
    spawnWeight: 10,
    transform: { scale: 1.8, rotation: [0, 0, 0] },
  },
  {
    id: "snowy-trees",
    name: "Árvores Nevadas",
    path: "/models/environment/trees/snowy-trees.glb",
    side: "both",
    spawnWeight: 10,
    transform: { scale: 1.7, rotation: [0, 0, 0] },
  },
  {
    id: "snow-tree",
    name: "Árvore Neve",
    path: "/models/environment/trees/snow-tree.glb",
    side: "both",
    spawnWeight: 10,
    transform: { scale: 1.9, rotation: [0, 0, 0] },
  },
  {
    id: "tree-snow-jakers",
    name: "Árvore Jakers",
    path: "/models/environment/trees/tree-snow-jakers.glb",
    side: "both",
    spawnWeight: 8,
    transform: { scale: 1.4, rotation: [0, 0, 0] },
  },
  {
    id: "dead-trees",
    name: "Árvores Mortas",
    path: "/models/environment/trees/dead-trees.glb",
    side: "both",
    spawnWeight: 6,
    transform: { scale: 1.2, rotation: [0, 0, 0] },
  },
  {
    id: "dead-tree-large",
    name: "Tronco Grande",
    path: "/models/environment/trees/dead-tree-large.glb",
    side: "both",
    spawnWeight: 7,
    transform: { scale: 1.5, rotation: [0, 0, 0] },
  },
  {
    id: "rock-snow",
    name: "Rocha Nevada",
    path: "/models/environment/rocks/rock-snow.glb",
    side: "both",
    spawnWeight: 12,
    transform: { scale: 2.4, rotation: [0, 0, 0] },
  },
  {
    id: "quick-rocks",
    name: "Pedras",
    path: "/models/environment/rocks/quick-rocks.glb",
    side: "both",
    spawnWeight: 10,
    transform: { scale: 1.8, rotation: [0, 0, 0] },
  },
  {
    id: "bush-snow",
    name: "Arbusto Nevado",
    path: "/models/environment/props/bush-snow.glb",
    side: "both",
    spawnWeight: 9,
    transform: { scale: 2.2, rotation: [0, 0, 0] },
  },
  {
    id: "igloo",
    name: "Iglu",
    path: "/models/environment/props/igloo.glb",
    side: "both",
    spawnWeight: 3,
    transform: { scale: 2.2, rotation: [0, 0, 0] },
  },
  {
    id: "wooden-sign",
    name: "Placa de Madeira",
    path: "/models/environment/props/wooden-sign.glb",
    side: "both",
    spawnWeight: 5,
    transform: { scale: 2.0, rotation: [0, 0, 0] },
  },
  {
    id: "house",
    name: "Casa",
    path: "/models/environment/props/house.glb",
    side: "both",
    spawnWeight: 2,
    transform: { scale: 1.6, rotation: [0, 0, 0] },
  },
  {
    id: "stag",
    name: "Cervo",
    path: "/models/environment/animals/stag.glb",
    side: "both",
    spawnWeight: 2,
    transform: { scale: 0.45, rotation: [0, Math.PI / 2, 0] },
  },
  {
    id: "deer",
    name: "Veado",
    path: "/models/environment/animals/deer.glb",
    side: "both",
    spawnWeight: 3,
    transform: { scale: 0.55, rotation: [0, Math.PI / 2, 0] },
  },
];

/** Backdrop estático — montanhas ao fundo */
export const SCENERY_BACKDROP = {
  id: "mountain-group",
  path: "/models/environment/mountain-group.glb",
  transform: { scale: 4, rotation: [0, 0, 0], position: [0, -8, -60] } as ModelTransform,
};

/** OBJ não suportado nativamente pelo useGLTF — usado no lobby via OBJLoader */
export const DISABLED_ASSETS = [
  {
    id: "mountain-cabin",
    note: "WinterScene.obj/.mtl em /models/maps/winter-scene — lobby via WinterSceneMap",
  },
];

export const WINTER_SCENE = {
  obj: "/models/maps/winter-scene/WinterScene.obj",
  mtl: "/models/maps/winter-scene/WinterScene.mtl",
};

// ── Lookups ───────────────────────────────────────────────────────────────────

export const CHARACTERS_BY_ID = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c])
) as Record<string, CharacterAsset>;

export const BOARDS_BY_ID = Object.fromEntries(BOARDS.map((b) => [b.id, b])) as Record<
  string,
  BoardAsset
>;

export const COLLECTIBLES_BY_ID = Object.fromEntries(
  COLLECTIBLES.map((c) => [c.id, c])
) as Record<string, CollectibleAsset>;

export const OBSTACLES_BY_ID = Object.fromEntries(
  OBSTACLES.map((o) => [o.id, o])
) as Record<string, ObstacleAsset>;

export const ENVIRONMENT_BY_ID = Object.fromEntries(
  ENVIRONMENT.map((e) => [e.id, e])
) as Record<string, EnvironmentAsset>;

export function isObstacleAsset(id: string): id is ObstacleAsset["id"] {
  return id in OBSTACLES_BY_ID;
}

export function isCollectibleAsset(id: string): id is CollectibleAsset["id"] {
  return id in COLLECTIBLES_BY_ID;
}

export function pickWeightedSpawn(): SpawnAssetId {
  const obstacleChance = 0.18;
  if (Math.random() < obstacleChance) {
    return pickWeighted(OBSTACLES).id;
  }
  return pickWeighted(COLLECTIBLES).id;
}

function pickWeighted<T extends { spawnWeight: number; id: string }>(items: T[]): T {
  const total = items.reduce((s, i) => s + i.spawnWeight, 0);
  let roll = Math.random() * total;
  for (const item of items) {
    roll -= item.spawnWeight;
    if (roll <= 0) return item;
  }
  return items[items.length - 1]!;
}

export function pickWeightedEnvironment(): EnvironmentAsset {
  return pickWeighted(ENVIRONMENT);
}

/** Todos os paths únicos para preload */
export function getAllModelPaths(): string[] {
  const paths = new Set<string>();
  for (const c of CHARACTERS) paths.add(c.path);
  for (const b of BOARDS) paths.add(b.path);
  for (const c of COLLECTIBLES) paths.add(c.path);
  for (const o of OBSTACLES) paths.add(o.path);
  for (const e of ENVIRONMENT) paths.add(e.path);
  paths.add(SCENERY_BACKDROP.path);
  return [...paths];
}

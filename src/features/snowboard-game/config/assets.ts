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
  /** Corrida usa clips do GLB (Idle/Run/Jump) em vez de pose ski procedural. */
  clipGameplay?: boolean;
  /** Intro da loja usa clip Run (chegada militar) em vez de Walk. */
  introRun?: boolean;
  /** Textura PBR aplicada nos meshes do personagem (ex.: camuflagem). */
  skinTexture?: string;
  /** Rig dos riders gerados no Blender: pose procedural (lib/riderRig) e stance de lado. */
  rig?: "infoplay";
  /** Itens descobertos na Coleção para liberar (0/undefined = livre). */
  desbloqueio?: number;
  /** Cor de destaque na loja */
  cor?: string;
}

export interface BoardAsset {
  id: string;
  name: string;
  /** Linha secundária sob o nome (estilo “Prancha Subway / Classic”) */
  subtitle: string;
  color: string;
  description: string;
  path: string;
  transform: ModelTransform;
  /** Offset da prancha em relação ao personagem */
  boardOffset: [number, number, number];
  /** Habilidade de vitrine (UI da loja) */
  ability?: string;
  badge?: "gift" | "event" | "timed" | "new";
  /** 0 = gratuita / já desbloqueada */
  priceMoedas: number;
  /** Miniatura 2D opcional */
  thumbUrl?: string;
  /** Mantém materiais/texturas PBR originais (sem tint da cor da loja) */
  preservePbr?: boolean;
  /** Ajuste fino pés↔deck (somado ao deckY medido) */
  riderDeckNudge?: number;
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
  /** 1 = altura padrão (RIDER_TARGET_HEIGHT). Só use ≠1 para variação intencional. */
  scale: 1,
  rotation: [0, Math.PI, 0],
  position: [0, 0, 0],
};

/** Rider de lado: rosto pro lado da prancha, nariz à esquerda (stance regular). */
const RIDER_TRANSFORM: ModelTransform = { scale: 1, rotation: [0, Math.PI / 2, 0], position: [0, 0, 0] };

export const CHARACTERS: CharacterAsset[] = [
  // Personagem do usuário (FBX) com esqueleto de scripts/rig_personagem_blender.py
  { id: "rider-explorador", name: "Explorador", skin: "Jaqueta de Montanha", description: "Capacete, óculos e mochila: pronto para qualquer descida.", path: "/models/characters/rider-explorador.glb", transform: RIDER_TRANSFORM, rig: "infoplay", cor: "#8a5a3c" },
  // Riders low-poly gerados por scripts/gen_riders_blender.py (de lado na prancha)
  { id: "rider-byte", name: "Byte", skin: "Robô de Entrada", description: "Robô que lê teclado, mouse e webcam de longe.", path: "/models/characters/rider-byte.glb", transform: RIDER_TRANSFORM, rig: "infoplay", cor: "#06b6d4" },
  { id: "rider-pixel", name: "Pixel", skin: "Capacete Neon", description: "Curvas rápidas, olho nos periféricos.", path: "/models/characters/rider-pixel.glb", transform: RIDER_TRANSFORM, rig: "infoplay", cor: "#f97316" },
  { id: "rider-hacker", name: "Hacker", skin: "Moletom + Fone", description: "Desvia de armadilha sem pensar.", path: "/models/characters/rider-hacker.glb", transform: RIDER_TRANSFORM, rig: "infoplay", cor: "#8b5cf6", desbloqueio: 6 },
  { id: "rider-nuvem", name: "Nuvem", skin: "Jaqueta Fofa", description: "Guarda tudo na nuvem — e na memória.", path: "/models/characters/rider-nuvem.glb", transform: RIDER_TRANSFORM, rig: "infoplay", cor: "#60a5fa", desbloqueio: 12 },
  { id: "rider-chip", name: "Chip", skin: "Boné ao Contrário", description: "Processa a pista na velocidade da luz.", path: "/models/characters/rider-chip.glb", transform: RIDER_TRANSFORM, rig: "infoplay", cor: "#22c55e", desbloqueio: 18 },
  { id: "rider-luna", name: "Luna", skin: "Protetor de Orelha", description: "Navega por todos os navegadores.", path: "/models/characters/rider-luna.glb", transform: RIDER_TRANSFORM, rig: "infoplay", cor: "#ec4899", desbloqueio: 24 },
  {
    id: "penguin",
    name: "Pingüim Dev",
    skin: "Arctic Coder",
    description: "Equilibrado — ideal para iniciantes.",
    path: "/models/characters/penguin.glb",
    /** Mesh rígido (sem skin/ossos): braços não são poseáveis até trocar o GLB. */
    transform: DEFAULT_CHAR_TRANSFORM,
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
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "snowman",
    name: "Boneco de Neve",
    skin: "Frostbyte",
    description: "Resistente ao gelo extremo.",
    path: "/models/characters/snowman.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "santa",
    name: "Santa Data",
    skin: "Holiday Hack",
    description: "Entrega periféricos em alta velocidade.",
    path: "/models/characters/santa.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "gnome",
    name: "Gnomo",
    skin: "Kernel Dwarf",
    description: "Baixo centro de gravidade.",
    path: "/models/characters/gnome.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "skeleton",
    name: "Esqueleto",
    skin: "Debug Mode",
    description: "Modo hardcore desbloqueado.",
    path: "/models/characters/skeleton.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "orangutan",
    name: "Orangotango",
    skin: "Chaos Monkey",
    description: "Imprevisível e divertido.",
    path: "/models/characters/orangutan.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "personagem-marrom",
    name: "Personagem Marrom",
    skin: "Custom Import",
    description: "Modelo importado — mesh rígido na neve.",
    path: "/models/characters/personagem-marrom.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
  },
  {
    id: "boneco-teste",
    name: "Boneco Teste",
    skin: "Camuflagem Exército",
    description: "Soldado com esqueleto, intro em corrida e textura militar.",
    path: "/models/characters/boneco-teste.glb",
    transform: DEFAULT_CHAR_TRANSFORM,
    clipGameplay: true,
    introRun: true,
    skinTexture: "/models/characters/textures/army-camo.png",
  },
];

const SURF_XF: ModelTransform = {
  /** Fit automático em BOARD_TARGET_LENGTH; scale=1 = mesmo tamanho. */
  scale: 1,
  rotation: [Math.PI / 2, 0, Math.PI / 2],
  position: [0, 0, 0],
};

const SKATE_XF: ModelTransform = {
  scale: 1,
  /** Kenney Mini Skate já vem deitado (Y fino, Z longo). */
  rotation: [0, 0, 0],
  position: [0, 0, 0],
};

const SLED_XF: ModelTransform = {
  scale: 1,
  /** Kenney Holiday sled já vem deitado. */
  rotation: [0, 0, 0],
  position: [0, 0, 0],
};

const SURF = "/models/boards/classic-surf.glb";
const PBR_BASIC = "/models/boards/base-basic-pbr.glb";
const SKATE = "/models/boards/kenney-skateboard.glb";
const SLED = "/models/boards/kenney-sled.glb";
const SKATE_THUMB = "/models/boards/thumbs/kenney-skateboard.png";

const PBR_XF: ModelTransform = {
  scale: 1,
  /** GLB vem em pé (eixo Y longo) — deitar para o deck no chão */
  rotation: [Math.PI / 2, 0, 0],
  position: [0, 0, 0],
};

export const BOARDS: BoardAsset[] = [
  {
    id: "base-pbr-pro",
    name: "Pro PBR Deck",
    subtitle: "Meshy Basic / Gelo",
    color: "#38bdf8",
    description: "Prancha PBR realista — deslize no gelo.",
    path: PBR_BASIC,
    transform: PBR_XF,
    boardOffset: [0, 0, 0],
    preservePbr: true,
    riderDeckNudge: 0,
    ability: "Gelo",
    priceMoedas: 0,
    badge: "new",
  },
  {
    id: "classic-cyan",
    name: "Infoway Cyan",
    subtitle: "Prancha INFO ICE / Classic",
    color: "#06b6d4",
    description: "Prancha oficial — fluxo estável.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Estável",
    priceMoedas: 0,
    badge: "gift",
  },
  {
    id: "neon-pink",
    name: "Neon Pink",
    subtitle: "Arcade Retro / Glow",
    color: "#ec4899",
    description: "Estilo arcade retro.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Combo+",
    priceMoedas: 0,
  },
  {
    id: "volt-yellow",
    name: "Volt Yellow",
    subtitle: "Boost Visual / Speed",
    color: "#eab308",
    description: "Boost visual de velocidade.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Velocidade",
    priceMoedas: 0,
    badge: "timed",
  },
  {
    id: "midnight",
    name: "Midnight",
    subtitle: "Stealth Run / Night",
    color: "#6366f1",
    description: "Stealth run na montanha.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Stealth",
    priceMoedas: 0,
  },
  {
    id: "ember-orange",
    name: "Ember Trail",
    subtitle: "Freeride / Heat",
    color: "#f97316",
    description: "Trilha quente na neve fria.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Agressiva",
    priceMoedas: 0,
    badge: "new",
  },
  {
    id: "glacier-white",
    name: "Glacier",
    subtitle: "Powder / Alpine",
    color: "#f8fafc",
    description: "Deck claro para neve profunda.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Powder",
    priceMoedas: 0,
  },
  {
    id: "toxic-lime",
    name: "Toxic Lime",
    subtitle: "Hackathon / Neon",
    color: "#84cc16",
    description: "Brilho limão — destaque no ranking.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Score+",
    priceMoedas: 0,
    badge: "event",
  },
  {
    id: "ruby-red",
    name: "Ruby Edge",
    subtitle: "Race / Edge",
    color: "#ef4444",
    description: "Cantos afiados para gates.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Race",
    priceMoedas: 0,
  },
  {
    id: "skate-street",
    name: "Street Deck",
    subtitle: "Kenney Mini Skate / Street",
    color: "#38bdf8",
    description: "Shape de skate (CC0 Kenney) — street vibes na neve.",
    path: SKATE,
    transform: SKATE_XF,
    boardOffset: [0, 0, 0],
    ability: "Flip fácil",
    priceMoedas: 0,
    badge: "gift",
    thumbUrl: SKATE_THUMB,
  },
  {
    id: "skate-magma",
    name: "Magma Deck",
    subtitle: "Kenney Mini Skate / Magma",
    color: "#dc2626",
    description: "Deck quente para manobras.",
    path: SKATE,
    transform: SKATE_XF,
    boardOffset: [0, 0, 0],
    ability: "Spin+",
    priceMoedas: 0,
    badge: "timed",
    thumbUrl: SKATE_THUMB,
  },
  {
    id: "skate-mint",
    name: "Mint Deck",
    subtitle: "Kenney Mini Skate / Mint",
    color: "#2dd4bf",
    description: "Frescor urbano no resort.",
    path: SKATE,
    transform: SKATE_XF,
    boardOffset: [0, 0, 0],
    ability: "Controle",
    priceMoedas: 0,
    thumbUrl: SKATE_THUMB,
  },
  {
    id: "skate-grape",
    name: "Grape Deck",
    subtitle: "Kenney Mini Skate / Grape",
    color: "#a855f7",
    description: "Roxo arcade para grind.",
    path: SKATE,
    transform: SKATE_XF,
    boardOffset: [0, 0, 0],
    ability: "Grind",
    priceMoedas: 0,
    badge: "event",
    thumbUrl: SKATE_THUMB,
  },
  {
    id: "sled-data",
    name: "Data Sled",
    subtitle: "Kenney Holiday / Trenó",
    color: "#b45309",
    description: "Trenó CC0 — descida divertida e estável.",
    path: SLED,
    transform: SLED_XF,
    boardOffset: [0, 0, 0],
    ability: "Estável+",
    priceMoedas: 0,
    badge: "gift",
  },
  {
    id: "sled-frost",
    name: "Frost Sled",
    subtitle: "Kenney Holiday / Frost",
    color: "#7dd3fc",
    description: "Trenó gelado — estilo especial.",
    path: SLED,
    transform: SLED_XF,
    boardOffset: [0, 0, 0],
    ability: "Especial",
    priceMoedas: 0,
    badge: "new",
  },
  {
    id: "ocean-blue",
    name: "Ocean Blue",
    subtitle: "Classic Surf / Ocean",
    color: "#2563eb",
    description: "Azul oceano — linha limpa.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Fluxo",
    priceMoedas: 0,
  },
  {
    id: "carbon-black",
    name: "Carbon Black",
    subtitle: "Pro Series / Carbon",
    color: "#1e293b",
    description: "Deck escuro estilo pro.",
    path: SURF,
    transform: SURF_XF,
    boardOffset: [0, 0, 0.05],
    ability: "Pro",
    priceMoedas: 0,
    badge: "timed",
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

/** Kits Glacier Mountains (Blender) — décor leve nas laterais. */
export const GLACIER_KIT = {
  pineTall: {
    path: "/models/environment/glacier/pine-tall.glb",
    transform: { scale: 1.6 },
  },
  pineMed: {
    path: "/models/environment/glacier/pine-med.glb",
    transform: { scale: 1.45 },
  },
  pineShort: {
    path: "/models/environment/glacier/pine-short.glb",
    transform: { scale: 1.3 },
  },
  cliffA: {
    path: "/models/environment/glacier/cliff-a.glb",
    transform: { scale: 1.8 },
  },
  cliffB: {
    path: "/models/environment/glacier/cliff-b.glb",
    transform: { scale: 2.0 },
  },
  iceWall: {
    path: "/models/environment/glacier/ice-wall.glb",
    transform: { scale: 1.5 },
  },
  iceFloe: {
    path: "/models/environment/glacier/ice-floe.glb",
    transform: { scale: 1.4 },
  },
  peakA: {
    path: "/models/environment/glacier/peak-a.glb",
    transform: { scale: 2.4 },
  },
  peakB: {
    path: "/models/environment/glacier/peak-b.glb",
    transform: { scale: 2.1 },
  },
  rockA: {
    path: "/models/environment/glacier/rock-a.glb",
    transform: { scale: 1.5 },
  },
  rockB: {
    path: "/models/environment/glacier/rock-b.glb",
    transform: { scale: 1.2 },
  },
  moundA: {
    path: "/models/environment/glacier/mound-a.glb",
    transform: { scale: 1.6 },
  },
  fenceWoodA: {
    path: "/models/environment/glacier/fence-wood-a.glb",
    transform: { scale: 1.35 },
  },
  fenceWoodB: {
    path: "/models/environment/glacier/fence-wood-b.glb",
    transform: { scale: 1.25 },
  },
  poleOrange: {
    path: "/models/environment/glacier/pole-orange.glb",
    transform: { scale: 1.2 },
  },
  poleBlue: {
    path: "/models/environment/glacier/pole-blue.glb",
    transform: { scale: 1.2 },
  },
  safetyNet: {
    path: "/models/environment/glacier/safety-net.glb",
    transform: { scale: 1.3 },
  },
  bushA: {
    path: "/models/environment/glacier/bush-a.glb",
    transform: { scale: 1.4 },
  },
  bushB: {
    path: "/models/environment/glacier/bush-b.glb",
    transform: { scale: 1.35 },
  },
  bushC: {
    path: "/models/environment/glacier/bush-c.glb",
    transform: { scale: 1.3 },
  },
} as const;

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

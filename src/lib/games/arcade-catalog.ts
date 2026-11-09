/** Catálogo da Área Diversão (arcade) — sem XP/Arena. */

const POKI_THUMB = (id: string, focal = "0.5x0.5") =>
  `https://img.poki.com/cdn-cgi/image/quality=78,width=204,height=204,fit=cover,g=${focal},f=auto/${id}`;

const POKI_CDN_LOGO = (hash: string, filename: string) =>
  `https://img.poki-cdn.com/cdn-cgi/image/q=78,scq=50,width=204,height=204,fit=cover,f=auto/${hash}/${filename}`;

const POKI = (slug: string) => `https://poki.com/br/g/${slug}`;

export type ArcadeGame = {
  id: string;
  nome: string;
  subtitle: string;
  url: string;
  accent: string;
  /** Capa opcional — sem thumb, card usa inicial colorida */
  thumbUrl?: string;
  /** Roda embutido no app (iframe). Ausente/false = nova aba. */
  embed?: boolean;
};

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    id: "deadrise-io",
    nome: "DeadRise.io",
    subtitle: "Sobreviva ao apocalipse zumbi",
    url: POKI("deadrise-io"),
    accent: "#dc2626",
    thumbUrl:
      "https://img.poki-cdn.com/cdn-cgi/image/q=78,scq=50,width=204,height=204,fit=cover,f=auto/b29a7fc9c00d1fa73d14505e1def53cf/deadrise-io-logo.png",
  },
  {
    id: "subway-surfers",
    nome: "Subway Surfers",
    subtitle: "Corra pelos trilhos",
    url: POKI("subway-surfers"),
    accent: "#f59e0b",
    thumbUrl: POKI_THUMB("d3356dfa9e6845d4e26f779fa405bb4e.jpeg"),
  },
  {
    id: "temple-run-2",
    nome: "Temple Run 2",
    subtitle: "Fuja da selva",
    url: POKI("temple-run-2"),
    accent: "#a16207",
    thumbUrl: POKI_THUMB("f4b3ac7fe25cad9bc028b33f7a407f28.png"),
  },
  {
    id: "moto-x3m",
    nome: "Moto X3M",
    subtitle: "Pista de acrobacias",
    url: POKI("moto-x3m"),
    accent: "#ef4444",
    thumbUrl: POKI_THUMB("2c6d5a46cdbceada277c870ce1c389ee.jpg"),
  },
  {
    id: "stickman-hook",
    nome: "Stickman Hook",
    subtitle: "Balanço e impulso",
    url: POKI("stickman-hook"),
    accent: "#0ea5e9",
    thumbUrl: POKI_THUMB("99e090d154caf30f3625df7e456d5984.png", "1x1"),
  },
  {
    id: "9-ball-pool",
    nome: "9 Ball Pool",
    subtitle: "Sinuca / bilhar",
    url: POKI("9-ball-pool"),
    accent: "#15803d",
    thumbUrl: POKI_CDN_LOGO(
      "a836d1d0b9723a0ef13c2967d3c23930",
      "9-ball-pool-logo.png"
    ),
  },
  {
    id: "8-ball-pool",
    nome: "8 Ball Pool",
    subtitle: "Sinuca online contra jogadores",
    url: "https://8ballpool.com/en/game",
    accent: "#166534",
    thumbUrl: "https://8ballpool.com/assets/pool/Game_Icon.png",
  },
  {
    id: "venge-io",
    nome: "Venge.io",
    subtitle: "FPS multijogador",
    url: "https://venge.io/",
    accent: "#7c3aed",
    thumbUrl: POKI_CDN_LOGO("a2ddd7d16a599f8f01b65a3bc453e698", "venge-io-logo.png"),
    embed: true,
  },
  {
    id: "ping-pong-go",
    nome: "Ping Pong Go!",
    subtitle: "Tênis de mesa arcade",
    url: POKI("ping-pong-go"),
    accent: "#22c55e",
    thumbUrl: POKI_CDN_LOGO(
      "c02dcbba0cc309d178806541248df443",
      "ping-pong-go-logo.png"
    ),
  },
  {
    id: "vectaria-io",
    nome: "Vectaria.io",
    subtitle: "Minecraft no browser",
    url: "https://vectaria.io/",
    accent: "#059669",
    thumbUrl: POKI_CDN_LOGO("260f3251a55c78a27fd15b9e4d675f88", "vectaria-io-logo.png"),
    embed: true,
  },
  {
    id: "bloxd-io",
    nome: "Bloxd.io",
    subtitle: "Mundo de blocos online",
    url: "https://bloxd.io/",
    accent: "#16a34a",
    thumbUrl: "https://bloxd.io/apple-touch-icon.png?v=2",
    embed: true,
  },
  {
    id: "monkey-mart",
    nome: "Monkey Mart",
    subtitle: "Gerencie sua lojinha",
    url: POKI("monkey-mart"),
    accent: "#eab308",
    thumbUrl: POKI_CDN_LOGO("93142510b4eb8a5b81fc264e31c00b88", "monkey-mart-logo.png"),
  },
  {
    id: "smash-karts",
    nome: "Smash Karts",
    subtitle: "Kart e batalha",
    url: "https://smashkarts.io/",
    accent: "#22c55e",
    thumbUrl: POKI_THUMB("320ab4c539b347d3da8f0b4dcb7bd648.png"),
    embed: true,
  },
  {
    id: "gold-digger-frvr",
    nome: "Gold Digger FRVR",
    subtitle: "Mine ouro no subsolo",
    url: "https://golddigger.frvr.com/",
    accent: "#ca8a04",
    thumbUrl: POKI_THUMB("ada621ee3a066ab12be8484017fd6297.png", "0.51x0.4"),
    embed: true,
  },
  {
    id: "soccer-skills-world-cup",
    nome: "Soccer Skills World Cup",
    subtitle: "Futebol arcade",
    url: POKI("soccer-skills-world-cup"),
    accent: "#16a34a",
    thumbUrl: POKI_CDN_LOGO(
      "1a9642e779cab413962255ea953d1155",
      "soccer-skills-world-cup-logo.png",
    ),
  },
  {
    id: "master-chess",
    nome: "Master Chess",
    subtitle: "Xadrez online",
    url: POKI("master-chess"),
    accent: "#57534e",
    thumbUrl: POKI_CDN_LOGO("505695b9-1b21-47fd-a8e1-93345afb57de", "master-chess-logo.png"),
  },
  {
    id: "brain-test",
    nome: "Brain Test",
    subtitle: "Quebra-cabeças maliciosos",
    url: POKI("brain-test-tricky-puzzles"),
    accent: "#ec4899",
    thumbUrl: POKI_CDN_LOGO(
      "f262d83ee394fcf98b378674e1430bfd",
      "brain-test-tricky-puzzles-logo.png",
    ),
  },
  {
    id: "crossy-road",
    nome: "Crossy Road",
    subtitle: "Atravesse sem ser atropelado",
    url: POKI("crossy-road"),
    accent: "#38bdf8",
    thumbUrl: POKI_CDN_LOGO("76fc1b000203faf71b77a75b10022142", "crossy-road-logo.png"),
  },
  {
    id: "narrow-one",
    nome: "Narrow.one",
    subtitle: "Arco e flecha 1v1",
    url: "https://narrow.one/",
    accent: "#f97316",
    thumbUrl: POKI_CDN_LOGO("e9f87aed2de11520ecac587ffa98627d", "narrow-one-logo.png"),
    embed: true,
  },
  {
    id: "tetris",
    nome: "Tetris",
    subtitle: "Clássico de blocos",
    url: "https://tetr.io/",
    accent: "#2563eb",
    thumbUrl:
      "https://www.datocms-assets.com/145957/1744284280-tetris-mobile.png?auto=format&fit=max&w=204",
  },
  {
    id: "level-devil",
    nome: "Level Devil",
    subtitle: "Plataforma traiçoeira",
    url: POKI("level-devil"),
    accent: "#ef4444",
    thumbUrl: POKI_CDN_LOGO("701e10b108ed7a0c68c738c46c9a705a", "level-devil-logo.png"),
  },
  {
    id: "wbwwb",
    nome: "We Become What We Behold",
    subtitle: "Jogo narrativo curto",
    url: "https://ncase.itch.io/wbwwb",
    accent: "#a855f7",
    thumbUrl: POKI_CDN_LOGO(
      "a0929e5428c5af2666c9eeb3a0441d4c",
      "we-become-what-we-behold-logo.png",
    ),
  },
  {
    id: "who-is",
    nome: "Who Is?",
    subtitle: "Enigmas e charadas",
    url: POKI("who-is"),
    accent: "#06b6d4",
    thumbUrl: POKI_CDN_LOGO("373740bfb89dd3e6c1fb96674148e806", "who-is-logo.png"),
  },
  {
    id: "slope",
    nome: "Slope",
    subtitle: "Desça sem parar",
    url: POKI("slopey"),
    accent: "#6366f1",
    thumbUrl: POKI_THUMB("ff14aa709a7fd96c88577e3d980bf982.png", "0.49x0.44"),
  },
  {
    id: "2048",
    nome: "2048",
    subtitle: "Una os números",
    url: POKI("2048"),
    accent: "#eab308",
    thumbUrl: POKI_THUMB("cb8c967c-4a78-4ffa-8506-cbac69746f4f.png"),
  },
  {
    id: "basketball-stars",
    nome: "Basketball Stars",
    subtitle: "Cestas 1x1",
    url: POKI("basketball-stars"),
    accent: "#f97316",
    thumbUrl: POKI_THUMB("bc02c9cdfc5b424ddf343b01edf791ce.png"),
  },
  {
    id: "rodeo-stampede",
    nome: "Rodeo Stampede",
    subtitle: "Domar animais no rodeio",
    url: POKI("rodeo-stampede-savannah"),
    accent: "#d97706",
    thumbUrl: POKI_CDN_LOGO(
      "fcf88a4f-9ec6-4a11-b83c-2df11d730590",
      "rodeo-stampede-savannah-logo.png",
    ),
  },
  {
    id: "drive-mad",
    nome: "Drive Mad",
    subtitle: "Física e obstáculos",
    url: POKI("drive-mad"),
    accent: "#84cc16",
    thumbUrl: POKI_CDN_LOGO("fb51b7a3920196f313f2d1b081a98e2e", "drive-mad-logo.png"),
  },
];

export function getArcadeGame(id: string): ArcadeGame | undefined {
  return ARCADE_GAMES.find((g) => g.id === id);
}

/** Abre o jogo fora do InfoPlay (não troca a Área Diversão por outro site). */
export function openArcadeExternal(url: string) {
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.click();
  }
}

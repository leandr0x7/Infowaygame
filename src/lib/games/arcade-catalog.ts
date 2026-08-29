/** Catálogo da Área Diversão (arcade) — sem XP/Arena. */

const POKI_THUMB = (id: string, focal = "0.5x0.5") =>
  `https://img.poki.com/cdn-cgi/image/quality=78,width=204,height=204,fit=cover,g=${focal},f=auto/${id}`;

export type ArcadeGame = {
  id: string;
  nome: string;
  subtitle: string;
  url: string;
  accent: string;
  /** Capa opcional — sem thumb, card usa inicial colorida */
  thumbUrl?: string;
  /** Roda embutido no app (iframe). Ausente/false = nova aba (Poki). */
  embed?: boolean;
};

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    id: "deadrise-io",
    nome: "DeadRise.io",
    subtitle: "Sobreviva ao apocalipse zumbi",
    url: "https://deadrise.io/",
    accent: "#dc2626",
    thumbUrl:
      "https://img.poki-cdn.com/cdn-cgi/image/q=78,scq=50,width=204,height=204,fit=cover,f=auto/b29a7fc9c00d1fa73d14505e1def53cf/deadrise-io-logo.png",
    embed: true,
  },
  {
    id: "subway-surfers",
    nome: "Subway Surfers",
    subtitle: "Corra pelos trilhos",
    url: "https://subwaysurfersgame.io/subway-surfers.embed",
    accent: "#f59e0b",
    thumbUrl: POKI_THUMB("d3356dfa9e6845d4e26f779fa405bb4e.jpeg"),
    embed: true,
  },
  {
    id: "temple-run-2",
    nome: "Temple Run 2",
    subtitle: "Fuja da selva",
    url: "https://html5.gamedistribution.com/rvvASAh3R2B437971716/",
    accent: "#a16207",
    thumbUrl: POKI_THUMB("f4b3ac7fe25cad9bc028b33f7a407f28.png"),
    embed: true,
  },
  {
    id: "moto-x3m",
    nome: "Moto X3M",
    subtitle: "Pista de acrobacias",
    url: "https://motox3m.co/moto-x3m.embed",
    accent: "#ef4444",
    thumbUrl: POKI_THUMB("2c6d5a46cdbceada277c870ce1c389ee.jpg"),
    embed: true,
  },
  {
    id: "stickman-hook",
    nome: "Stickman Hook",
    subtitle: "Balanço e impulso",
    url: "https://stickmanhook.org/stickman-hook.embed",
    accent: "#0ea5e9",
    thumbUrl: POKI_THUMB("99e090d154caf30f3625df7e456d5984.png", "1x1"),
    embed: true,
  },
  {
    id: "drive-mad",
    nome: "Drive Mad",
    subtitle: "Física e obstáculos",
    url: "https://drivemad.org/drive-mad.embed",
    accent: "#84cc16",
    embed: true,
  },
  {
    id: "venge-io",
    nome: "Venge.io",
    subtitle: "FPS multijogador",
    url: "https://venge.io/",
    accent: "#7c3aed",
    embed: true,
  },
  {
    id: "rodeo-stampede",
    nome: "Rodeo Stampede",
    subtitle: "Domar animais no rodeio",
    url: "https://html5.gamedistribution.com/f0449581177b4d32a9ba93fdd315d0b4/",
    accent: "#d97706",
    embed: true,
  },
  {
    id: "vectaria-io",
    nome: "Vectaria.io",
    subtitle: "Minecraft no browser",
    url: "https://vectaria.io/",
    accent: "#059669",
    embed: true,
  },
  {
    id: "monkey-mart",
    nome: "Monkey Mart",
    subtitle: "Gerencie sua lojinha",
    url: "https://monkeymart.org/monkey-mart.embed",
    accent: "#eab308",
    embed: true,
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
    embed: true,
  },
  {
    id: "soccer-skills-world-cup",
    nome: "Soccer Skills World Cup",
    subtitle: "Futebol arcade",
    url: "https://html5.gamedistribution.com/b16e8854ed244c03868ef6169c762d66/",
    accent: "#16a34a",
    embed: true,
  },
  {
    id: "master-chess",
    nome: "Master Chess",
    subtitle: "Xadrez online",
    url: "https://html5.gamedistribution.com/71239c0f99474e27b6f72fb6fa3df313/",
    accent: "#57534e",
    embed: true,
  },
  {
    id: "brain-test",
    nome: "Brain Test",
    subtitle: "Quebra-cabeças maliciosos",
    url: "https://html5.gamedistribution.com/d944e05734bc44bfb3152d19488344e2/",
    accent: "#ec4899",
    embed: true,
  },
  {
    id: "crossy-road",
    nome: "Crossy Road",
    subtitle: "Atravesse sem ser atropelado",
    url: "https://crossyroad.org/crossy-road.embed",
    accent: "#38bdf8",
    embed: true,
  },
  {
    id: "narrow-one",
    nome: "Narrow.one",
    subtitle: "Arco e flecha 1v1",
    url: "https://narrow.one/",
    accent: "#f97316",
    embed: true,
  },
  {
    id: "tetris",
    nome: "Tetris",
    subtitle: "Clássico de blocos",
    url: "https://tetris.com/games-content/play-tetris/content/index-mobile.php",
    accent: "#2563eb",
    embed: true,
  },
  {
    id: "level-devil",
    nome: "Level Devil",
    subtitle: "Plataforma traiçoeira",
    url: "https://leveldevil.org/level-devil.embed",
    accent: "#ef4444",
    embed: true,
  },
  {
    id: "wbwwb",
    nome: "We Become What We Behold",
    subtitle: "Jogo narrativo curto",
    url: "https://ncase.itch.io/wbwwb",
    accent: "#a855f7",
    embed: true,
  },
  {
    id: "who-is",
    nome: "Who Is?",
    subtitle: "Enigmas e charadas",
    url: "https://html5.gamedistribution.com/62c1dffaebe4462cbbf7aa5ef2db12f2/",
    accent: "#06b6d4",
    embed: true,
  },
  {
    id: "slope",
    nome: "Slope",
    subtitle: "Desça sem parar",
    url: "https://poki.com/br/g/slope",
    accent: "#6366f1",
    thumbUrl: POKI_THUMB("ff14aa709a7fd96c88577e3d980bf982.png", "0.49x0.44"),
  },
  {
    id: "2048",
    nome: "2048",
    subtitle: "Una os números",
    url: "https://poki.com/br/g/2048",
    accent: "#eab308",
    thumbUrl: POKI_THUMB("cb8c967c-4a78-4ffa-8506-cbac69746f4f.png"),
  },
  {
    id: "basketball-stars",
    nome: "Basketball Stars",
    subtitle: "Cestas 1x1",
    url: "https://poki.com/br/g/basketball-stars",
    accent: "#f97316",
    thumbUrl: POKI_THUMB("bc02c9cdfc5b424ddf343b01edf791ce.png"),
  },
];

export function getArcadeGame(id: string): ArcadeGame | undefined {
  return ARCADE_GAMES.find((g) => g.id === id);
}

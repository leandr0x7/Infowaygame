/** Catálogo da Área Diversão (arcade) — links Poki, sem XP/Arena. */

const POKI_THUMB = (id: string, focal = "0.5x0.5") =>
  `https://img.poki.com/cdn-cgi/image/quality=78,width=204,height=204,fit=cover,g=${focal},f=auto/${id}`;

export type ArcadeGame = {
  id: string;
  nome: string;
  subtitle: string;
  url: string;
  accent: string;
  /** Capa oficial (CDN Poki) */
  thumbUrl: string;
};

export const ARCADE_GAMES: ArcadeGame[] = [
  {
    id: "subway-surfers",
    nome: "Subway Surfers",
    subtitle: "Corra pelos trilhos",
    url: "https://poki.com/br/g/subway-surfers",
    accent: "#f59e0b",
    thumbUrl: POKI_THUMB("d3356dfa9e6845d4e26f779fa405bb4e.jpeg"),
  },
  {
    id: "temple-run-2",
    nome: "Temple Run 2",
    subtitle: "Fuja da selva",
    url: "https://poki.com/br/g/temple-run-2",
    accent: "#a16207",
    thumbUrl: POKI_THUMB("f4b3ac7fe25cad9bc028b33f7a407f28.png"),
  },
  {
    id: "moto-x3m",
    nome: "Moto X3M",
    subtitle: "Pista de acrobacias",
    url: "https://poki.com/br/g/moto-x3m",
    accent: "#ef4444",
    thumbUrl: POKI_THUMB("2c6d5a46cdbceada277c870ce1c389ee.jpg"),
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
    id: "smash-karts",
    nome: "Smash Karts",
    subtitle: "Kart e batalha",
    url: "https://poki.com/br/g/smash-karts",
    accent: "#22c55e",
    thumbUrl: POKI_THUMB("320ab4c539b347d3da8f0b4dcb7bd648.png"),
  },
  {
    id: "stickman-hook",
    nome: "Stickman Hook",
    subtitle: "Balanço e impulso",
    url: "https://poki.com/br/g/stickman-hook",
    accent: "#0ea5e9",
    thumbUrl: POKI_THUMB("99e090d154caf30f3625df7e456d5984.png", "1x1"),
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

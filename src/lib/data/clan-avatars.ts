/** Emblemas de clã — retratos pintados (PNG). SVGs antigos ficam em disco para clãs já salvos. */
export interface ClanAvatarPreset {
  id: string;
  label: string;
  url: string;
  group: "criaturas" | "emblemas";
}

const portrait = (file: string) => `/clans/clan-real-${file}.png`;

export const CLAN_AVATAR_PRESETS: ClanAvatarPreset[] = [
  { id: "real-leao", label: "Leão", url: portrait("leao"), group: "criaturas" },
  { id: "real-morcego", label: "Morcego", url: portrait("morcego"), group: "criaturas" },
  { id: "real-dragao", label: "Dragão", url: portrait("dragao"), group: "criaturas" },
  { id: "real-lobo", label: "Lobo", url: portrait("lobo"), group: "criaturas" },
  { id: "real-urso", label: "Urso", url: portrait("urso"), group: "criaturas" },
  { id: "real-tigre", label: "Tigre", url: portrait("tigre"), group: "criaturas" },
  { id: "real-pantera", label: "Pantera", url: portrait("pantera"), group: "criaturas" },
  { id: "real-raposa", label: "Raposa", url: portrait("raposa"), group: "criaturas" },
  { id: "real-touro", label: "Touro", url: portrait("touro"), group: "criaturas" },
  { id: "real-aguia", label: "Águia", url: portrait("aguia"), group: "criaturas" },
  { id: "real-corvo", label: "Corvo", url: portrait("corvo"), group: "criaturas" },
  { id: "real-coruja", label: "Coruja", url: portrait("coruja"), group: "criaturas" },
  { id: "real-fenix", label: "Fênix", url: portrait("fenix"), group: "criaturas" },
  { id: "real-grifo", label: "Grifo", url: portrait("grifo"), group: "criaturas" },
  { id: "real-hidra", label: "Hidra", url: portrait("hidra"), group: "criaturas" },
  { id: "real-kraken", label: "Kraken", url: portrait("kraken"), group: "criaturas" },
  { id: "real-serpente", label: "Serpente", url: portrait("serpente"), group: "criaturas" },
  { id: "real-escorpiao", label: "Escorpião", url: portrait("escorpiao"), group: "criaturas" },

  { id: "real-escudo-rubi", label: "Escudo rubi", url: portrait("escudo-rubi"), group: "emblemas" },
  { id: "real-escudo-ouro", label: "Escudo ouro", url: portrait("escudo-ouro"), group: "emblemas" },
  { id: "real-escudo-esmeralda", label: "Escudo verde", url: portrait("escudo-esmeralda"), group: "emblemas" },
  { id: "real-escudo-safira", label: "Escudo azul", url: portrait("escudo-safira"), group: "emblemas" },
  { id: "real-espadas", label: "Espadas", url: portrait("espadas"), group: "emblemas" },
  { id: "real-elmo", label: "Elmo", url: portrait("elmo"), group: "emblemas" },
  { id: "real-espartano", label: "Espartano", url: portrait("espartano"), group: "emblemas" },
  { id: "real-coroa", label: "Coroa", url: portrait("coroa"), group: "emblemas" },
  { id: "real-caveira", label: "Caveira", url: portrait("caveira"), group: "emblemas" },
  { id: "real-olho", label: "Olho", url: portrait("olho"), group: "emblemas" },
  { id: "real-garras", label: "Garras", url: portrait("garras"), group: "emblemas" },
  { id: "real-chifres", label: "Chifres", url: portrait("chifres"), group: "emblemas" },
  { id: "real-asa", label: "Asa", url: portrait("asa"), group: "emblemas" },
  { id: "real-machado", label: "Machado", url: portrait("machado"), group: "emblemas" },
  { id: "real-martelo", label: "Martelo", url: portrait("martelo"), group: "emblemas" },
  { id: "real-adaga", label: "Adaga", url: portrait("adaga"), group: "emblemas" },
  { id: "real-lanca", label: "Lança", url: portrait("lanca"), group: "emblemas" },
  { id: "real-arco", label: "Arco", url: portrait("arco"), group: "emblemas" },
  { id: "real-tridente", label: "Tridente", url: portrait("tridente"), group: "emblemas" },
  { id: "real-tocha", label: "Tocha", url: portrait("tocha"), group: "emblemas" },
  { id: "real-berrante", label: "Berrante", url: portrait("berrante"), group: "emblemas" },
  { id: "real-torre", label: "Torre", url: portrait("torre"), group: "emblemas" },
  { id: "real-estandarte", label: "Estandarte", url: portrait("estandarte"), group: "emblemas" },
  { id: "real-navio", label: "Navio", url: portrait("navio"), group: "emblemas" },
  { id: "real-ancora", label: "Âncora", url: portrait("ancora"), group: "emblemas" },
  { id: "real-montanha", label: "Montanha", url: portrait("montanha"), group: "emblemas" },
  { id: "real-vulcao", label: "Vulcão", url: portrait("vulcao"), group: "emblemas" },
  { id: "real-onda", label: "Onda", url: portrait("onda"), group: "emblemas" },
  { id: "real-gelo", label: "Gelo", url: portrait("gelo"), group: "emblemas" },
  { id: "real-sol", label: "Sol", url: portrait("sol"), group: "emblemas" },
  { id: "real-lua", label: "Lua", url: portrait("lua"), group: "emblemas" },
  { id: "real-estrela", label: "Estrela", url: portrait("estrela"), group: "emblemas" },
  { id: "real-raio", label: "Raio", url: portrait("raio"), group: "emblemas" },
  { id: "real-runa", label: "Runa", url: portrait("runa"), group: "emblemas" },
  { id: "real-grimorio", label: "Grimório", url: portrait("grimorio"), group: "emblemas" },
  { id: "real-diamante", label: "Diamante", url: portrait("diamante"), group: "emblemas" },
];

export const DEFAULT_CLAN_AVATAR = CLAN_AVATAR_PRESETS[0]!.url;

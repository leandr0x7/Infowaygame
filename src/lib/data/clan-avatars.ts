/** Emblemas curados para clãs (DiceBear). */
export interface ClanAvatarPreset {
  id: string;
  label: string;
  url: string;
}

const d = (style: string, seed: string) =>
  `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}`;

export const CLAN_AVATAR_PRESETS: ClanAvatarPreset[] = [
  { id: "shield-1", label: "Escudo", url: d("icons", "clan-shield-1") },
  { id: "shield-2", label: "Bravo", url: d("icons", "clan-shield-2") },
  { id: "shield-3", label: "Lobo", url: d("icons", "clan-shield-3") },
  { id: "shield-4", label: "Águia", url: d("icons", "clan-shield-4") },
  { id: "shield-5", label: "Dragão", url: d("icons", "clan-shield-5") },
  { id: "shield-6", label: "Raio", url: d("icons", "clan-shield-6") },
  { id: "bot-1", label: "Robô", url: d("bottts", "clan-bot-1") },
  { id: "bot-2", label: "Máquina", url: d("bottts", "clan-bot-2") },
  { id: "ident-1", label: "Hex", url: d("identicon", "clan-hex-1") },
  { id: "ident-2", label: "Pixel", url: d("identicon", "clan-pixel-2") },
  { id: "fun-1", label: "Fogo", url: d("fun-emoji", "clan-fire-1") },
  { id: "fun-2", label: "Troféu", url: d("fun-emoji", "clan-trophy-2") },
];

export const DEFAULT_CLAN_AVATAR = CLAN_AVATAR_PRESETS[0]!.url;

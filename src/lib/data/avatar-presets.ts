/** Avatares curados (DiceBear + estilos cartoon) — URLs estáveis para profiles.avatar_url */
export interface AvatarPreset {
  id: string;
  label: string;
  url: string;
}

const d = (style: string, seed: string) =>
  `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}`;

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: "adv-1", label: "Aventureiro", url: d("adventurer", "infoway-1") },
  { id: "adv-2", label: "Explorador", url: d("adventurer", "infoway-2") },
  { id: "adv-3", label: "Guerreiro", url: d("adventurer", "infoway-3") },
  { id: "adv-4", label: "Mago", url: d("adventurer", "infoway-4") },
  { id: "adv-5", label: "Ninja", url: d("adventurer", "infoway-5") },
  { id: "adv-6", label: "Herói", url: d("adventurer", "infoway-6") },
  { id: "lor-1", label: "Estrela", url: d("lorelei", "star-1") },
  { id: "lor-2", label: "Lua", url: d("lorelei", "moon-2") },
  { id: "lor-3", label: "Sol", url: d("lorelei", "sun-3") },
  { id: "lor-4", label: "Flor", url: d("lorelei", "flower-4") },
  { id: "lor-5", label: "Rosa", url: d("lorelei", "rose-5") },
  { id: "lor-6", label: "Cristal", url: d("lorelei", "crystal-6") },
  { id: "fun-1", label: "Feliz", url: d("fun-emoji", "happy-1") },
  { id: "fun-2", label: "Cool", url: d("fun-emoji", "cool-2") },
  { id: "fun-3", label: "Fogo", url: d("fun-emoji", "fire-3") },
  { id: "fun-4", label: "Raio", url: d("fun-emoji", "bolt-4") },
  { id: "fun-5", label: "Gamer", url: d("fun-emoji", "game-5") },
  { id: "fun-6", label: "Troféu", url: d("fun-emoji", "trophy-6") },
  { id: "bs-1", label: "Sorriso", url: d("big-smile", "smile-1") },
  { id: "bs-2", label: "Alegre", url: d("big-smile", "joy-2") },
  { id: "bs-3", label: "Zen", url: d("big-smile", "zen-3") },
  { id: "bs-4", label: "Pro", url: d("big-smile", "pro-4") },
  { id: "av-1", label: "Avatar 1", url: d("avataaars", "movie-1") },
  { id: "av-2", label: "Avatar 2", url: d("avataaars", "movie-2") },
  { id: "av-3", label: "Avatar 3", url: d("avataaars", "series-3") },
  { id: "av-4", label: "Avatar 4", url: d("avataaars", "series-4") },
  { id: "av-5", label: "Avatar 5", url: d("avataaars", "cartoon-5") },
  { id: "av-6", label: "Avatar 6", url: d("avataaars", "cartoon-6") },
  { id: "bot-1", label: "Robô", url: d("bottts", "robo-1") },
  { id: "bot-2", label: "Droid", url: d("bottts", "robo-2") },
  { id: "bot-3", label: "Cyborg", url: d("bottts", "robo-3") },
  { id: "pix-1", label: "Pixel", url: d("pixel-art", "pixel-1") },
  { id: "pix-2", label: "Retro", url: d("pixel-art", "pixel-2") },
  { id: "pix-3", label: "8-bit", url: d("pixel-art", "pixel-3") },
  { id: "mic-1", label: "Mickey", url: d("micah", "micah-1") },
  { id: "mic-2", label: "Mica", url: d("micah", "micah-2") },
  { id: "mic-3", label: "Mike", url: d("micah", "micah-3") },
  { id: "not-1", label: "Notion", url: d("notionists", "note-1") },
  { id: "not-2", label: "Sketch", url: d("notionists", "note-2") },
  { id: "cro-1", label: "Crood", url: d("croodles", "crood-1") },
  { id: "cro-2", label: "Doodle", url: d("croodles", "crood-2") },
  { id: "th-1", label: "Thumb", url: d("thumbs", "thumb-1") },
  { id: "th-2", label: "Like", url: d("thumbs", "thumb-2") },
];

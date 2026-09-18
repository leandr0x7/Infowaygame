"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Check, Pencil } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_PRESETS } from "@/lib/data/avatar-presets";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { Button } from "@/components/ui/Button";

import { Card } from "@/components/ui/Card";

interface AvatarPickerProps {
  currentUrl: string | null;
  onSaved: (url: string) => void;
}

type CategoryId = "anime" | "cartoons" | "series" | "games" | "classic";

interface FranchiseChar {
  id: string;
  name: string;
  url: string;
}

interface FranchiseDef {
  id: string;
  label: string;
  accent: string;
  activeClass: string;
  checkClass: string;
}

const ANIME_FRANCHISES: FranchiseDef[] = [
  {
    id: "naruto",
    label: "Naruto",
    accent: "orange",
    activeClass: "border-orange-400 ring-2 ring-orange-400/40 bg-orange-500/10",
    checkClass: "bg-orange-500/30",
  },
  {
    id: "attack-on-titan",
    label: "Attack on Titan",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
  },
  {
    id: "jujutsu-kaisen",
    label: "Jujutsu Kaisen",
    accent: "indigo",
    activeClass: "border-indigo-400 ring-2 ring-indigo-400/40 bg-indigo-500/10",
    checkClass: "bg-indigo-500/30",
  },
  {
    id: "blue-lock",
    label: "Blue Lock",
    accent: "sky",
    activeClass: "border-sky-400 ring-2 ring-sky-400/40 bg-sky-500/10",
    checkClass: "bg-sky-500/30",
  },
  {
    id: "bleach",
    label: "Bleach",
    accent: "orange",
    activeClass: "border-orange-400 ring-2 ring-orange-400/40 bg-orange-500/10",
    checkClass: "bg-orange-500/30",
  },
  {
    id: "one-piece",
    label: "One Piece",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
  },
  {
    id: "tokyo-revengers",
    label: "Tokyo Revengers",
    accent: "rose",
    activeClass: "border-rose-400 ring-2 ring-rose-400/40 bg-rose-500/10",
    checkClass: "bg-rose-500/30",
  },
  {
    id: "demon-slayer",
    label: "Demon Slayer",
    accent: "emerald",
    activeClass: "border-emerald-400 ring-2 ring-emerald-400/40 bg-emerald-500/10",
    checkClass: "bg-emerald-500/30",
  },
  {
    id: "mushoku-tensei",
    label: "Mushoku Tensei",
    accent: "cyan",
    activeClass: "border-cyan-400 ring-2 ring-cyan-400/40 bg-cyan-500/10",
    checkClass: "bg-cyan-500/30",
  },
  {
    id: "seirei-gensouki",
    label: "Seirei Gensouki",
    accent: "violet",
    activeClass: "border-violet-400 ring-2 ring-violet-400/40 bg-violet-500/10",
    checkClass: "bg-violet-500/30",
  },
  {
    id: "seven-deadly-sins",
    label: "Nanatsu no Taizai",
    accent: "amber",
    activeClass: "border-amber-400 ring-2 ring-amber-400/40 bg-amber-500/10",
    checkClass: "bg-amber-500/30",
  },
  {
    id: "my-hero-academia",
    label: "My Hero Academia",
    accent: "green",
    activeClass: "border-green-400 ring-2 ring-green-400/40 bg-green-500/10",
    checkClass: "bg-green-500/30",
  },
];

const CARTOON_FRANCHISES: FranchiseDef[] = [
  {
    id: "teen-titans",
    label: "Jovens Titãs",
    accent: "purple",
    activeClass: "border-purple-400 ring-2 ring-purple-400/40 bg-purple-500/10",
    checkClass: "bg-purple-500/30",
  },
  {
    id: "adventure-time",
    label: "Hora da Aventura",
    accent: "yellow",
    activeClass: "border-yellow-400 ring-2 ring-yellow-400/40 bg-yellow-500/10",
    checkClass: "bg-yellow-500/30",
  },
  {
    id: "coraline",
    label: "Coraline",
    accent: "fuchsia",
    activeClass: "border-fuchsia-400 ring-2 ring-fuchsia-400/40 bg-fuchsia-500/10",
    checkClass: "bg-fuchsia-500/30",
  },
];

const SERIES_FRANCHISES: FranchiseDef[] = [
  {
    id: "avengers",
    label: "Vingadores",
    accent: "blue",
    activeClass: "border-blue-400 ring-2 ring-blue-400/40 bg-blue-500/10",
    checkClass: "bg-blue-500/30",
  },
  {
    id: "spider-man",
    label: "Homem-Aranha",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
  },
  {
    id: "spider-verse",
    label: "Spider-Verse",
    accent: "rose",
    activeClass: "border-rose-400 ring-2 ring-rose-400/40 bg-rose-500/10",
    checkClass: "bg-rose-500/30",
  },
  {
    id: "fantastic-four",
    label: "Quarteto Fantástico",
    accent: "blue",
    activeClass: "border-blue-400 ring-2 ring-blue-400/40 bg-blue-500/10",
    checkClass: "bg-blue-500/30",
  },
  {
    id: "teen-wolf",
    label: "Teen Wolf",
    accent: "lime",
    activeClass: "border-lime-400 ring-2 ring-lime-400/40 bg-lime-500/10",
    checkClass: "bg-lime-500/30",
  },
  {
    id: "mentalist",
    label: "O Mentalista",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
  },
  {
    id: "harry-potter",
    label: "Harry Potter",
    accent: "amber",
    activeClass: "border-amber-400 ring-2 ring-amber-400/40 bg-amber-500/10",
    checkClass: "bg-amber-500/30",
  },
  {
    id: "percy-jackson",
    label: "Percy Jackson",
    accent: "cyan",
    activeClass: "border-cyan-400 ring-2 ring-cyan-400/40 bg-cyan-500/10",
    checkClass: "bg-cyan-500/30",
  },
  {
    id: "icarly",
    label: "iCarly",
    accent: "pink",
    activeClass: "border-pink-400 ring-2 ring-pink-400/40 bg-pink-500/10",
    checkClass: "bg-pink-500/30",
  },
  {
    id: "thundermans",
    label: "The Thundermans",
    accent: "yellow",
    activeClass: "border-yellow-400 ring-2 ring-yellow-400/40 bg-yellow-500/10",
    checkClass: "bg-yellow-500/30",
  },
  {
    id: "henry-danger",
    label: "Henry Danger",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
  },
  {
    id: "addams-family",
    label: "Família Addams",
    accent: "violet",
    activeClass: "border-violet-400 ring-2 ring-violet-400/40 bg-violet-500/10",
    checkClass: "bg-violet-500/30",
  },
];

const GAMES_FRANCHISES: FranchiseDef[] = [
  {
    id: "fnaf",
    label: "FNAF",
    accent: "yellow",
    activeClass: "border-yellow-400 ring-2 ring-yellow-400/40 bg-yellow-500/10",
    checkClass: "bg-yellow-500/30",
  },
];

const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: "anime", label: "Anime" },
  { id: "cartoons", label: "Desenhos" },
  { id: "series", label: "Séries / Filmes" },
  { id: "games", label: "Games" },
  { id: "classic", label: "Estilos" },
];

function franchisesFor(category: CategoryId): FranchiseDef[] {
  if (category === "anime") return ANIME_FRANCHISES;
  if (category === "cartoons") return CARTOON_FRANCHISES;
  if (category === "series") return SERIES_FRANCHISES;
  if (category === "games") return GAMES_FRANCHISES;
  return [];
}

const FRANCHISE_LOADERS: Record<
  string,
  () => Promise<FranchiseChar[]>
> = {
  naruto: () => import("naruto-avatars").then((m) => m.NARUTO_AVATARS),
  "attack-on-titan": () =>
    import("attack-on-titan-avatars").then((m) => m.ATTACK_ON_TITAN_AVATARS),
  "jujutsu-kaisen": () =>
    import("jujutsu-kaisen-avatars").then((m) => m.JUJUTSU_KAISEN_AVATARS),
  "blue-lock": () =>
    import("blue-lock-avatars").then((m) => m.BLUE_LOCK_AVATARS),
  bleach: () => import("bleach-avatars").then((m) => m.BLEACH_AVATARS),
  "one-piece": () =>
    import("one-piece-avatars").then((m) => m.ONE_PIECE_AVATARS),
  "tokyo-revengers": () =>
    import("tokyo-revengers-avatars").then((m) => m.TOKYO_REVENGERS_AVATARS),
  "demon-slayer": () =>
    import("demon-slayer-avatars").then((m) => m.DEMON_SLAYER_AVATARS),
  "mushoku-tensei": () =>
    import("mushoku-tensei-avatars").then((m) => m.MUSHOKU_TENSEI_AVATARS),
  "seirei-gensouki": () =>
    import("seirei-gensouki-avatars").then((m) => m.SEIREI_GENSOUKI_AVATARS),
  "seven-deadly-sins": () =>
    import("seven-deadly-sins-avatars").then((m) => m.SEVEN_DEADLY_SINS_AVATARS),
  "my-hero-academia": () =>
    import("my-hero-academia-avatars").then((m) => m.MY_HERO_ACADEMIA_AVATARS),
  "teen-titans": () =>
    import("teen-titans-avatars").then((m) => m.TEEN_TITANS_AVATARS),
  "adventure-time": () =>
    import("adventure-time-avatars").then((m) => m.ADVENTURE_TIME_AVATARS),
  coraline: () =>
    import("coraline-avatars").then((m) => m.CORALINE_AVATARS),
  avengers: () =>
    import("avengers-avatars").then((m) => m.AVENGERS_AVATARS),
  "spider-man": () =>
    import("spider-man-avatars").then((m) => m.SPIDER_MAN_AVATARS),
  "spider-verse": () =>
    import("spider-verse-avatars").then((m) => m.SPIDER_VERSE_AVATARS),
  "fantastic-four": () =>
    import("fantastic-four-avatars").then((m) => m.FANTASTIC_FOUR_AVATARS),
  "teen-wolf": () =>
    import("teen-wolf-avatars").then((m) => m.TEEN_WOLF_AVATARS),
  mentalist: () =>
    import("mentalist-avatars").then((m) => m.MENTALIST_AVATARS),
  "harry-potter": () =>
    import("harry-potter-avatars").then((m) => m.HARRY_POTTER_AVATARS),
  "percy-jackson": () =>
    import("percy-jackson-avatars").then((m) => m.PERCY_JACKSON_AVATARS),
  icarly: () => import("icarly-avatars").then((m) => m.ICARLY_AVATARS),
  thundermans: () =>
    import("thundermans-avatars").then((m) => m.THUNDERMANS_AVATARS),
  "henry-danger": () =>
    import("henry-danger-avatars").then((m) => m.HENRY_DANGER_AVATARS),
  "addams-family": () =>
    import("addams-family-avatars").then((m) => m.ADDAMS_FAMILY_AVATARS),
  fnaf: () => import("fnaf-avatars").then((m) => m.FNAF_AVATARS),
};

export function AvatarPicker({ currentUrl, onSaved }: AvatarPickerProps) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<CategoryId>("anime");
  const [franchiseId, setFranchiseId] = useState("naruto");
  const [selected, setSelected] = useState<string | null>(currentUrl);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");
  const [characters, setCharacters] = useState<FranchiseChar[]>([]);
  const [loadingCharacters, setLoadingCharacters] = useState(false);

  const franchises = useMemo(() => franchisesFor(category), [category]);
  const activeFranchise =
    franchises.find((f) => f.id === franchiseId) ?? franchises[0] ?? null;

  useEffect(() => {
    if (!open || category === "classic" || !activeFranchise) {
      setCharacters([]);
      return;
    }

    let cancelled = false;
    setLoadingCharacters(true);
    const loader = FRANCHISE_LOADERS[activeFranchise.id];
    void loader()
      .then((items) => {
        if (!cancelled) setCharacters(items);
      })
      .catch(() => {
        if (!cancelled) setCharacters([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCharacters(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeFranchise, category, open]);

  function selectCategory(next: CategoryId) {
    setCategory(next);
    const list = franchisesFor(next);
    if (list.length > 0) setFranchiseId(list[0].id);
  }

  async function salvar() {
    if (!selected) return;
    setSaving(true);
    setErro("");
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setErro("Sessão expirada.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url: selected })
      .eq("id", userData.user.id);

    setSaving(false);
    if (error) {
      setErro("Não foi possível salvar o avatar.");
      return;
    }
    onSaved(selected);
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setSelected(currentUrl);
          setOpen(true);
        }}
        className="flex items-center gap-1.5 text-sm text-accent border border-accent/50 rounded-full px-4 py-1.5 hover:bg-accent/10"
      >
        <Pencil size={14} />
        Trocar avatar
      </button>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">Escolha seu avatar</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-sm text-muted hover:text-foreground"
        >
          Fechar
        </button>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-background border border-surface-border p-1 scrollbar-thin">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => selectCategory(cat.id)}
            className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              category === cat.id
                ? "bg-accent/20 text-accent border border-accent/40"
                : "text-muted hover:text-foreground"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {category !== "classic" && franchises.length > 0 && (
        <label className="block space-y-1.5">
          <span className="text-[11px] font-medium text-muted uppercase tracking-wide">
            Franquia
          </span>
          <div className="relative">
            <select
              value={activeFranchise?.id ?? ""}
              onChange={(e) => setFranchiseId(e.target.value)}
              aria-label="Franquia — toque para ver mais"
              className="infoplay-select w-full appearance-none rounded-xl border border-surface-border bg-surface-elevated px-3 py-2.5 pr-11 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
            >
              {franchises.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden
            />
          </div>
        </label>
      )}

      {category === "classic" ? (
        <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto pr-1">
          {AVATAR_PRESETS.map((preset) => {
            const active = selected === preset.url;
            return (
              <button
                key={preset.id}
                type="button"
                title={preset.label}
                onClick={() => setSelected(preset.url)}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  active
                    ? "border-accent ring-2 ring-accent/40 scale-105"
                    : "border-surface-border hover:border-accent/50"
                }`}
              >
                <AvatarImage
                  src={preset.url}
                  alt={preset.label}
                  fill
                  className={`${AVATAR_FACE_CLASS} bg-surface-elevated`}
                />
                {active && (
                  <span className="absolute inset-0 flex items-center justify-center bg-accent/30">
                    <Check size={20} className="text-white" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : loadingCharacters ? (
        <div className="flex min-h-40 items-center justify-center text-sm text-muted">
          Carregando avatares…
        </div>
      ) : activeFranchise ? (
        <div className="grid grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
          {characters.map((char) => {
            const active = selected === char.url;
            return (
              <button
                key={char.id}
                type="button"
                title={char.name}
                onClick={() => setSelected(char.url)}
                className={`relative flex flex-col items-center gap-1 rounded-xl border-2 p-1.5 transition-all ${
                  active
                    ? activeFranchise.activeClass
                    : "border-surface-border hover:border-accent/40"
                }`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-surface-elevated">
                  <AvatarImage
                    src={char.url}
                    alt={char.name}
                    fill
                    className={`${AVATAR_FACE_CLASS}`}
                  />
                  {active && (
                    <span
                      className={`absolute inset-0 flex items-center justify-center ${activeFranchise.checkClass}`}
                    >
                      <Check size={18} className="text-white" />
                    </span>
                  )}
                </div>
                <span className="w-full truncate text-center text-[9px] font-medium leading-tight">
                  {char.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>
      ) : null}

      {erro && <p className="text-xs text-red-400 text-center">{erro}</p>}

      <Button
        fullWidth
        variant="duolingo"
        onClick={salvar}
        disabled={!selected || saving}
      >
        {saving ? "Salvando..." : "Salvar avatar"}
      </Button>
    </Card>
  );
}

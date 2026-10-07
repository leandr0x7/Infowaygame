"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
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
  /** Sem o botão «Trocar avatar» — a grade já abre (folha Editar perfil). */
  embedded?: boolean;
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
    id: "jojo",
    label: "JoJo's Bizarre Adventure",
    accent: "amber",
    activeClass: "border-amber-400 ring-2 ring-amber-400/40 bg-amber-500/10",
    checkClass: "bg-amber-500/30",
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
    id: "vampire-diaries",
    label: "Diários de um Vampiro",
    accent: "rose",
    activeClass: "border-rose-400 ring-2 ring-rose-400/40 bg-rose-500/10",
    checkClass: "bg-rose-500/30",
  },
  {
    id: "gossip-girl",
    label: "Gossip Girl",
    accent: "fuchsia",
    activeClass: "border-fuchsia-400 ring-2 ring-fuchsia-400/40 bg-fuchsia-500/10",
    checkClass: "bg-fuchsia-500/30",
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
  { id: "series", label: "Séries / Filmes" },
  { id: "anime", label: "Anime" },
  { id: "cartoons", label: "Desenhos" },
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

const ACCENT_THEME: Record<
  string,
  { wash: string; ring: string; glow: string }
> = {
  orange: {
    wash: "from-orange-400/45 via-orange-950/70 to-zinc-950",
    ring: "border-orange-400 ring-2 ring-orange-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(251,146,60,0.45)]",
  },
  red: {
    wash: "from-red-400/45 via-red-950/70 to-zinc-950",
    ring: "border-red-400 ring-2 ring-red-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(248,113,113,0.45)]",
  },
  rose: {
    wash: "from-rose-400/45 via-rose-950/70 to-zinc-950",
    ring: "border-rose-400 ring-2 ring-rose-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(251,113,133,0.45)]",
  },
  pink: {
    wash: "from-pink-400/45 via-pink-950/70 to-zinc-950",
    ring: "border-pink-400 ring-2 ring-pink-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(244,114,182,0.45)]",
  },
  fuchsia: {
    wash: "from-fuchsia-400/45 via-fuchsia-950/70 to-zinc-950",
    ring: "border-fuchsia-400 ring-2 ring-fuchsia-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(232,121,249,0.45)]",
  },
  violet: {
    wash: "from-violet-400/45 via-violet-950/70 to-zinc-950",
    ring: "border-violet-400 ring-2 ring-violet-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(167,139,250,0.45)]",
  },
  purple: {
    wash: "from-purple-400/45 via-purple-950/70 to-zinc-950",
    ring: "border-purple-400 ring-2 ring-purple-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(192,132,252,0.45)]",
  },
  indigo: {
    wash: "from-indigo-400/45 via-indigo-950/70 to-zinc-950",
    ring: "border-indigo-400 ring-2 ring-indigo-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(129,140,248,0.45)]",
  },
  blue: {
    wash: "from-blue-400/45 via-blue-950/70 to-zinc-950",
    ring: "border-blue-400 ring-2 ring-blue-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(96,165,250,0.45)]",
  },
  sky: {
    wash: "from-sky-400/45 via-sky-950/70 to-zinc-950",
    ring: "border-sky-400 ring-2 ring-sky-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(56,189,248,0.45)]",
  },
  cyan: {
    wash: "from-cyan-400/45 via-cyan-950/70 to-zinc-950",
    ring: "border-cyan-400 ring-2 ring-cyan-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(34,211,238,0.45)]",
  },
  emerald: {
    wash: "from-emerald-400/45 via-emerald-950/70 to-zinc-950",
    ring: "border-emerald-400 ring-2 ring-emerald-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(52,211,153,0.45)]",
  },
  green: {
    wash: "from-green-400/45 via-green-950/70 to-zinc-950",
    ring: "border-green-400 ring-2 ring-green-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(74,222,128,0.45)]",
  },
  lime: {
    wash: "from-lime-400/45 via-lime-950/70 to-zinc-950",
    ring: "border-lime-400 ring-2 ring-lime-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(163,230,53,0.4)]",
  },
  yellow: {
    wash: "from-yellow-300/50 via-yellow-900/60 to-zinc-950",
    ring: "border-yellow-400 ring-2 ring-yellow-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(250,204,21,0.4)]",
  },
  amber: {
    wash: "from-amber-400/45 via-amber-950/70 to-zinc-950",
    ring: "border-amber-400 ring-2 ring-amber-400/40",
    glow: "shadow-[0_8px_20px_-8px_rgba(251,191,36,0.45)]",
  },
};

function themeFor(accent: string) {
  return ACCENT_THEME[accent] ?? ACCENT_THEME.orange;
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
  jojo: () => import("jojo-avatars").then((m) => m.JOJO_AVATARS),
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
  "vampire-diaries": () =>
    import("vampire-diaries-avatars").then((m) => m.VAMPIRE_DIARIES_AVATARS),
  "gossip-girl": () =>
    import("gossip-girl-avatars").then((m) => m.GOSSIP_GIRL_AVATARS),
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

export function AvatarPicker({
  currentUrl,
  onSaved,
  embedded = false,
}: AvatarPickerProps) {
  const supabase = createClient();
  const [open, setOpen] = useState(embedded);
  const [category, setCategory] = useState<CategoryId>("series");
  const [franchiseId, setFranchiseId] = useState("avengers");
  const [selected, setSelected] = useState<string | null>(currentUrl);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");
  const [packCache, setPackCache] = useState<Record<string, FranchiseChar[]>>(
    {}
  );

  const franchises = useMemo(() => franchisesFor(category), [category]);
  const activeFranchise =
    franchises.find((f) => f.id === franchiseId) ?? franchises[0] ?? null;
  const characters = activeFranchise
    ? (packCache[activeFranchise.id] ?? [])
    : [];
  const loadingCharacters = Boolean(
    activeFranchise && packCache[activeFranchise.id] == null
  );

  useEffect(() => {
    if (!open || category === "classic" || franchises.length === 0) return;
    const missing = franchises.filter((f) => packCache[f.id] == null);
    if (missing.length === 0) return;

    let cancelled = false;
    void Promise.all(
      missing.map(async (f) => {
        const loader = FRANCHISE_LOADERS[f.id];
        if (!loader) return [f.id, [] as FranchiseChar[]] as const;
        try {
          return [f.id, await loader()] as const;
        } catch {
          return [f.id, [] as FranchiseChar[]] as const;
        }
      })
    ).then((entries) => {
      if (cancelled) return;
      setPackCache((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    });

    return () => {
      cancelled = true;
    };
  }, [open, category, franchises, packCache]);

  useEffect(() => {
    if (!open || !franchiseId) return;
    const el = document.getElementById(`franchise-card-${franchiseId}`);
    const scroller = el?.parentElement;
    if (!el || !scroller) return;
    const left = el.offsetLeft - (scroller.clientWidth - el.offsetWidth) / 2;
    scroller.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [franchiseId, open, category]);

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
    if (!embedded) setOpen(false);
  }

  if (!open && !embedded) {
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

  const gallery = (
    <>
      {!embedded && (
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
      )}

      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
          Categoria
        </p>
        <div
          className="grid grid-cols-2 gap-2"
          role="tablist"
          aria-label="Categorias de avatar"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectCategory(cat.id)}
                className={`rounded-xl border px-3 py-2.5 text-center text-xs font-bold leading-tight transition-colors ${
                  cat.id === "classic" ? "col-span-2" : ""
                } ${
                  active
                    ? "border-accent bg-accent text-white shadow-md shadow-accent/25"
                    : "border-surface-border bg-background text-foreground hover:border-accent/50 hover:bg-accent/10"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {category !== "classic" && franchises.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-muted uppercase tracking-wide">
              Escolha a franquia
            </span>
            {franchises.length > 2 ? (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-muted">
                deslize
                <ChevronRight size={12} aria-hidden />
              </span>
            ) : null}
          </div>
          <div className="relative">
            <div
              className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-1 snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
              role="listbox"
              aria-label="Franquias"
            >
              {franchises.map((f) => {
                const faces = (packCache[f.id] ?? []).slice(0, 3);
                const count = packCache[f.id]?.length ?? 0;
                const active = activeFranchise?.id === f.id;
                const theme = themeFor(f.accent);
                return (
                  <button
                    key={f.id}
                    id={`franchise-card-${f.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => setFranchiseId(f.id)}
                    className={`snap-start shrink-0 w-[138px] overflow-hidden rounded-2xl border text-left transition-all ${
                      active
                        ? `${theme.ring} ${theme.glow} scale-[1.02]`
                        : "border-surface-border hover:border-accent/40"
                    }`}
                  >
                    <div
                      className={`relative flex h-[88px] items-end justify-center bg-gradient-to-br ${theme.wash} px-2 pb-2`}
                    >
                      {faces.length === 0 ? (
                        <div className="mb-2 flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <span
                              key={i}
                              className="size-9 animate-pulse rounded-full bg-white/10"
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="flex items-end">
                          {faces.map((char, i) => (
                            <div
                              key={char.id}
                              className="relative size-11 overflow-hidden rounded-full border-2 border-black/40 bg-surface-elevated shadow-md"
                              style={{
                                marginLeft: i === 0 ? 0 : -14,
                                zIndex: faces.length - i,
                              }}
                            >
                              <AvatarImage
                                src={char.url}
                                alt=""
                                fill
                                className={AVATAR_FACE_CLASS}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="bg-background/80 px-2.5 py-2">
                      <p className="truncate text-xs font-bold leading-tight">
                        {f.label}
                      </p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {count > 0
                          ? `${count} ${count === 1 ? "personagem" : "personagens"}`
                          : "Carregando…"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
            {franchises.length > 2 ? (
              <div
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-surface-elevated to-transparent"
                aria-hidden
              />
            ) : null}
          </div>
        </div>
      )}

      {category === "classic" ? (
        <div className={`grid grid-cols-5 gap-2 pr-1 ${embedded ? "" : "max-h-64 overflow-y-auto"}`}>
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
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-bold truncate">{activeFranchise.label}</p>
            <p className="shrink-0 text-[11px] text-muted tabular-nums">
              {characters.length}{" "}
              {characters.length === 1 ? "rosto" : "rostos"}
            </p>
          </div>
        <div className={`grid grid-cols-4 gap-2 pr-1 ${embedded ? "" : "max-h-72 overflow-y-auto"}`}>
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
        </div>
      ) : null}

      {erro && <p className="text-xs text-red-400 text-center">{erro}</p>}

      {/* Flutuante e acima do menu inferior: não some em iPhones pequenos */}
      <div className="h-14" aria-hidden />
      <Button
        variant="duolingo"
        onClick={salvar}
        disabled={!selected || saving}
        className="fixed right-4 bottom-[calc(var(--bottom-nav-height)+env(safe-area-inset-bottom,0px)+0.75rem)] z-[90] !w-auto px-5 shadow-lg shadow-black/40"
      >
        {saving ? "Salvando..." : "Salvar"}
      </Button>
    </>
  );

  if (embedded) {
    return <div className="space-y-4">{gallery}</div>;
  }

  return <Card className="w-full max-w-md mx-auto space-y-4">{gallery}</Card>;
}

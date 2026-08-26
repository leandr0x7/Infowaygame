"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Check, Pencil } from "@/lib/icons/game";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_PRESETS } from "@/lib/data/avatar-presets";
import { AVATAR_FACE_CLASS, isRemoteAvatarUrl } from "@/lib/avatars";
import { NARUTO_AVATARS } from "naruto-avatars";
import { AVENGERS_AVATARS } from "avengers-avatars";
import { ATTACK_ON_TITAN_AVATARS } from "attack-on-titan-avatars";
import { JUJUTSU_KAISEN_AVATARS } from "jujutsu-kaisen-avatars";
import { BLUE_LOCK_AVATARS } from "blue-lock-avatars";
import { BLEACH_AVATARS } from "bleach-avatars";
import { ONE_PIECE_AVATARS } from "one-piece-avatars";
import { TOKYO_REVENGERS_AVATARS } from "tokyo-revengers-avatars";
import { TEEN_WOLF_AVATARS } from "teen-wolf-avatars";
import { DEMON_SLAYER_AVATARS } from "demon-slayer-avatars";
import { CORALINE_AVATARS } from "coraline-avatars";
import { MUSHOKU_TENSEI_AVATARS } from "mushoku-tensei-avatars";
import { SEIREI_GENSOUKI_AVATARS } from "seirei-gensouki-avatars";
import { SEVEN_DEADLY_SINS_AVATARS } from "seven-deadly-sins-avatars";
import { MY_HERO_ACADEMIA_AVATARS } from "my-hero-academia-avatars";
import { FNAF_AVATARS } from "fnaf-avatars";
import { MENTALIST_AVATARS } from "mentalist-avatars";
import { TEEN_TITANS_AVATARS } from "teen-titans-avatars";
import { ADVENTURE_TIME_AVATARS } from "adventure-time-avatars";
import { HARRY_POTTER_AVATARS } from "harry-potter-avatars";
import { PERCY_JACKSON_AVATARS } from "percy-jackson-avatars";
import { ICARLY_AVATARS } from "icarly-avatars";
import { THUNDERMANS_AVATARS } from "thundermans-avatars";
import { HENRY_DANGER_AVATARS } from "henry-danger-avatars";
import { ADDAMS_FAMILY_AVATARS } from "addams-family-avatars";
import { FANTASTIC_FOUR_AVATARS } from "fantastic-four-avatars";
import { SPIDER_MAN_AVATARS } from "spider-man-avatars";
import { SPIDER_VERSE_AVATARS } from "spider-verse-avatars";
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
  characters: FranchiseChar[];
}

const ANIME_FRANCHISES: FranchiseDef[] = [
  {
    id: "naruto",
    label: "Naruto",
    accent: "orange",
    activeClass: "border-orange-400 ring-2 ring-orange-400/40 bg-orange-500/10",
    checkClass: "bg-orange-500/30",
    characters: NARUTO_AVATARS,
  },
  {
    id: "attack-on-titan",
    label: "Attack on Titan",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
    characters: ATTACK_ON_TITAN_AVATARS,
  },
  {
    id: "jujutsu-kaisen",
    label: "Jujutsu Kaisen",
    accent: "indigo",
    activeClass: "border-indigo-400 ring-2 ring-indigo-400/40 bg-indigo-500/10",
    checkClass: "bg-indigo-500/30",
    characters: JUJUTSU_KAISEN_AVATARS,
  },
  {
    id: "blue-lock",
    label: "Blue Lock",
    accent: "sky",
    activeClass: "border-sky-400 ring-2 ring-sky-400/40 bg-sky-500/10",
    checkClass: "bg-sky-500/30",
    characters: BLUE_LOCK_AVATARS,
  },
  {
    id: "bleach",
    label: "Bleach",
    accent: "orange",
    activeClass: "border-orange-400 ring-2 ring-orange-400/40 bg-orange-500/10",
    checkClass: "bg-orange-500/30",
    characters: BLEACH_AVATARS,
  },
  {
    id: "one-piece",
    label: "One Piece",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
    characters: ONE_PIECE_AVATARS,
  },
  {
    id: "tokyo-revengers",
    label: "Tokyo Revengers",
    accent: "rose",
    activeClass: "border-rose-400 ring-2 ring-rose-400/40 bg-rose-500/10",
    checkClass: "bg-rose-500/30",
    characters: TOKYO_REVENGERS_AVATARS,
  },
  {
    id: "demon-slayer",
    label: "Demon Slayer",
    accent: "emerald",
    activeClass: "border-emerald-400 ring-2 ring-emerald-400/40 bg-emerald-500/10",
    checkClass: "bg-emerald-500/30",
    characters: DEMON_SLAYER_AVATARS,
  },
  {
    id: "mushoku-tensei",
    label: "Mushoku Tensei",
    accent: "cyan",
    activeClass: "border-cyan-400 ring-2 ring-cyan-400/40 bg-cyan-500/10",
    checkClass: "bg-cyan-500/30",
    characters: MUSHOKU_TENSEI_AVATARS,
  },
  {
    id: "seirei-gensouki",
    label: "Seirei Gensouki",
    accent: "violet",
    activeClass: "border-violet-400 ring-2 ring-violet-400/40 bg-violet-500/10",
    checkClass: "bg-violet-500/30",
    characters: SEIREI_GENSOUKI_AVATARS,
  },
  {
    id: "seven-deadly-sins",
    label: "Nanatsu no Taizai",
    accent: "amber",
    activeClass: "border-amber-400 ring-2 ring-amber-400/40 bg-amber-500/10",
    checkClass: "bg-amber-500/30",
    characters: SEVEN_DEADLY_SINS_AVATARS,
  },
  {
    id: "my-hero-academia",
    label: "My Hero Academia",
    accent: "green",
    activeClass: "border-green-400 ring-2 ring-green-400/40 bg-green-500/10",
    checkClass: "bg-green-500/30",
    characters: MY_HERO_ACADEMIA_AVATARS,
  },
];

const CARTOON_FRANCHISES: FranchiseDef[] = [
  {
    id: "teen-titans",
    label: "Jovens Titãs",
    accent: "purple",
    activeClass: "border-purple-400 ring-2 ring-purple-400/40 bg-purple-500/10",
    checkClass: "bg-purple-500/30",
    characters: TEEN_TITANS_AVATARS,
  },
  {
    id: "adventure-time",
    label: "Hora da Aventura",
    accent: "yellow",
    activeClass: "border-yellow-400 ring-2 ring-yellow-400/40 bg-yellow-500/10",
    checkClass: "bg-yellow-500/30",
    characters: ADVENTURE_TIME_AVATARS,
  },
  {
    id: "coraline",
    label: "Coraline",
    accent: "fuchsia",
    activeClass: "border-fuchsia-400 ring-2 ring-fuchsia-400/40 bg-fuchsia-500/10",
    checkClass: "bg-fuchsia-500/30",
    characters: CORALINE_AVATARS,
  },
];

const SERIES_FRANCHISES: FranchiseDef[] = [
  {
    id: "avengers",
    label: "Vingadores",
    accent: "blue",
    activeClass: "border-blue-400 ring-2 ring-blue-400/40 bg-blue-500/10",
    checkClass: "bg-blue-500/30",
    characters: AVENGERS_AVATARS,
  },
  {
    id: "spider-man",
    label: "Homem-Aranha",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
    characters: SPIDER_MAN_AVATARS,
  },
  {
    id: "spider-verse",
    label: "Spider-Verse",
    accent: "rose",
    activeClass: "border-rose-400 ring-2 ring-rose-400/40 bg-rose-500/10",
    checkClass: "bg-rose-500/30",
    characters: SPIDER_VERSE_AVATARS,
  },
  {
    id: "fantastic-four",
    label: "Quarteto Fantástico",
    accent: "blue",
    activeClass: "border-blue-400 ring-2 ring-blue-400/40 bg-blue-500/10",
    checkClass: "bg-blue-500/30",
    characters: FANTASTIC_FOUR_AVATARS,
  },
  {
    id: "teen-wolf",
    label: "Teen Wolf",
    accent: "lime",
    activeClass: "border-lime-400 ring-2 ring-lime-400/40 bg-lime-500/10",
    checkClass: "bg-lime-500/30",
    characters: TEEN_WOLF_AVATARS,
  },
  {
    id: "mentalist",
    label: "O Mentalista",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
    characters: MENTALIST_AVATARS,
  },
  {
    id: "harry-potter",
    label: "Harry Potter",
    accent: "amber",
    activeClass: "border-amber-400 ring-2 ring-amber-400/40 bg-amber-500/10",
    checkClass: "bg-amber-500/30",
    characters: HARRY_POTTER_AVATARS,
  },
  {
    id: "percy-jackson",
    label: "Percy Jackson",
    accent: "cyan",
    activeClass: "border-cyan-400 ring-2 ring-cyan-400/40 bg-cyan-500/10",
    checkClass: "bg-cyan-500/30",
    characters: PERCY_JACKSON_AVATARS,
  },
  {
    id: "icarly",
    label: "iCarly",
    accent: "pink",
    activeClass: "border-pink-400 ring-2 ring-pink-400/40 bg-pink-500/10",
    checkClass: "bg-pink-500/30",
    characters: ICARLY_AVATARS,
  },
  {
    id: "thundermans",
    label: "The Thundermans",
    accent: "yellow",
    activeClass: "border-yellow-400 ring-2 ring-yellow-400/40 bg-yellow-500/10",
    checkClass: "bg-yellow-500/30",
    characters: THUNDERMANS_AVATARS,
  },
  {
    id: "henry-danger",
    label: "Henry Danger",
    accent: "red",
    activeClass: "border-red-400 ring-2 ring-red-400/40 bg-red-500/10",
    checkClass: "bg-red-500/30",
    characters: HENRY_DANGER_AVATARS,
  },
  {
    id: "addams-family",
    label: "Família Addams",
    accent: "violet",
    activeClass: "border-violet-400 ring-2 ring-violet-400/40 bg-violet-500/10",
    checkClass: "bg-violet-500/30",
    characters: ADDAMS_FAMILY_AVATARS,
  },
];

const GAMES_FRANCHISES: FranchiseDef[] = [
  {
    id: "fnaf",
    label: "FNAF",
    accent: "yellow",
    activeClass: "border-yellow-400 ring-2 ring-yellow-400/40 bg-yellow-500/10",
    checkClass: "bg-yellow-500/30",
    characters: FNAF_AVATARS,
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

export function AvatarPicker({ currentUrl, onSaved }: AvatarPickerProps) {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<CategoryId>("anime");
  const [franchiseId, setFranchiseId] = useState("naruto");
  const [selected, setSelected] = useState<string | null>(currentUrl);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  const franchises = useMemo(() => franchisesFor(category), [category]);
  const activeFranchise =
    franchises.find((f) => f.id === franchiseId) ?? franchises[0] ?? null;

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
          <select
            value={activeFranchise?.id ?? ""}
            onChange={(e) => setFranchiseId(e.target.value)}
            className="w-full rounded-xl border border-surface-border bg-surface-elevated px-3 py-2.5 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            {franchises.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} ({f.characters.length})
              </option>
            ))}
          </select>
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
                <Image
                  src={preset.url}
                  alt={preset.label}
                  fill
                  className={`${AVATAR_FACE_CLASS} bg-surface-elevated`}
                  unoptimized={isRemoteAvatarUrl(preset.url)}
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
      ) : activeFranchise ? (
        <div className="grid grid-cols-4 gap-2 max-h-72 overflow-y-auto pr-1">
          {activeFranchise.characters.map((char) => {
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={char.url}
                    alt={char.name}
                    referrerPolicy="no-referrer"
                    className={`absolute inset-0 h-full w-full ${AVATAR_FACE_CLASS}`}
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

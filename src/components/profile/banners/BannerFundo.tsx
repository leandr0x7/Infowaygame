"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { PerfilBanner } from "@/components/profile/banners/PerfilBanner";

/**
 * Banner do perfil como fundo de um cartão/linha (ranking, amigos...).
 * Só monta o banner quando ele aparece na tela (listas longas não pesam) e escurece
 * o lado esquerdo para o nome continuar legível.
 */
export function BannerFundo({ estilo, escurecer = "forte" }: { estilo?: string | null; escurecer?: "forte" | "leve" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !estilo) return;
    const io = new IntersectionObserver(([e]) => setVisivel(!!e?.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, [estilo]);

  if (!estilo) return null;
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden>
      {visivel && <PerfilBanner estilo={estilo} espremer={0.7} />}
      <div
        className={`absolute inset-0 ${
          escurecer === "forte"
            ? "bg-gradient-to-r from-black/80 via-black/55 to-black/25"
            : "bg-gradient-to-b from-black/10 via-black/30 to-black/70"
        }`}
      />
    </div>
  );
}

const cacheBanners = new Map<string, string | null>();

/** Busca (com cache) o banner equipado de uma lista de perfis. */
export function useBannersPerfis(ids: string[]) {
  const chave = [...new Set(ids)].sort().join(",");
  const [mapa, setMapa] = useState<Record<string, string | null>>(() =>
    Object.fromEntries(ids.filter((id) => cacheBanners.has(id)).map((id) => [id, cacheBanners.get(id) ?? null]))
  );

  useEffect(() => {
    const lista = chave ? chave.split(",") : [];
    const faltam = lista.filter((id) => !cacheBanners.has(id));
    if (faltam.length === 0) {
      setMapa(Object.fromEntries(lista.map((id) => [id, cacheBanners.get(id) ?? null])));
      return;
    }
    let vivo = true;
    void createClient()
      .rpc("banners_perfis", { p_ids: faltam })
      .then(({ data }) => {
        const res = (data ?? {}) as Record<string, string>;
        for (const id of faltam) cacheBanners.set(id, res[id] ?? null);
        if (vivo) setMapa(Object.fromEntries(lista.map((id) => [id, cacheBanners.get(id) ?? null])));
      });
    return () => {
      vivo = false;
    };
  }, [chave]);

  return mapa;
}

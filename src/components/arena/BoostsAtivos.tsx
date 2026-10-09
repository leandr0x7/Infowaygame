"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Boosts = { mult_fator: number; mult_partidas: number; escudo_ate: string | null };

/** Mostra na Arena o multiplicador de PA e o escudo ativos (da loja). Some se não houver nenhum. */
export function BoostsAtivos() {
  const [b, setB] = useState<Boosts | null>(null);
  const [, forca] = useState(0);

  useEffect(() => {
    let vivo = true;
    void createClient()
      .rpc("meus_boosts_ativos")
      .then(({ data }) => {
        if (vivo && data) setB(data as Boosts);
      });
    const t = setInterval(() => forca((n) => n + 1), 30_000); // atualiza a contagem do escudo
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, []);

  if (!b) return null;
  const escudoMin = b.escudo_ate ? Math.max(0, Math.ceil((Date.parse(b.escudo_ate) - Date.now()) / 60000)) : 0;
  const mult = b.mult_partidas > 0 && b.mult_fator > 1;
  if (!mult && escudoMin <= 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {mult && (
        <Link href="/loja" className="rounded-full bg-amber-400/20 px-2.5 py-1 text-[11px] font-black text-amber-200">
          ⚡ {b.mult_fator}× PA · {b.mult_partidas} partida{b.mult_partidas > 1 ? "s" : ""}
        </Link>
      )}
      {escudoMin > 0 && (
        <Link href="/loja" className="rounded-full bg-sky-400/20 px-2.5 py-1 text-[11px] font-black text-sky-200">
          🛡️ Escudo de PA · {escudoMin} min
        </Link>
      )}
    </div>
  );
}

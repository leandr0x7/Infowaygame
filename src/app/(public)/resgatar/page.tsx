"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  PENDING_CODIGO_KEY,
  resgatarCodigoPainel,
} from "@/lib/data/painel";

function ResgatarInner() {
  const params = useSearchParams();
  const router = useRouter();
  const codigo = (params.get("c") ?? "").trim().toUpperCase();
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">(
    "idle"
  );
  const [mensagem, setMensagem] = useState("");
  const [valor, setValor] = useState(0);
  const [tipo, setTipo] = useState<string>("bonus_pontos");

  useEffect(() => {
    if (!codigo) return;

    let cancelled = false;
    async function run() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        try {
          sessionStorage.setItem(PENDING_CODIGO_KEY, codigo);
        } catch {
          /* ignore */
        }
        router.replace(`/login?next=${encodeURIComponent(`/resgatar?c=${codigo}`)}`);
        return;
      }

      setStatus("loading");
      try {
        const res = await resgatarCodigoPainel(supabase, codigo);
        if (cancelled) return;
        setValor(res.pontos);
        setTipo(res.tipo ?? "bonus_pontos");
        setMensagem(res.mensagem);
        setStatus("ok");
        try {
          sessionStorage.removeItem(PENDING_CODIGO_KEY);
        } catch {
          /* ignore */
        }
      } catch (e) {
        if (cancelled) return;
        setStatus("err");
        setMensagem(e instanceof Error ? e.message : "Não foi possível resgatar");
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [codigo, router]);

  const isMoedas = tipo === "bonus_moedas";

  if (!codigo) {
    return (
      <Card className="mx-auto mt-16 max-w-md space-y-3 text-center">
        <p className="text-sm text-muted">Código não informado.</p>
        <Button onClick={() => router.push("/aprender")}>Ir ao jogo</Button>
      </Card>
    );
  }

  return (
    <Card className="mx-auto mt-16 max-w-md space-y-4 text-center">
      {status === "loading" || status === "idle" ? (
        <p className="text-sm text-muted">Resgatando {codigo}…</p>
      ) : status === "ok" ? (
        <>
          <h1 className="text-xl font-bold text-[#58cc02]">Código resgatado!</h1>
          <p className="text-sm">{mensagem}</p>
          <p className="text-2xl font-black text-accent">
            +{valor} {isMoedas ? "moedas" : "PA"}
          </p>
          <Button
            fullWidth
            onClick={() => router.push(isMoedas ? "/perfil" : "/pratica")}
          >
            {isMoedas ? "Ver perfil" : "Ver Arena"}
          </Button>
        </>
      ) : (
        <>
          <h1 className="text-xl font-bold text-red-400">Não resgatado</h1>
          <p className="text-sm text-muted">{mensagem}</p>
          <Button fullWidth variant="outline" onClick={() => router.push("/aprender")}>
            Voltar
          </Button>
        </>
      )}
    </Card>
  );
}

export default function ResgatarPage() {
  return (
    <div className="min-h-screen bg-background px-4">
      <Suspense fallback={<p className="pt-16 text-center text-sm text-muted">Carregando…</p>}>
        <ResgatarInner />
      </Suspense>
    </div>
  );
}

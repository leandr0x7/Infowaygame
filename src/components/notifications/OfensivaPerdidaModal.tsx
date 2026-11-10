"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { GiFireShield } from "react-icons/gi";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Coins } from "@/lib/icons/game";
import { comprarItemLoja, statusOfensivaPerdida, usarSalvaOfensiva, type StatusOfensivaPerdida } from "@/lib/data/loja";

const CHAVE = "ofensiva-perdida-aviso";

function jaAvisouHoje() {
  try {
    return localStorage.getItem(CHAVE) === new Date().toDateString();
  } catch {
    return false;
  }
}

function marcarAvisado() {
  try {
    localStorage.setItem(CHAVE, new Date().toDateString());
  } catch {
    /* sem armazenamento: o aviso pode voltar na próxima visita */
  }
}

/** Ao entrar no app: se a ofensiva foi perdida, sugere recuperar com um salva-ofensiva (guardado ou comprando na hora). */
export function OfensivaPerdidaModal({ bloqueado }: { bloqueado?: boolean }) {
  const [status, setStatus] = useState<StatusOfensivaPerdida | null>(null);
  const [aberto, setAberto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [recuperados, setRecuperados] = useState<number | null>(null);
  const [montado, setMontado] = useState(false);

  useEffect(() => setMontado(true), []);

  useEffect(() => {
    if (jaAvisouHoje()) return;
    let vivo = true;
    const t = setTimeout(() => {
      void (async () => {
        const supabase = createClient();
        await supabase.rpc("sincronizar_ofensiva");
        const s = await statusOfensivaPerdida(supabase).catch(() => null);
        if (vivo && s && s.perdida_dias > 0) {
          setStatus(s);
          setAberto(true);
        }
      })();
    }, 2500);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, []);

  function fechar() {
    marcarAvisado();
    setAberto(false);
  }

  async function recuperar() {
    if (!status) return;
    setOcupado(true);
    setErro(null);
    try {
      const supabase = createClient();
      if (status.salvas <= 0 && status.item_id) await comprarItemLoja(supabase, status.item_id);
      const r = await usarSalvaOfensiva(supabase);
      setRecuperados(r.dias_total ?? r.dias_restaurados);
      marcarAvisado();
      window.dispatchEvent(new Event("profile-stats-changed"));
    } catch (e) {
      setErro(e && typeof e === "object" && "message" in e ? String((e as { message: string }).message) : "Não deu para recuperar agora.");
    } finally {
      setOcupado(false);
    }
  }

  if (!montado) return null;
  const visivel = aberto && !bloqueado && !!status;
  const podeComprar = !!status && status.moedas >= status.preco;

  return createPortal(
    <AnimatePresence>
      {visivel && status && (
        <motion.div className="fixed inset-0 z-[95] flex items-center justify-center p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={recuperados ? fechar : undefined} />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ scale: 0.85, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            className="relative w-full max-w-sm space-y-4 overflow-hidden rounded-3xl border-2 border-orange-400/50 bg-surface-elevated p-6 text-center shadow-2xl"
          >
            <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-orange-500/30 blur-3xl" />
            <div className="relative flex justify-center">
              <motion.div animate={recuperados ? { scale: [1, 1.25, 1] } : { rotate: [-4, 4, -4] }} transition={{ repeat: Infinity, duration: recuperados ? 1.2 : 2 }}>
                <GiFireShield size={84} className={recuperados ? "text-orange-400" : "text-slate-400"} />
              </motion.div>
            </div>

            {recuperados ? (
              <>
                <h2 className="text-xl font-black">Ofensiva recuperada! 🔥</h2>
                <p className="text-sm text-muted">
                  Seus <b className="text-orange-300">{recuperados} dias</b> voltaram. Faça uma lição hoje para ela continuar subindo.
                </p>
                <Button fullWidth variant="duolingo" onClick={fechar}>
                  Bora estudar
                </Button>
              </>
            ) : (
              <>
                <h2 className="text-xl font-black">Sua ofensiva de {status.perdida_dias} dias acabou</h2>
                <p className="text-sm text-muted">
                  Dá para recuperar agora com um <b className="text-orange-300">salva-ofensiva</b>. Recupere antes de estudar: depois da primeira lição de hoje ela some de vez.
                </p>
                {erro && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-300">{erro}</p>}
                {status.salvas > 0 ? (
                  <Button fullWidth variant="duolingo" disabled={ocupado} onClick={() => void recuperar()}>
                    {ocupado ? "…" : `Usar salva-ofensiva (você tem ${status.salvas})`}
                  </Button>
                ) : podeComprar ? (
                  <Button fullWidth variant="duolingo" disabled={ocupado} onClick={() => void recuperar()}>
                    {ocupado ? (
                      "…"
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        Recuperar por <Coins size={16} /> {status.preco}
                      </span>
                    )}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-amber-300">
                      Custa {status.preco} moedas e você tem {status.moedas}. Junte moedas estudando e guarde um salva-ofensiva na loja.
                    </p>
                    <Link href="/loja" onClick={fechar} className="block text-sm font-bold text-accent">
                      Ver na loja →
                    </Link>
                  </div>
                )}
                <button type="button" onClick={fechar} className="text-sm font-semibold text-muted">
                  Agora não
                </button>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { ClanMemberLink } from "@/components/clan/ClanMemberLink";
import { feedbackSpring } from "@/lib/motion/presets";
import {
  cancelarConviteClan,
  convidarParaClan,
  listarAmigosParaConvidarClan,
  type ClanAmigoParaConvidar,
} from "@/lib/data/clans";

export function ClanInviteFriendsSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [amigos, setAmigos] = useState<ClanAmigoParaConvidar[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setErro(null);
    const supabase = createClient();
    void listarAmigosParaConvidarClan(supabase)
      .then((rows) => {
        if (!cancelled) setAmigos(rows);
      })
      .catch((e) => {
        if (!cancelled) {
          setErro(e instanceof Error ? e.message : "Falha ao carregar amigos");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  async function convidar(amigo: ClanAmigoParaConvidar) {
    setBusyId(amigo.id);
    setErro(null);
    const supabase = createClient();
    try {
      const res = await convidarParaClan(supabase, amigo.id);
      setAmigos((prev) =>
        prev.map((a) =>
          a.id === amigo.id ? { ...a, convite_pendente_id: res.convite_id } : a
        )
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível convidar");
    } finally {
      setBusyId(null);
    }
  }

  async function cancelar(amigo: ClanAmigoParaConvidar) {
    if (!amigo.convite_pendente_id) return;
    setBusyId(amigo.id);
    setErro(null);
    const supabase = createClient();
    try {
      await cancelarConviteClan(supabase, amigo.convite_pendente_id);
      setAmigos((prev) =>
        prev.map((a) =>
          a.id === amigo.id ? { ...a, convite_pendente_id: null } : a
        )
      );
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível cancelar");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clan-invite-title"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={feedbackSpring}
          className="fixed inset-0 z-[80] flex flex-col bg-background"
        >
          <div className="shrink-0 border-b border-surface-border px-5 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
            <div className="mx-auto flex w-full max-w-lg items-center justify-between gap-3">
              <h2 id="clan-invite-title" className="text-lg font-bold">
                Convidar para o clã
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-sm font-semibold text-muted hover:text-foreground"
              >
                Fechar
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <div className="mx-auto w-full max-w-lg space-y-3 pt-4">
              <p className="text-xs text-muted">
                Convide pelos seus amigos. Também dá para abrir o ranking, entrar
                no perfil e tocar em <strong>Convidar para o clã</strong>.
              </p>

              {loading ? (
                <p className="py-8 text-center text-sm text-muted">Carregando…</p>
              ) : amigos.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted">
                  Você ainda não tem amigos na lista. Chame alguém pelo ranking.
                </p>
              ) : (
                <ul className="space-y-2">
                  {amigos.map((amigo) => (
                    <li
                      key={amigo.id}
                      className="flex items-center gap-2 rounded-xl border border-surface-border/60 px-3 py-2"
                    >
                      <ClanMemberLink
                        username={amigo.username}
                        displayName={amigo.display_name}
                        avatarUrl={amigo.avatar_url}
                      />
                      {amigo.mesmo_clan || amigo.ja_em_clan ? (
                        <span className="shrink-0 text-[10px] font-semibold uppercase text-muted">
                          {amigo.mesmo_clan ? "Já no clã" : "Já em um clã"}
                        </span>
                      ) : amigo.convite_pendente_id ? (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="shrink-0 text-red-400"
                          disabled={busyId === amigo.id}
                          onClick={() => void cancelar(amigo)}
                        >
                          Cancelar
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          disabled={busyId === amigo.id}
                          onClick={() => void convidar(amigo)}
                        >
                          Convidar
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {erro && <p className="text-xs text-red-400">{erro}</p>}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

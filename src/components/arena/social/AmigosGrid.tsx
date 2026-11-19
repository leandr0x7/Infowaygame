"use client";

import { useTrilhasArena } from "@/hooks/useTrilhasArena";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { saveMainScroll } from "@/lib/page-session";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { MessageCircle, Swords } from "@/lib/icons/game";
import { buildAmigosChatUrl } from "@/lib/social/chat-url";
import { Card } from "@/components/ui/Card";
import { getPatente } from "@/lib/gamification/patentes";
import { PatenteIcon } from "@/components/gamification/PatenteIcon";
import { AVATAR_FACE_CLASS } from "@/lib/avatars";
import { AvatarImage } from "@/components/profile/AvatarImage";
import { BannerFundo, useBannersPerfis } from "@/components/profile/banners/BannerFundo";
import {
  AVISO_CONCURSO_SEM_BASICO,
  concursoSemBasico,
  DUELO_NIVEIS,
  type DueloNivelFiltro,
  type TrilhaDueloOption,
} from "@/types/arena-duelo";
import type { AmigoComRanking, TrilhaDueloSlug } from "@/types/arena-duelo";
import { profilePublicName } from "@/lib/profile/display-name";
import { feedbackSpring } from "@/lib/motion/presets";
import { OnlineStatusDot } from "@/components/social/OnlineStatusDot";
import {
  hasVerifiedRoleBadge,
  VerifiedRoleBadge,
} from "@/components/profile/TeacherVerifiedBadge";
import { createClient } from "@/lib/supabase/client";
import {
  avisoApostaInsuficiente,
  DUELO_APOSTA_ATALHOS,
  DUELO_APOSTA_LIMITE_DIA,
  normalizarApostaPa,
  parseDueloApostaSaldo,
  type DueloApostaSaldo,
} from "@/lib/gamification/duelo-aposta";

type PassoDesafio = "assunto" | "nivel" | "aposta";

interface DesafiarPopoverProps {
  amigo: AmigoComRanking;
  onDesafiar: (
    amigoId: string,
    amigoNome: string,
    slug: TrilhaDueloSlug,
    nome: string,
    dificuldade: DueloNivelFiltro,
    apostaPa?: number
  ) => void | Promise<void>;
  disabled?: boolean;
  /** Abre direto na configuração (vindo do perfil: /amigos?desafiar=id). */
  autoOpen?: boolean;
}

export function DesafiarPopover({ amigo, onDesafiar, disabled, autoOpen }: DesafiarPopoverProps) {
  const [open, setOpen] = useState(!!autoOpen);
  const [mounted, setMounted] = useState(false);
  const [passo, setPasso] = useState<PassoDesafio>("assunto");
  const [trilhaSel, setTrilhaSel] = useState<TrilhaDueloOption | null>(null);
  const [nivelSel, setNivelSel] = useState<DueloNivelFiltro | null>(null);
  const [avisoBasico, setAvisoBasico] = useState(false);
  const [aposta, setAposta] = useState(0);
  const [apostaLivre, setApostaLivre] = useState("");
  const [saldo, setSaldo] = useState<DueloApostaSaldo | null>(null);
  const [saldoErro, setSaldoErro] = useState("");
  const [saldoLoading, setSaldoLoading] = useState(false);
  const { trilhas } = useTrilhasArena();
  const amigoNome = profilePublicName(amigo);
  const teto = saldo?.teto_partida ?? 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open || passo !== "aposta") return;
    let cancelled = false;
    setSaldoLoading(true);
    setSaldoErro("");
    const supabase = createClient();
    void supabase
      .rpc("obter_duelo_aposta_saldo", { p_oponente_id: amigo.id })
      .then(({ data, error }) => {
        if (cancelled) return;
        const parsed = parseDueloApostaSaldo(data);
        if (error || !parsed) {
          setSaldo(null);
          setSaldoErro("Não deu para ver a cota agora. Dá para duelar sem aposta.");
          setAposta(0);
          setApostaLivre("");
          setSaldoLoading(false);
          return;
        }
        setSaldo(parsed);
        setAposta((atual) => normalizarApostaPa(atual, parsed.teto_partida));
        setSaldoLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, passo, amigo.id]);

  function resetFluxo() {
    setPasso("assunto");
    setTrilhaSel(null);
    setNivelSel(null);
    setAposta(0);
    setApostaLivre("");
    setSaldo(null);
    setSaldoErro("");
    setSaldoLoading(false);
  }

  function fechar() {
    setOpen(false);
    resetFluxo();
  }

  function escolherAposta(valor: number) {
    const aviso = avisoApostaInsuficiente(valor, saldo, "desafiar");
    if (aviso) {
      setSaldoErro(aviso);
      return;
    }
    const n = normalizarApostaPa(valor, teto);
    setAposta(n);
    setApostaLivre(n > 0 ? String(n) : "");
    setSaldoErro("");
  }

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          resetFluxo();
          setOpen(true);
        }}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent/15 border border-accent/40 py-2 text-sm font-semibold text-accent hover:bg-accent/25 disabled:opacity-50"
      >
        <Swords size={14} />
        Desafiar
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <button
                  type="button"
                  className="absolute inset-0 bg-black/50"
                  onClick={fechar}
                  aria-label="Fechar"
                />
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="desafiar-assunto-title"
                  initial={{ opacity: 0, y: 24, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.98 }}
                  transition={feedbackSpring}
                  className="relative z-10 flex w-full max-h-[min(90vh,36rem)] shrink-0 flex-col rounded-t-3xl border border-surface-border bg-surface-elevated shadow-2xl sm:max-w-md sm:rounded-2xl"
                >
                  <div className="mx-auto mt-3 h-1 w-12 shrink-0 rounded-full bg-surface-border sm:hidden" />
                  <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4 sm:pt-5">
                    <div className="min-w-0">
                      <p
                        id="desafiar-assunto-title"
                        className="text-base font-bold text-foreground"
                      >
                        {passo === "assunto"
                          ? "Escolha o assunto"
                          : passo === "nivel"
                            ? "Escolha o nível"
                            : "Apostar PA?"}
                      </p>
                      <p className="mt-0.5 text-sm text-muted truncate">
                        {passo === "assunto"
                          ? `Duelo com ${amigoNome}`
                          : passo === "nivel"
                            ? `${trilhaSel?.icone ?? ""} ${trilhaSel?.nome ?? ""} · ${amigoNome}`
                            : `${trilhaSel?.icone ?? ""} ${trilhaSel?.nome ?? ""} · ${
                                DUELO_NIVEIS.find((n) => n.key === nivelSel)?.label ?? ""
                              } · ${amigoNome}`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={fechar}
                      className="shrink-0 rounded-full p-1.5 text-muted hover:bg-background hover:text-foreground"
                      aria-label="Fechar"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 sm:pb-4">
                    {passo === "assunto" ? (
                      <div className="grid grid-cols-1 gap-1">
                        {trilhas.map((t) => (
                          <button
                            key={t.slug}
                            type="button"
                            onClick={() => {
                              setTrilhaSel(t);
                              setPasso("nivel");
                            }}
                            className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm hover:bg-accent/10 active:bg-accent/15"
                          >
                            <span className="shrink-0 text-lg leading-none">
                              {t.icone}
                            </span>
                            <span className="min-w-0 flex-1 font-medium leading-snug break-words">
                              {t.nome}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : passo === "nivel" ? (
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => setPasso("assunto")}
                          className="px-1 text-xs font-medium text-accent"
                        >
                          ← Trocar assunto
                        </button>
                        <div className="grid grid-cols-1 gap-1">
                          {DUELO_NIVEIS.map((n) => (
                            <button
                              key={n.key}
                              type="button"
                              onClick={() => {
                                if (n.key === "basico" && concursoSemBasico(trilhaSel?.slug)) return setAvisoBasico(true);
                                setAvisoBasico(false);
                                setNivelSel(n.key);
                                setPasso("aposta");
                              }}
                              className={`flex min-h-12 flex-col items-start justify-center gap-0.5 rounded-xl px-3 py-3 text-left hover:bg-accent/10 active:bg-accent/15 ${
                                n.key === "basico" && concursoSemBasico(trilhaSel?.slug) ? "opacity-40" : ""
                              }`}
                            >
                              <span className="text-sm font-semibold">{n.label}</span>
                              <span className="text-xs text-muted">{n.desc}</span>
                            </button>
                          ))}
                          {avisoBasico && <p className="px-3 text-xs text-amber-300">{AVISO_CONCURSO_SEM_BASICO}</p>}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 px-1">
                        <button
                          type="button"
                          onClick={() => setPasso("nivel")}
                          className="text-xs font-medium text-accent"
                        >
                          ← Trocar nível
                        </button>
                        <p className="text-sm text-muted">
                          Quem ganhar leva os PA do amigo. Sem aposta continua só
                          diversão.
                        </p>
                        {saldoLoading ? (
                          <p className="text-xs text-muted">Vendo a cota do dia…</p>
                        ) : saldo ? (
                          <p className="text-xs text-muted">
                            Você:{" "}
                            <span className="font-semibold text-foreground tabular-nums">
                              {saldo.pa} PA
                            </span>
                            {" · "}
                            {amigoNome}:{" "}
                            <span className="font-semibold text-foreground tabular-nums">
                              {saldo.pa_oponente ?? "—"} PA
                            </span>
                            <br />
                            Cota hoje:{" "}
                            <span className="tabular-nums">
                              {saldo.usado}/{saldo.limite}
                            </span>
                            {" · "}
                            Máximo nesta partida:{" "}
                            <span className="font-semibold text-foreground tabular-nums">
                              {teto} PA
                            </span>
                          </p>
                        ) : null}
                        {saldoErro ? (
                          <p className="text-xs text-red-400">{saldoErro}</p>
                        ) : null}
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => escolherAposta(0)}
                            className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                              aposta === 0
                                ? "border-accent bg-accent/15 text-accent"
                                : "border-surface-border text-foreground hover:bg-accent/10"
                            }`}
                          >
                            Sem aposta
                          </button>
                          {DUELO_APOSTA_ATALHOS.filter((n) => n <= teto).map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => escolherAposta(n)}
                              className={`rounded-lg border px-3 py-2 text-sm font-semibold tabular-nums ${
                                aposta === n
                                  ? "border-accent bg-accent/15 text-accent"
                                  : "border-surface-border text-foreground hover:bg-accent/10"
                              }`}
                            >
                              {n}
                            </button>
                          ))}
                        </div>
                        <label className="block space-y-1">
                          <span className="text-xs text-muted">
                            Outro valor (até {teto} PA)
                          </span>
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={teto}
                            value={apostaLivre}
                            disabled={teto <= 0 || saldoLoading}
                            onChange={(e) => {
                              const raw = e.target.value;
                              setApostaLivre(raw);
                              const parsed = Number(raw);
                              if (!Number.isFinite(parsed) || parsed <= 0) {
                                setAposta(0);
                                setSaldoErro("");
                                return;
                              }
                              const aviso = avisoApostaInsuficiente(
                                parsed,
                                saldo,
                                "desafiar"
                              );
                              setSaldoErro(aviso ?? "");
                              setAposta(
                                aviso ? 0 : normalizarApostaPa(parsed, teto)
                              );
                            }}
                            placeholder="0"
                            className="w-full rounded-xl border border-surface-border bg-background px-3 py-2 text-sm tabular-nums text-foreground outline-none focus:border-accent"
                          />
                        </label>
                        {teto <= 0 && !saldoLoading ? (
                          <p className="text-xs text-muted">
                            Sem cota ou PA suficiente hoje — só dá para duelar sem
                            aposta (teto {DUELO_APOSTA_LIMITE_DIA} PA/dia).
                          </p>
                        ) : null}
                        <button
                          type="button"
                          disabled={!trilhaSel || !nivelSel || saldoLoading || Boolean(saldoErro)}
                          onClick={() => {
                            if (!trilhaSel || !nivelSel) return;
                            const pedido =
                              apostaLivre !== "" ? Number(apostaLivre) : aposta;
                            const aviso = avisoApostaInsuficiente(
                              pedido,
                              saldo,
                              "desafiar"
                            );
                            if (aviso) {
                              setSaldoErro(aviso);
                              return;
                            }
                            const valor = normalizarApostaPa(pedido, teto);
                            void onDesafiar(
                              amigo.id,
                              amigoNome,
                              trilhaSel.slug,
                              trilhaSel.nome,
                              nivelSel,
                              valor
                            );
                            fechar();
                          }}
                          className="flex w-full items-center justify-center rounded-xl bg-accent py-3 text-sm font-bold text-background disabled:opacity-50"
                        >
                          {aposta > 0
                            ? `Desafiar valendo ${aposta} PA`
                            : "Desafiar sem aposta"}
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

interface AmigosGridProps {
  amigos: AmigoComRanking[];
  onDesafiar: (
    amigoId: string,
    amigoNome: string,
    slug: TrilhaDueloSlug,
    nome: string,
    dificuldade: DueloNivelFiltro,
    apostaPa?: number
  ) => void | Promise<void>;
  conviteEnviadoPara?: string | null;
  /** Após ~3s, Desafiar volta a ficar clicável mesmo com convite pendente */
  podeReenviarConvite?: boolean;
  onCancelarConvite?: () => void | Promise<void>;
  loading?: boolean;
  /** Desabilita Desafiar (ex.: lobby Realtime ainda conectando) */
  desafiarDisabled?: boolean;
  autoDesafiarId?: string | null;
}

export function AmigosGrid({
  amigos,
  onDesafiar,
  conviteEnviadoPara,
  podeReenviarConvite,
  onCancelarConvite,
  loading,
  desafiarDisabled,
  autoDesafiarId,
}: AmigosGridProps) {
  const banners = useBannersPerfis(amigos.map((a) => a.id));
  if (loading) {
    return <p className="text-sm text-muted text-center py-6">Carregando amigos...</p>;
  }

  if (amigos.length === 0) {
    return (
      <Card className="py-8 text-center">
        <p className="text-sm text-muted">
          Nenhum amigo ainda. Adicione colegas pelo ID (ex.: INFO-0001)!
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {amigos.map((amigo) => {
        const patente = getPatente(amigo.pontos_temporada);
        const initial = (amigo.username || "A").charAt(0).toUpperCase();
        const aguardando = conviteEnviadoPara === amigo.id;
        const bloquearDesafiar =
          desafiarDisabled || (aguardando && !podeReenviarConvite);
        const amigoNome = profilePublicName(amigo);

        return (
        <Card
          key={amigo.id}
          className={`relative overflow-hidden border ${patente.borderClass} ${patente.cardClass}`}
        >
          <BannerFundo estilo={banners[amigo.id]} />
          <div className={`relative z-10 flex flex-col gap-3 ${banners[amigo.id] ? "text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.8)]" : ""}`}>
          <Link
            href={`/perfil/${amigo.username}`}
            onClick={() => saveMainScroll("amigos")}
            className="flex items-center gap-3 rounded-lg -m-1 p-1 hover:bg-surface-elevated/80 transition-colors"
          >
            {amigo.avatar_url ? (
              <div className="relative h-11 w-11 rounded-full overflow-hidden border border-surface-border shrink-0">
                <AvatarImage
                  src={amigo.avatar_url}
                  alt=""
                  fill
                  className={AVATAR_FACE_CLASS}
                />
              </div>
            ) : (
              <div className="h-11 w-11 rounded-full bg-gradient-to-br from-accent/60 to-accent/30 flex items-center justify-center text-lg font-bold shrink-0">
                {initial}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="font-semibold truncate">{amigoNome}</p>
                {hasVerifiedRoleBadge(amigo.role) ? (
                  <VerifiedRoleBadge role={amigo.role} size={16} />
                ) : null}
                <OnlineStatusDot online={amigo.online} />
              </div>
              <p className={`text-xs ${patente.textClass}`}>Patente {patente.nome}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2 text-xs text-muted">
            <PatenteIcon patente={patente} size="sm" />
            <span className="font-semibold text-foreground tabular-nums">
              {amigo.pontos_temporada} PA
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={buildAmigosChatUrl(amigo.username)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-surface-border bg-surface-elevated py-2 text-sm font-semibold text-foreground hover:bg-surface-elevated/80"
            >
              <MessageCircle size={14} />
              Mensagem
            </Link>
            <DesafiarPopover
              amigo={amigo}
              onDesafiar={onDesafiar}
              disabled={bloquearDesafiar}
              autoOpen={autoDesafiarId === amigo.id}
            />
          </div>
          {aguardando && (
            <div className="flex flex-col items-center gap-2">
              <p className="text-center text-xs text-accent">
                {podeReenviarConvite
                  ? "Pode enviar outro convite"
                  : "Convite enviado..."}
              </p>
              {onCancelarConvite && (
                <button
                  type="button"
                  onClick={() => void onCancelarConvite()}
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/20"
                >
                  Cancelar envio
                </button>
              )}
            </div>
          )}
          </div>
        </Card>
        );
      })}
    </div>
  );
}

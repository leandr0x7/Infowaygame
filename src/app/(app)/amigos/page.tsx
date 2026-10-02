"use client";



import { useCallback, useEffect, useMemo, useState } from "react";

import Link from "next/link";

import { useRouter, useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase/client";

import { Card } from "@/components/ui/Card";

import { BackLink } from "@/components/ui/BackLink";

import { AmigoBuscaInput } from "@/components/arena/social/AmigoBuscaInput";

import { AmigosGrid } from "@/components/arena/social/AmigosGrid";

import { AmigoChat } from "@/components/arena/social/AmigoChat";

import { ConversasList } from "@/components/arena/social/ConversasList";

import { useAmigos } from "@/hooks/useAmigos";
import { useMainScrollMemory } from "@/lib/page-session";

import { useConversasAmigos } from "@/hooks/useConversasAmigos";

import { useArenaMatchmakingContext } from "@/contexts/ArenaMatchmakingContext";

import { profilePublicName } from "@/lib/profile/display-name";

import type { TrilhaDueloSlug } from "@/types/arena-duelo";



type AmigosTab = "amigos" | "mensagens";



const TAB_OPTIONS: { key: AmigosTab; label: string }[] = [

  { key: "amigos", label: "Amigos" },

  { key: "mensagens", label: "Mensagens" },

];



export default function AmigosPage() {
  useMainScrollMemory("amigos");

  const router = useRouter();

  const searchParams = useSearchParams();

  const supabase = createClient();

  const { matchmaking } = useArenaMatchmakingContext();

  const [userId, setUserId] = useState<string>();

  const {

    amigos,

    pendentes,

    loading,

    erro,

    solicitarAmizade,

    responderPedido,

    clearErro,

  } = useAmigos();

  const { conversas, loading: conversasLoading, refresh: refreshConversas } =
    useConversasAmigos();

  const [statusMsg, setStatusMsg] = useState("");

  const [pedidosAceitos, setPedidosAceitos] = useState<

    { id: string; display_name: string; username?: string }[]

  >([]);

  const [chatComposing, setChatComposing] = useState(false);



  const chatUsername = searchParams.get("chat")?.replace(/^@/, "").trim() ?? "";

  const tabParam = searchParams.get("tab");

  const tab: AmigosTab =

    tabParam === "mensagens" || chatUsername ? "mensagens" : "amigos";



  const selectedAmigo = useMemo(() => {

    if (chatUsername) {

      return (

        amigos.find((a) => a.username.toLowerCase() === chatUsername.toLowerCase()) ??

        null

      );

    }

    if (conversas.length > 0) {

      return amigos.find((a) => a.id === conversas[0].friend_id) ?? null;

    }

    return amigos[0] ?? null;

  }, [amigos, chatUsername, conversas]);



  useEffect(() => {

    supabase.auth.getUser().then(({ data: { user } }) => {

      if (user) setUserId(user.id);

    });

  }, [supabase]);



  const setTab = useCallback(

    (next: AmigosTab) => {

      const params = new URLSearchParams(searchParams.toString());

      if (next === "mensagens") {

        params.set("tab", "mensagens");

      } else {

        params.delete("tab");

        params.delete("chat");

      }

      const qs = params.toString();

      router.replace(qs ? `/amigos?${qs}` : "/amigos", { scroll: false });

    },

    [router, searchParams]

  );



  const selectChat = useCallback(

    (friendId: string) => {

      const amigo = amigos.find((a) => a.id === friendId);

      if (!amigo) return;

      const params = new URLSearchParams();

      params.set("tab", "mensagens");

      params.set("chat", amigo.username);

      router.replace(`/amigos?${params.toString()}`, { scroll: false });

    },

    [amigos, router]

  );



  const handleMessagesRead = useCallback(() => {

    void refreshConversas({ silent: true });

  }, [refreshConversas]);



  const handleSolicitar = useCallback(

    async (codigo: string) => {

      clearErro();

      const res = await solicitarAmizade(codigo);

      if (res.success) {

        setStatusMsg(

          `Pedido enviado para ${res.display_name ? profilePublicName({ username: res.display_name, display_name: res.display_name }) : "colega"}!`

        );

      }

      return {

        success: res.success,

        display_name: res.display_name,

        error: res.error,

      };

    },

    [clearErro, solicitarAmizade]

  );



  return (

    <div className="space-y-6 py-4">

      <BackLink href="/pratica" label="Voltar à Arena" />

      <div className="flex items-center justify-between">

        <h1 className="text-xl font-bold">Amigos</h1>

        <Link href="/pratica/duelo" className="text-xs text-accent font-medium">

          Duelo na Arena

        </Link>

      </div>



      <div className="flex rounded-xl bg-surface-elevated border border-surface-border p-1">

        {TAB_OPTIONS.map((t) => {

          const active = tab === t.key;

          return (

            <button

              key={t.key}

              type="button"

              onClick={() => setTab(t.key)}

              className={`flex flex-1 items-center justify-center rounded-lg py-2 text-sm font-semibold transition-colors ${

                active

                  ? "bg-accent text-white"

                  : "text-muted hover:text-foreground"

              }`}

            >

              {t.label}

              {t.key === "mensagens" &&

                conversas.some((c) => c.unread_count > 0) && (

                  <span className="ml-1.5 h-2 w-2 rounded-full bg-red-400" />

                )}

            </button>

          );

        })}

      </div>



      {tab === "amigos" ? (

        <>

          <Card className="space-y-4">

            <AmigoBuscaInput onSolicitar={handleSolicitar} loading={loading} />

            {erro && <p className="text-xs text-red-400">{erro}</p>}

            {statusMsg && <p className="text-xs text-accent">{statusMsg}</p>}

          </Card>



          {(pendentes.length > 0 || pedidosAceitos.length > 0) && (

            <div className="space-y-2">

              <h2 className="text-sm font-bold">Pedidos pendentes</h2>

              {pedidosAceitos.map((p) => (

                <Card

                  key={`aceito-${p.id}`}

                  className="flex items-center justify-between gap-2 py-3"

                >

                  <span className="text-sm font-medium">

                    {profilePublicName({

                      username: p.username ?? undefined,

                      display_name: p.display_name,

                    })}

                  </span>

                  <span className="text-xs font-semibold text-accent px-2 py-1">

                    Pedido aceito

                  </span>

                </Card>

              ))}

              {pendentes

                .filter((p) => !pedidosAceitos.some((a) => a.id === p.id))

                .map((p) => (

                  <Card

                    key={p.id}

                    className="flex items-center justify-between gap-2 py-3"

                  >

                    <span className="text-sm font-medium">

                      {profilePublicName({

                        username: p.username ?? undefined,

                        display_name: p.display_name,

                      })}

                    </span>

                    <div className="flex gap-2">

                      <button

                        type="button"

                        onClick={() => responderPedido(p.id, false)}

                        className="text-xs text-muted px-2 py-1"

                      >

                        Recusar

                      </button>

                      <button

                        type="button"

                        onClick={async () => {

                          setPedidosAceitos((prev) => [

                            ...prev,

                            {

                              id: p.id,

                              display_name: p.display_name,

                              username: p.username,

                            },

                          ]);

                          await responderPedido(p.id, true);

                        }}

                        className="text-xs font-semibold text-accent px-2 py-1"

                      >

                        Aceitar

                      </button>

                    </div>

                  </Card>

                ))}

            </div>

          )}



          <div className="space-y-3">

            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Sua lista ({amigos.length})</h2>
              <button
                type="button"
                onClick={() => {
                  matchmaking.reconectarLobby();
                  window.location.reload();
                }}
                className="text-xs font-semibold text-accent px-2 py-1 rounded-lg border border-surface-border hover:bg-surface-elevated"
              >
                Atualizar página
              </button>
            </div>

            <AmigosGrid

              amigos={amigos}

              onDesafiar={async (id, nome, slug: TrilhaDueloSlug, trilhaNome, dificuldade, apostaPa = 0) => {
                clearErro();
                setStatusMsg("");
                const res = await matchmaking.enviarConvite(
                  id,
                  nome,
                  slug,
                  trilhaNome,
                  dificuldade,
                  { apostaPa }
                );
                if (!res.success) {
                  setStatusMsg(res.error);
                  return;
                }
                setStatusMsg(
                  apostaPa > 0
                    ? `Convite enviado para ${nome} — vale ${apostaPa} PA!`
                    : `Convite enviado para ${nome}!`
                );
                router.push("/pratica/duelo");
              }}

              conviteEnviadoPara={matchmaking.conviteEnviado?.para_id ?? null}

              podeReenviarConvite={matchmaking.podeReenviarConvite}

              onCancelarConvite={matchmaking.cancelarConviteEnviado}

              desafiarDisabled={!matchmaking.conectado}
              autoDesafiarId={searchParams.get("desafiar")}

              loading={loading}

            />

          </div>

        </>

      ) : (

        <div className="space-y-4">

          {!chatComposing && (

          <div className="space-y-2">

            <h2 className="text-sm font-bold">Conversas</h2>

            <ConversasList

              conversas={conversas}

              loading={conversasLoading}

              selectedFriendId={selectedAmigo?.id}

              onSelect={selectChat}

            />

          </div>

          )}



          {amigos.length === 0 ? (

            <Card className="py-6 text-center">

              <p className="text-sm text-muted">

                Adicione amigos na aba Amigos para começar a conversar.

              </p>

            </Card>

          ) : (

            <AmigoChat

              amigos={amigos}

              currentUserId={userId}

              initialChatUserId={selectedAmigo?.id}

              initialUsername={chatUsername || selectedAmigo?.username}

              onAmigoChange={(id) => {

                if (id) selectChat(id);

              }}

              onMessagesRead={handleMessagesRead}

              onComposingChange={setChatComposing}

            />

          )}



          {!chatComposing && conversas.length === 0 && amigos.length > 0 && (

            <Card className="py-4 text-center">

              <p className="text-xs text-muted">

                Ou escolha um amigo no seletor acima para iniciar uma conversa.

              </p>

            </Card>

          )}

        </div>

      )}

    </div>

  );

}


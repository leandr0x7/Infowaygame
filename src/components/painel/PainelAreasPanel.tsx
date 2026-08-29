"use client";

import { useCallback, useEffect, useState } from "react";
import { Lock, Unlock, UserPlus, Users, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  painelAreaLiberarUsuario,
  painelAreaRevogarUsuario,
  painelBuscarUsuariosLiberacao,
  painelDefinirAreaModo,
  painelListarAreasConfig,
  type PainelAreaConfig,
  type PainelAreaModo,
} from "@/lib/data/areas-app";

const MODO_LABEL: Record<PainelAreaModo, string> = {
  todos: "Liberado para todos",
  bloqueado: "Bloqueado para todos",
  selecionados: "Só usuários selecionados",
};

const ROLE_LABEL: Record<string, string> = {
  student: "Aluno",
  teacher: "Professor",
  admin: "Admin",
};

function ModoBadge({ modo }: { modo: PainelAreaModo }) {
  const cls =
    modo === "todos"
      ? "text-emerald-300"
      : modo === "selecionados"
        ? "text-sky-300"
        : "text-red-300";
  return (
    <p className={`text-[10px] font-bold uppercase tracking-wide ${cls}`}>
      {MODO_LABEL[modo]}
    </p>
  );
}

function resolveAreaModo(
  area: Pick<PainelAreaConfig, "modo_liberacao" | "bloqueado">
): PainelAreaModo {
  return area.modo_liberacao ?? (area.bloqueado ? "bloqueado" : "todos");
}

function AreaRow({
  area,
  onRefresh,
  meuProfileId,
  meuUsername,
}: {
  area: PainelAreaConfig;
  onRefresh: () => Promise<void>;
  meuProfileId: string | null;
  meuUsername: string | null;
}) {
  const [expanded, setExpanded] = useState(area.modo_liberacao === "selecionados");
  const [busy, setBusy] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [sugestoes, setSugestoes] = useState<
    { id: string; username: string; display_name: string; role: string }[]
  >([]);
  const [buscando, setBuscando] = useState(false);

  const jaLiberado =
    meuProfileId != null &&
    area.usuarios.some((u) => u.profile_id === meuProfileId);

  async function setModo(modo: PainelAreaModo) {
    setErro(null);
    setBusy(`modo-${modo}`);
    const supabase = createClient();
    try {
      await painelDefinirAreaModo(supabase, area.chave, modo);
      if (modo === "selecionados") setExpanded(true);
      await onRefresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao alterar modo");
    } finally {
      setBusy(null);
    }
  }

  async function buscarUsuarios(termo: string) {
    if (termo.trim().length < 2) {
      setSugestoes([]);
      return;
    }
    setBuscando(true);
    const supabase = createClient();
    try {
      const rows = await painelBuscarUsuariosLiberacao(supabase, {
        busca: termo,
        limit: 8,
      });
      const ja = new Set(area.usuarios.map((u) => u.profile_id));
      setSugestoes(rows.filter((r) => !ja.has(r.id)));
    } catch {
      setSugestoes([]);
    } finally {
      setBuscando(false);
    }
  }

  async function adicionar(profileId: string) {
    setErro(null);
    setBusy(`add-${profileId}`);
    const supabase = createClient();
    try {
      await painelAreaLiberarUsuario(supabase, area.chave, profileId);
      setBusca("");
      setSugestoes([]);
      await onRefresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao liberar usuário");
    } finally {
      setBusy(null);
    }
  }

  async function remover(profileId: string) {
    setErro(null);
    setBusy(`rm-${profileId}`);
    const supabase = createClient();
    try {
      await painelAreaRevogarUsuario(supabase, area.chave, profileId);
      await onRefresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao remover usuário");
    } finally {
      setBusy(null);
    }
  }

  const modo = resolveAreaModo(area);

  const iconCls =
    modo === "todos"
      ? "bg-emerald-500/15 text-emerald-300"
      : modo === "selecionados"
        ? "bg-sky-500/15 text-sky-300"
        : "bg-red-500/15 text-red-300";

  return (
    <div className="rounded-xl border border-surface-border bg-background/40">
      <div className="flex flex-wrap items-start gap-3 px-3 py-2.5">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconCls}`}
        >
          {modo === "todos" ? (
            <Unlock size={16} />
          ) : (
            <Lock size={16} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{area.titulo}</p>
          <p className="text-[11px] leading-snug text-muted">{area.descricao}</p>
          <ModoBadge modo={modo} />
          {modo === "selecionados" && (
            <p className="mt-0.5 text-[10px] text-muted">
              {area.usuarios_liberados} usuário(s) com acesso
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant={modo === "todos" ? "primary" : "outline"}
            disabled={!!busy}
            onClick={() => void setModo("todos")}
          >
            Todos
          </Button>
          <Button
            size="sm"
            variant={modo === "selecionados" ? "primary" : "outline"}
            disabled={!!busy}
            onClick={() => void setModo("selecionados")}
          >
            Selecionados
          </Button>
          <Button
            size="sm"
            variant={modo === "bloqueado" ? "primary" : "outline"}
            disabled={!!busy}
            onClick={() => void setModo("bloqueado")}
          >
            Bloquear
          </Button>
        </div>
      </div>

      {(modo === "selecionados" || expanded) && (
        <div className="border-t border-surface-border/60 px-3 py-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-foreground"
          >
            <Users size={14} />
            {expanded ? "Ocultar usuários" : "Gerenciar usuários"}
          </button>

          {expanded && modo === "selecionados" && (
            <div className="space-y-3">
              {meuProfileId && !jaLiberado && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!!busy}
                  onClick={() => void adicionar(meuProfileId)}
                  className="w-full justify-center"
                >
                  Liberar minha conta
                  {meuUsername ? ` (@${meuUsername})` : ""}
                </Button>
              )}

              <div className="relative">
                <input
                  type="search"
                  value={busca}
                  onChange={(e) => {
                    const v = e.target.value;
                    setBusca(v);
                    void buscarUsuarios(v);
                  }}
                  placeholder="Buscar por nome ou @username (aluno, professor, admin)…"
                  className="w-full rounded-lg border border-surface-border bg-background px-3 py-2 text-sm outline-none focus:border-accent/50"
                />
                {buscando && (
                  <span className="absolute right-3 top-2.5 text-[10px] text-muted">
                    …
                  </span>
                )}
                {sugestoes.length > 0 && (
                  <ul className="absolute z-10 mt-1 max-h-40 w-full overflow-auto rounded-lg border border-surface-border bg-surface-elevated shadow-lg">
                    {sugestoes.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          disabled={!!busy}
                          onClick={() => void adicionar(s.id)}
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-background"
                        >
                          <UserPlus size={14} className="shrink-0 text-accent" />
                          <span className="font-medium">{s.display_name}</span>
                          <span className="text-muted">@{s.username}</span>
                          <span className="ml-auto rounded bg-background px-1.5 py-0.5 text-[9px] font-bold uppercase text-muted">
                            {ROLE_LABEL[s.role] ?? s.role}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {area.usuarios.length === 0 ? (
                <p className="text-xs text-muted">
                  Nenhum usuário liberado. Enquanto o modo for &quot;Selecionados&quot;,
                  só quem estiver na lista acessa esta área.
                </p>
              ) : (
                <ul className="space-y-1">
                  {area.usuarios.map((u) => (
                    <li
                      key={u.profile_id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-surface-border/60 px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{u.display_name}</p>
                        <p className="text-[10px] text-muted">@{u.username}</p>
                      </div>
                      <button
                        type="button"
                        disabled={busy === `rm-${u.profile_id}`}
                        onClick={() => void remover(u.profile_id)}
                        className="rounded-full p-1.5 text-muted hover:bg-red-500/10 hover:text-red-300"
                        aria-label={`Remover ${u.display_name}`}
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {modo !== "selecionados" && expanded && (
            <p className="text-xs text-muted">
              Mude para &quot;Selecionados&quot; para liberar usuários específicos.
            </p>
          )}
        </div>
      )}

      {erro && <p className="px-3 pb-2 text-xs text-red-400">{erro}</p>}
    </div>
  );
}

export function PainelAreasPanel() {
  const [areas, setAreas] = useState<PainelAreaConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [meuProfileId, setMeuProfileId] = useState<string | null>(null);
  const [meuUsername, setMeuUsername] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = createClient();
    try {
      const rows = await painelListarAreasConfig(supabase);
      setAreas(rows);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Falha ao carregar áreas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const supabase = createClient();
    void supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      setMeuProfileId(user.id);
      const { data: profile } = await supabase
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .maybeSingle();
      setMeuUsername(profile?.username ?? null);
    });
  }, []);

  return (
    <Card>
      <h3 className="text-sm font-bold uppercase tracking-wide text-muted">
        Áreas do app
      </h3>
      <p className="mt-1 text-xs text-muted">
        Libere para <strong className="font-semibold text-foreground/80">todos</strong>,
        bloqueie para todos, ou escolha{" "}
        <strong className="font-semibold text-foreground/80">usuários selecionados</strong>.
        Alunos, professores e admins podem ser incluídos. Vale na hora, sem publicar
        código.
      </p>
      {erro ? <p className="mt-2 text-xs text-red-400">{erro}</p> : null}
      <div className="mt-3 space-y-2">
        {loading && areas.length === 0 ? (
          <p className="text-sm text-muted">Carregando áreas…</p>
        ) : (
          areas.map((a) => (
            <AreaRow
              key={a.chave}
              area={a}
              onRefresh={load}
              meuProfileId={meuProfileId}
              meuUsername={meuUsername}
            />
          ))
        )}
      </div>
    </Card>
  );
}

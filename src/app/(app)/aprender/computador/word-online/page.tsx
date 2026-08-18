"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ComputadorBackLink } from "@/components/learn/ComputadorBackLink";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createClient } from "@/lib/supabase/client";
import {
  criarDocumentoWord,
  excluirDocumentoWord,
  listarDocumentosWord,
  type DocumentoWord,
} from "@/lib/data/documentos-word";

export default function WordOnlineListPage() {
  return (
    <Suspense fallback={<LearnSkeleton />}>
      <WordOnlineListInner />
    </Suspense>
  );
}

function WordOnlineListInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const creating = useRef(false);
  const [docs, setDocs] = useState<DocumentoWord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (searchParams.get("novo") !== "1" || creating.current) return;
    creating.current = true;
    void createAndOpen();
  }, [searchParams]);

  async function load() {
    const supabase = createClient();
    try {
      const list = await listarDocumentosWord(supabase);
      setDocs(list);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao carregar documentos");
    } finally {
      setLoading(false);
    }
  }

  async function createAndOpen() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setError("Faça login para criar um documento.");
      creating.current = false;
      return;
    }
    try {
      const doc = await criarDocumentoWord(supabase, user.id);
      router.replace(`/aprender/computador/word-online/${doc.id}`);
    } catch (e) {
      creating.current = false;
      setError(e instanceof Error ? e.message : "Erro ao criar documento");
    }
  }

  async function remove(id: string) {
    const supabase = createClient();
    await excluirDocumentoWord(supabase, id);
    setDocs((prev) => prev.filter((d) => d.id !== id));
  }

  if (loading) return <LearnSkeleton />;

  return (
    <div className="space-y-4">
      <ComputadorBackLink />
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Word Online</h1>
          <p className="text-sm text-muted mt-1">
            Crie documentos, edite à vontade e exporte quando terminar
          </p>
        </div>
        <Button variant="duolingo" size="sm" onClick={() => void createAndOpen()}>
          Novo
        </Button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {docs.length === 0 && !error ? (
        <Card className="py-8 text-center text-sm text-muted">
          Nenhum documento ainda. Toque em Novo para começar.
        </Card>
      ) : (
        <ul className="space-y-2">
          {docs.map((d) => (
            <li key={d.id}>
              <div className="flex items-center gap-2 rounded-2xl border border-sky-500/25 bg-surface-elevated p-3">
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() =>
                    router.push(`/aprender/computador/word-online/${d.id}`)
                  }
                >
                  <p className="truncate font-semibold">{d.titulo}</p>
                  <p className="text-[11px] text-muted">
                    {d.updated_at
                      ? new Date(d.updated_at).toLocaleString("pt-BR")
                      : ""}
                  </p>
                </button>
                <button
                  type="button"
                  className="text-xs text-muted hover:text-red-400"
                  onClick={() => void remove(d.id)}
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

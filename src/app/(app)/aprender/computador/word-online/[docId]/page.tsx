"use client";

import { use, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { LearnSkeleton } from "@/components/learn/LearnSkeleton";
import { ComputadorBackLink } from "@/components/learn/ComputadorBackLink";
import { createClient } from "@/lib/supabase/client";
import {
  obterDocumentoWord,
  type DocumentoWord,
} from "@/lib/data/documentos-word";

const WordStudio = dynamic(
  () =>
    import("@/components/word-online/WordStudio").then(
      (module) => module.WordStudio
    ),
  { ssr: false, loading: () => <LearnSkeleton /> }
);

interface PageProps {
  params: Promise<{ docId: string }>;
}

export default function WordOnlineEditorPage({ params }: PageProps) {
  const { docId } = use(params);
  const [doc, setDoc] = useState<DocumentoWord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    void obterDocumentoWord(supabase, docId)
      .then((row) => {
        if (!row) setError("Documento não encontrado.");
        else setDoc(row);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : "Erro ao abrir");
      });
  }, [docId]);

  if (error) {
    return (
      <div className="space-y-4 py-8">
        <ComputadorBackLink
          href="/aprender/computador/word-online"
          label="Word Online"
        />
        <p className="text-center text-sm text-muted">{error}</p>
      </div>
    );
  }

  if (!doc) return <LearnSkeleton />;

  return <WordStudio doc={doc} />;
}

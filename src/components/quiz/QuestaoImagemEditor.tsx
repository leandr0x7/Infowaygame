"use client";

import { useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import {
  removeQuestaoImagemFile,
  uploadQuestaoImagem,
  validateQuestaoImagemFile,
} from "@/lib/quiz/questao-imagem";

interface QuestaoImagemEditorProps {
  supabase: SupabaseClient;
  /** Se já existe questão, envia na hora. Senão, só escolhe o arquivo. */
  questaoId?: string | null;
  imagemUrl?: string | null;
  imagemLegenda?: string | null;
  onLegendaChange?: (legenda: string) => void;
  onFilePicked?: (file: File | null) => void;
  onUrlChange?: (url: string | null) => void;
  compact?: boolean;
}

export function QuestaoImagemEditor({
  supabase,
  questaoId,
  imagemUrl,
  imagemLegenda,
  onLegendaChange,
  onFilePicked,
  onUrlChange,
  compact,
}: QuestaoImagemEditorProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const shown = preview || imagemUrl || "";

  async function handleFile(file: File | null) {
    setError("");
    if (!file) {
      setPreview(null);
      onFilePicked?.(null);
      return;
    }
    const invalid = validateQuestaoImagemFile(file);
    if (invalid) {
      setError(invalid);
      return;
    }
    setPreview(URL.createObjectURL(file));
    onFilePicked?.(file);

    if (!questaoId) return;

    setBusy(true);
    try {
      const url = await uploadQuestaoImagem(supabase, questaoId, file);
      if (imagemUrl) {
        await removeQuestaoImagemFile(supabase, imagemUrl);
      }
      const { error: updErr } = await supabase
        .from("questoes")
        .update({
          imagem_url: url,
          imagem_legenda: imagemLegenda?.trim() || null,
        })
        .eq("id", questaoId);
      if (updErr) throw new Error(updErr.message);
      onUrlChange?.(url);
      setPreview(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao enviar a imagem.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    setError("");
    onFilePicked?.(null);
    setPreview(null);
    if (!questaoId) {
      onUrlChange?.(null);
      return;
    }
    setBusy(true);
    try {
      await removeQuestaoImagemFile(supabase, imagemUrl);
      const { error: updErr } = await supabase
        .from("questoes")
        .update({ imagem_url: null, imagem_legenda: null })
        .eq("id", questaoId);
      if (updErr) throw new Error(updErr.message);
      onUrlChange?.(null);
      onLegendaChange?.("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao remover a imagem.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={compact ? "space-y-2" : "space-y-3"}>
      <p className="text-sm text-muted font-medium">
        Referência visual{" "}
        <span className="font-normal text-muted/80">(opcional)</span>
      </p>
      {shown ? (
        <div className="overflow-hidden rounded-xl border border-surface-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={shown}
            alt={imagemLegenda || "Referência visual"}
            className="max-h-40 w-full object-contain bg-black/20"
          />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-surface-elevated px-3 py-1.5 text-xs font-medium hover:bg-surface-border disabled:opacity-50"
        >
          {busy ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <ImagePlus size={14} />
          )}
          {shown ? "Trocar imagem" : "Enviar imagem"}
        </button>
        {shown ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleRemove()}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-400/10 disabled:opacity-50"
          >
            <Trash2 size={14} />
            Remover
          </button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null;
          void handleFile(file);
          e.target.value = "";
        }}
      />
      {onLegendaChange && (shown || !questaoId) ? (
        <input
          type="text"
          value={imagemLegenda ?? ""}
          onChange={(e) => onLegendaChange(e.target.value)}
          onBlur={async () => {
            if (!questaoId) return;
            await supabase
              .from("questoes")
              .update({ imagem_legenda: imagemLegenda?.trim() || null })
              .eq("id", questaoId);
          }}
          placeholder="Legenda (opcional)"
          className="w-full px-3 py-2 rounded-xl bg-surface-elevated border border-surface-border text-sm"
        />
      ) : null}
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}

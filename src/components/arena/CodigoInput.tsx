"use client";

/**
 * Código de sala/dinâmica/campeonato.
 * Não reescreve o valor a cada tecla: no Android (Gboard) trocar para
 * maiúsculas durante a digitação quebra a composição e duplica letras —
 * era o "código inválido" na 1ª tentativa. Mostra em maiúsculas por CSS e
 * normaliza só no envio.
 */
export function normalizarCodigo(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

export function CodigoInput({
  value,
  onChange,
  onEnter,
  placeholder,
  className = "",
}: {
  value: string;
  onChange: (v: string) => void;
  onEnter?: () => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onEnter?.();
      }}
      placeholder={placeholder}
      autoCapitalize="characters"
      autoCorrect="off"
      autoComplete="off"
      spellCheck={false}
      enterKeyHint="go"
      maxLength={16}
      className={`min-w-0 flex-1 rounded-xl border border-surface-border bg-surface-elevated px-3 py-2 font-mono text-lg uppercase tracking-widest placeholder:normal-case placeholder:tracking-normal ${className}`}
    />
  );
}

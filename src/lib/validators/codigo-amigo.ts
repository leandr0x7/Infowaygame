/** Formato do ID de aluno: INFO- + dígitos sequenciais (ex.: INFO-0001) */
export const CODIGO_AMIGO_REGEX = /^INFO-\d{4,}$/;

export function formatCodigoAmigoInput(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!cleaned) return "";

  if (cleaned.startsWith("INFO")) {
    const digits = cleaned.slice(4).replace(/\D/g, "").slice(0, 8);
    return digits ? `INFO-${digits}` : "INFO-";
  }

  if ("INFO".startsWith(cleaned) || (cleaned.length <= 3 && cleaned.startsWith("I"))) {
    return cleaned;
  }

  const digits = cleaned.replace(/\D/g, "").slice(0, 8);
  return digits ? `INFO-${digits}` : "INFO-";
}

export function isValidCodigoAmigo(codigo: string): boolean {
  return CODIGO_AMIGO_REGEX.test(codigo.trim().toUpperCase());
}

export function normalizeCodigoAmigo(raw: string): string {
  return formatCodigoAmigoInput(raw.trim());
}

/** Sugestão visual do formato correto com base no que o usuário digitou */
export function sugestaoCodigoAmigo(raw: string): string {
  const formatted = formatCodigoAmigoInput(raw);
  if (isValidCodigoAmigo(formatted)) return formatted;

  const digits = raw.toUpperCase().replace(/\D/g, "").slice(0, 4);
  const padded = (digits + "0001").slice(0, 4);
  return `INFO-${padded}`;
}

export function erroFormatoCodigoAmigo(raw: string): string | null {
  const formatted = normalizeCodigoAmigo(raw);
  if (isValidCodigoAmigo(formatted)) return null;
  return `Use o formato INFO-0001 (ID com números após INFO-)`;
}

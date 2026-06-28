/** Formato do código de amigo: INFO- + 4 caracteres alfanuméricos */
export const CODIGO_AMIGO_REGEX = /^INFO-[A-Z0-9]{4}$/;

export function formatCodigoAmigoInput(raw: string): string {
  const alnum = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!alnum) return "";

  if (alnum.startsWith("INFO")) {
    const suffix = alnum.slice(4, 8);
    return suffix ? `INFO-${suffix}` : "INFO-";
  }

  if ("INFO".startsWith(alnum) || (alnum.length <= 3 && alnum.startsWith("I"))) {
    return alnum;
  }

  return `INFO-${alnum.slice(0, 4)}`;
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

  const alnum = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const suffix = (alnum.startsWith("INFO") ? alnum.slice(4) : alnum).slice(0, 4);
  const padded = (suffix + "XXXX").slice(0, 4);
  return `INFO-${padded}`;
}

export function erroFormatoCodigoAmigo(raw: string): string | null {
  const formatted = normalizeCodigoAmigo(raw);
  if (isValidCodigoAmigo(formatted)) return null;
  return `Use exatamente este formato: ${sugestaoCodigoAmigo(raw)}`;
}

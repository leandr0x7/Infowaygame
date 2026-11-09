export type SupabaseConnectionError = {
  error: string;
  detail: string;
  hint: string;
};

function errorDetailChain(err: unknown): string {
  const parts: string[] = [];
  let current: unknown = err;
  for (let i = 0; i < 4 && current; i++) {
    if (current instanceof Error) {
      parts.push(current.message);
      current = current.cause;
    } else {
      parts.push(String(current));
      break;
    }
  }
  return parts.join(" | ");
}

function isSslCertificateError(detail: string): boolean {
  return /certificate|UNABLE_TO_VERIFY|SELF_SIGNED|CERT_|SSL/i.test(detail);
}

export function supabaseConnectionError(err: unknown): SupabaseConnectionError {
  const detail = errorDetailChain(err);

  if (isSslCertificateError(detail)) {
    return {
      error: "Falha de conexão com Supabase (certificado SSL)",
      detail,
      hint:
        "Seu PC não confia no certificado HTTPS do Supabase (comum com antivírus, proxy ou certificados desatualizados). Para desenvolvimento local: adicione DEV_INSECURE_SSL=1 no .env.local e reinicie npm run dev. Em produção (Vercel) isso não ocorre.",
    };
  }

  return {
    error: "Falha de conexão com Supabase",
    detail,
    hint: "Verifique internet, firewall ou antivírus",
  };
}

export function formatApiErrorMessage(
  data: {
    error?: unknown;
    hint?: unknown;
    title?: unknown;
  },
  status?: number
): string {
  const base =
    typeof data.error === "string"
      ? data.error
      : `Erro inesperado${status ? ` (código ${status})` : ""}`;
  const hint = typeof data.hint === "string" ? data.hint : "";
  return hint ? `${base} ${hint}` : base;
}

export function formatSignupApiError(data: {
  error?: unknown;
  hint?: unknown;
  title?: unknown;
}): { title?: string; message: string } {
  return {
    title: typeof data.title === "string" ? data.title : undefined,
    message: formatApiErrorMessage(data),
  };
}

export type ParsedAuthSignup = {
  userId: string | null;
  accessToken: string | null;
  refreshToken: string | null;
  /** Usuário criado, mas sem sessão (confirmação de e-mail pendente). */
  emailConfirmationPending: boolean;
  responseKeys: string[];
};

/** Extrai user/session do corpo bruto do GoTrue POST /auth/v1/signup. */
export function parseAuthSignupResponse(
  signData: Record<string, unknown>
): ParsedAuthSignup {
  const responseKeys = Object.keys(signData);

  let accessToken: string | null = null;
  let refreshToken: string | null = null;

  if (typeof signData.access_token === "string") {
    accessToken = signData.access_token;
    refreshToken =
      typeof signData.refresh_token === "string" ? signData.refresh_token : null;
  } else if (signData.session && typeof signData.session === "object") {
    const session = signData.session as Record<string, unknown>;
    if (typeof session.access_token === "string") {
      accessToken = session.access_token;
      refreshToken =
        typeof session.refresh_token === "string" ? session.refresh_token : null;
    }
  }

  let userId: string | null = null;
  if (signData.user && typeof signData.user === "object" && "id" in signData.user) {
    userId = String((signData.user as { id: string }).id);
  } else if (typeof signData.id === "string" && signData.aud) {
    userId = signData.id;
  }

  return {
    userId,
    accessToken,
    refreshToken,
    emailConfirmationPending: Boolean(userId && !accessToken),
    responseKeys,
  };
}

export function describeAuthSignupEmptyResponse(
  signData: Record<string, unknown>,
  parsed: ParsedAuthSignup
): string {
  const code = signData.error_code ?? signData.code;
  if (code === "user_already_exists" || signData.msg === "User already registered") {
    return "Este e-mail já está cadastrado. Tente fazer login ou use outro e-mail.";
  }
  if (parsed.responseKeys.length === 0) {
    return "Supabase não retornou dados do usuário (resposta vazia). Verifique Auth no painel Supabase.";
  }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return "Conta pode exigir confirmação de e-mail. Adicione SUPABASE_SERVICE_ROLE_KEY no servidor ou desative confirmação de e-mail no Supabase (Auth → Providers → Email).";
  }
  return "Conta não criada. Verifique se o e-mail já existe no Supabase ou tente novamente.";
}

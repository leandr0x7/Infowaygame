/** Mensagens de cadastro em português claro — exibidas na tela, não no console. */

export function toUserAuthSignupError(
  signData: Record<string, unknown>,
  httpStatus?: number
): string {
  const code = String(signData.error_code ?? signData.code ?? "");
  const raw = String(
    signData.msg ?? signData.message ?? signData.error_description ?? ""
  );

  const byCode: Record<string, string> = {
    user_already_exists:
      "Este e-mail já está cadastrado. Faça login ou use outro e-mail.",
    email_exists:
      "Este e-mail já está cadastrado. Faça login ou use outro e-mail.",
    weak_password:
      "Senha fraca. Use pelo menos 6 caracteres (letras e números).",
    invalid_email: "E-mail inválido. Verifique o endereço digitado.",
    signup_disabled:
      "Novos cadastros estão desativados no momento. Tente mais tarde.",
    over_email_send_rate_limit:
      "Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.",
    validation_failed: "Dados inválidos. Confira e-mail, senha e nome de usuário.",
  };

  if (byCode[code]) return byCode[code];

  if (/already registered|already been registered/i.test(raw)) {
    return byCode.user_already_exists;
  }
  if (/password.*(short|weak|least|characters)/i.test(raw)) {
    return byCode.weak_password;
  }
  if (/invalid.*email/i.test(raw)) {
    return byCode.invalid_email;
  }

  if (httpStatus === 422) {
    return "Dados inválidos. Verifique e-mail, senha e usuário (@nome).";
  }

  if (raw && !/^error$/i.test(raw)) {
    return raw;
  }

  return "Não foi possível criar a conta. Verifique e-mail e senha e tente novamente.";
}

export function toUserSignupEmptyAuthResponse(
  signData: Record<string, unknown>,
  parsed: { responseKeys: string[]; emailConfirmationPending: boolean }
): string {
  const code = String(signData.error_code ?? signData.code ?? "");
  if (code === "user_already_exists") {
    return "Este e-mail já está cadastrado. Faça login ou use outro e-mail.";
  }

  if (parsed.emailConfirmationPending) {
    return "Conta criada, mas é preciso confirmar o e-mail antes de continuar. Verifique sua caixa de entrada e o spam.";
  }

  if (parsed.responseKeys.length === 0) {
    return "Não foi possível criar a conta. O e-mail pode já estar em uso — tente fazer login ou use outro endereço.";
  }

  return "Não foi possível criar a conta. Tente outro e-mail ou faça login se já tiver cadastro.";
}

export function toUserInviteCodeError(audience: "student" | "teacher"): string {
  return audience === "teacher"
    ? "Código de professor inválido ou expirado. Confira com a coordenação."
    : "Código INFO2026 inválido ou expirado. Confira com seu professor.";
}

export function toUserTurmaSelectionError(): string {
  return "Selecione professor, dia e horário da turma antes de criar a conta.";
}

export function toUserRedeemError(error: string): string {
  const map: Record<string, string> = {
    "Não autenticado":
      "Sessão expirada durante o cadastro. Tente criar a conta novamente.",
    "Turma já vinculada":
      "Esta conta já tem turma vinculada. Faça login em vez de criar outra conta.",
    "Código inválido ou expirado":
      "Código INFO2026 inválido ou expirado. Confira com seu professor.",
    "Selecione sua turma":
      "Selecione professor, dia e horário da turma.",
    "Turma inválida":
      "Combinação de professor, dia e horário inválida. Escolha novamente.",
    "Código sem turma vinculada":
      "Este código não está vinculado a uma turma. Peça ajuda ao professor.",
  };

  const trimmed = error.trim();
  if (map[trimmed]) return map[trimmed];

  if (/turma/i.test(trimmed)) {
    return `Não foi possível vincular sua turma: ${trimmed}`;
  }

  return `Conta criada, mas houve um problema ao finalizar: ${trimmed}`;
}

export function toUserRedeemWithoutSessionError(): string {
  return "Conta criada! Confirme seu e-mail (se solicitado) e faça login para concluir o vínculo com a turma.";
}

export type SignupErrorPayload = {
  error: string;
  /** Título curto opcional para o banner na UI */
  title?: string;
};

export function signupError(
  message: string,
  title = "Não foi possível criar a conta"
): SignupErrorPayload {
  return { error: message, title };
}

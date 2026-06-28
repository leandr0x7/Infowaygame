interface SignupErrorBannerProps {
  title?: string;
  message: string;
}

/** Erro visível na tela de cadastro — explica o motivo ao aluno/professor. */
export function SignupErrorBanner({ title, message }: SignupErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-400/50 bg-red-500/10 px-4 py-3 space-y-1"
    >
      <p className="text-sm font-semibold text-red-300">
        {title ?? "Não foi possível criar a conta"}
      </p>
      <p className="text-sm text-red-200/90 leading-relaxed">{message}</p>
    </div>
  );
}

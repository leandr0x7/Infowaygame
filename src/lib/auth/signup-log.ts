const SERVER_PREFIX = "[signup]";
const VALIDATE_INVITE_PREFIX = "[validate-invite]";

/** Email domain only — never log full address or password. */
export function emailDomain(email: unknown): string | undefined {
  if (typeof email !== "string" || !email.includes("@")) return undefined;
  return email.split("@")[1]?.toLowerCase();
}

/** Last 4 chars of invite code for correlation without exposing full code. */
export function inviteCodeHint(code: unknown): string | undefined {
  if (typeof code !== "string") return undefined;
  const trimmed = code.trim();
  if (trimmed.length < 4) return "too_short";
  return `…${trimmed.slice(-4)}`;
}

export function logSignupFailure(
  step: string,
  context: Record<string, unknown> = {}
) {
  console.error(SERVER_PREFIX, step, context);
}

export function logValidateInviteFailure(
  step: string,
  context: Record<string, unknown> = {}
) {
  console.error(VALIDATE_INVITE_PREFIX, step, context);
}

/** Dev-only client logs for signup UI failures. */
export function logSignupClientFailure(
  role: "teacher" | "student" | "complete-profile",
  step: string,
  details: Record<string, unknown> = {}
) {
  if (process.env.NODE_ENV !== "development") return;
  console.warn(`[signup:${role}]`, step, details);
}

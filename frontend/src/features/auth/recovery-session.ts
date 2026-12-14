export const PASSWORD_RECOVERY_MARKER = "nutriland.password-recovery";

export type AuthCallbackHint =
  | { kind: "none" }
  | { kind: "error"; message: string }
  | { kind: "recovery" }
  | { kind: "token_hash"; tokenHash: string };

type RecoverySessionClient = {
  auth: {
    getSession: () => Promise<{
      data: { session: unknown };
      error: { message: string } | null;
    }>;
    verifyOtp?: (params: { token_hash: string; type: "recovery" }) => Promise<{
      data: { session: unknown };
      error: { message: string } | null;
    }>;
  };
};

const TOKEN_PATTERN = /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/g;

let callbackHint: AuthCallbackHint = { kind: "none" };

export function sanitizeAuthMessage(message: string): string {
  let visible = "";
  for (const char of message) {
    visible += char.charCodeAt(0) >= 32 ? char : " ";
  }
  return visible
    .replace(TOKEN_PATTERN, "[token]")
    .replace(/\b(sb_secret_|sb_publishable_)[A-Za-z0-9_-]+/gi, "[secret]")
    .replace(/bearer\s+\S+/gi, "bearer [token]")
    .trim()
    .slice(0, 240);
}

export function parseAuthCallback(href: string): AuthCallbackHint {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return { kind: "none" };
  }
  const hash = new URLSearchParams(url.hash.startsWith("#") ? url.hash.slice(1) : url.hash);
  const read = (key: string) => hash.get(key) ?? url.searchParams.get(key);
  const errorDescription = read("error_description");
  const error = read("error");
  const errorCode = read("error_code");
  if (error || errorDescription || errorCode) {
    return {
      kind: "error",
      message: sanitizeAuthMessage(errorDescription || error || errorCode || ""),
    };
  }
  const type = read("type");
  const tokenHash = read("token_hash");
  if (type === "recovery" && tokenHash) return { kind: "token_hash", tokenHash };
  if (type === "recovery") return { kind: "recovery" };
  return { kind: "none" };
}

export function rememberAuthCallback(href: string): void {
  callbackHint = parseAuthCallback(href);
}

export function resetAuthCallbackState(): void {
  callbackHint = { kind: "none" };
  clearPasswordRecovery();
}

function browserStorage(): Storage | null {
  if (typeof sessionStorage === "undefined") return null;
  return sessionStorage;
}

export function markPasswordRecovery(): void {
  browserStorage()?.setItem(PASSWORD_RECOVERY_MARKER, "1");
}

export function clearPasswordRecovery(): void {
  browserStorage()?.removeItem(PASSWORD_RECOVERY_MARKER);
}

export function hasPasswordRecoveryMarker(): boolean {
  return browserStorage()?.getItem(PASSWORD_RECOVERY_MARKER) === "1";
}

export function applyRecoveryAuthEvent(event: string): "redirect" | "stay" {
  if (event === "PASSWORD_RECOVERY") {
    markPasswordRecovery();
    return "redirect";
  }
  if (event === "SIGNED_IN" || event === "SIGNED_OUT") clearPasswordRecovery();
  return "stay";
}

export async function inspectRecoverySession(
  client: RecoverySessionClient,
): Promise<{ active: boolean; message: string }> {
  const hint = callbackHint;
  if (hint.kind === "error") {
    clearPasswordRecovery();
    return { active: false, message: hint.message || "Auth session missing!" };
  }
  if (hint.kind === "token_hash") {
    if (!client.auth.verifyOtp) return { active: false, message: "Auth session missing!" };
    const verified = await client.auth.verifyOtp({ token_hash: hint.tokenHash, type: "recovery" });
    callbackHint = { kind: "none" };
    if (verified.error || !verified.data.session) {
      return { active: false, message: verified.error?.message ?? "Auth session missing!" };
    }
    markPasswordRecovery();
    return { active: true, message: "" };
  }

  const { data, error } = await client.auth.getSession();
  if (error) return { active: false, message: error.message };
  if (!data.session) return { active: false, message: "Auth session missing!" };
  if (hint.kind === "recovery" || hasPasswordRecoveryMarker()) {
    markPasswordRecovery();
    return { active: true, message: "" };
  }
  return { active: false, message: "Auth session missing!" };
}

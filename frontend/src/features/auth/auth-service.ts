import type {
  CustomerSignupInput,
  LoginInput,
  PasswordRecoveryInput,
  PasswordUpdateInput,
} from "@nutriland/shared";

import { sanitizeAuthMessage } from "./recovery-session.ts";

export type AuthActionResult =
  | { status: "unconfigured" }
  | { status: "ok"; hasSession: boolean }
  | { status: "error"; message: string };

type AuthError = { message: string } | null;

export type PasswordAuthClient = {
  signInWithPassword: (credentials: {
    email: string;
    password: string;
  }) => Promise<{ error: AuthError; session: unknown }>;
  signUp: (credentials: {
    email: string;
    password: string;
    options?: { data?: { full_name: string } };
  }) => Promise<{ error: AuthError; session: unknown }>;
  resetPasswordForEmail: (
    email: string,
    options: { redirectTo: string },
  ) => Promise<{ error: AuthError }>;
  updatePassword: (password: string) => Promise<{ error: AuthError }>;
  readRecoverySession: () => Promise<{ active: boolean; error: AuthError }>;
  signOut: () => Promise<{ error: AuthError }>;
};

export function mapAuthError(message: string): string {
  const sanitized = sanitizeAuthMessage(message);
  const normalized = sanitized.toLowerCase();
  if (normalized.includes("invalid login") || normalized.includes("invalid credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (normalized.includes("already") && !normalized.includes("expired")) {
    return "Ya existe una cuenta con ese correo.";
  }
  if (normalized.includes("not confirmed")) {
    return "El correo todavía no está confirmado.";
  }
  if (normalized.includes("session missing")) {
    return "No hay una sesión de recuperación vigente. Abre de nuevo el enlace del correo.";
  }
  if (normalized.includes("expired") || normalized.includes("otp_expired")) {
    return "El enlace expiró o ya se usó. Solicita uno nuevo.";
  }
  if (
    normalized.includes("redirect") &&
    (normalized.includes("not allowed") || normalized.includes("invalid"))
  ) {
    return "La dirección de retorno no está permitida para recuperar la contraseña.";
  }
  if (sanitized.length === 0) return "No se pudo completar la operación de autenticación.";
  return sanitized;
}

export async function signInWithPassword(
  client: PasswordAuthClient | null,
  input: LoginInput,
): Promise<AuthActionResult> {
  if (!client) return { status: "unconfigured" };
  const result = await client.signInWithPassword({ email: input.email, password: input.password });
  if (result.error) return { status: "error", message: mapAuthError(result.error.message) };
  return { status: "ok", hasSession: result.session !== null };
}

export async function signUpCustomer(
  client: PasswordAuthClient | null,
  input: CustomerSignupInput,
): Promise<AuthActionResult> {
  if (!client) return { status: "unconfigured" };
  const result = await client.signUp({
    email: input.email,
    password: input.password,
    options: { data: { full_name: input.fullName } },
  });
  if (result.error) return { status: "error", message: mapAuthError(result.error.message) };
  return { status: "ok", hasSession: result.session !== null };
}

export async function requestPasswordRecovery(
  client: PasswordAuthClient | null,
  input: PasswordRecoveryInput,
  redirectTo: string,
): Promise<AuthActionResult> {
  if (!client) return { status: "unconfigured" };
  const result = await client.resetPasswordForEmail(input.email, { redirectTo });
  if (result.error) return { status: "error", message: mapAuthError(result.error.message) };
  return { status: "ok", hasSession: false };
}

export async function updatePassword(
  client: PasswordAuthClient | null,
  input: PasswordUpdateInput,
): Promise<AuthActionResult> {
  if (!client) return { status: "unconfigured" };
  const recovery = await client.readRecoverySession();
  if (!recovery.active) {
    return {
      status: "error",
      message: mapAuthError(recovery.error?.message ?? "Auth session missing!"),
    };
  }
  const result = await client.updatePassword(input.password);
  if (result.error) return { status: "error", message: mapAuthError(result.error.message) };
  return { status: "ok", hasSession: true };
}

export async function signOut(client: PasswordAuthClient | null): Promise<AuthActionResult> {
  if (!client) return { status: "unconfigured" };
  const result = await client.signOut();
  if (result.error) return { status: "error", message: mapAuthError(result.error.message) };
  return { status: "ok", hasSession: false };
}

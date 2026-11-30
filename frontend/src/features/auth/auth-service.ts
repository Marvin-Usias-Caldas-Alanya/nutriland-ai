import type {
  CustomerSignupInput,
  LoginInput,
  PasswordRecoveryInput,
  PasswordUpdateInput,
} from "@nutriland/shared";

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
  signOut: () => Promise<{ error: AuthError }>;
};

export function mapAuthError(message: string): string {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login") || normalized.includes("invalid credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (normalized.includes("already")) {
    return "Ya existe una cuenta con ese correo.";
  }
  return "No se pudo completar la operación de autenticación.";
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

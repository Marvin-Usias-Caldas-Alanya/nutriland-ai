import { describe, expect, it } from "vitest";

import {
  mapAuthError,
  requestPasswordRecovery,
  signInWithPassword,
  signOut,
  signUpCustomer,
  updatePassword,
  type PasswordAuthClient,
} from "@/features/auth/auth-service.ts";

const input = {
  email: "cliente@example.com",
  password: "clave-segura",
  fullName: "Cliente de prueba",
};

function client(overrides: Partial<PasswordAuthClient> = {}): PasswordAuthClient {
  return {
    signInWithPassword: async () => ({ error: null, session: { id: "session" } }),
    signUp: async () => ({ error: null, session: null }),
    resetPasswordForEmail: async () => ({ error: null }),
    updatePassword: async () => ({ error: null }),
    readRecoverySession: async () => ({ active: true, error: null }),
    signOut: async () => ({ error: null }),
    ...overrides,
  };
}

describe("servicio de autenticación", () => {
  it("traduce los errores frecuentes y muestra el error específico sin secretos", () => {
    expect(mapAuthError("Invalid login credentials")).toBe("Correo o contraseña incorrectos.");
    expect(mapAuthError("User already registered")).toBe("Ya existe una cuenta con ese correo.");
    expect(mapAuthError("Email not confirmed")).toBe("El correo todavía no está confirmado.");
    expect(mapAuthError("Auth session missing!")).toBe(
      "No hay una sesión de recuperación vigente. Abre de nuevo el enlace del correo.",
    );
    expect(mapAuthError("Email link is invalid or has expired")).toBe(
      "El enlace expiró o ya se usó. Solicita uno nuevo.",
    );
    expect(mapAuthError("timeout")).toBe("timeout");
    expect(mapAuthError("   ")).toBe("No se pudo completar la operación de autenticación.");
    expect(mapAuthError("bearer eyJhbGciOi.payload.signature fallo")).toBe("bearer [token] fallo");
    expect(mapAuthError("sb_secret_supersecret")).toBe("[secret]");
  });

  it("no informa éxito cuando no hay cliente", async () => {
    await expect(signInWithPassword(null, input)).resolves.toEqual({ status: "unconfigured" });
    await expect(signUpCustomer(null, input)).resolves.toEqual({ status: "unconfigured" });
    await expect(requestPasswordRecovery(null, input, "http://127.0.0.1:5173")).resolves.toEqual({
      status: "unconfigured",
    });
    await expect(updatePassword(null, input)).resolves.toEqual({ status: "unconfigured" });
    await expect(signOut(null)).resolves.toEqual({ status: "unconfigured" });
  });

  it("distingue sesión real, registro pendiente y cierre", async () => {
    await expect(signInWithPassword(client(), input)).resolves.toEqual({
      status: "ok",
      hasSession: true,
    });
    await expect(
      signInWithPassword(
        client({ signInWithPassword: async () => ({ error: null, session: null }) }),
        input,
      ),
    ).resolves.toEqual({ status: "ok", hasSession: false });
    await expect(signUpCustomer(client(), input)).resolves.toEqual({
      status: "ok",
      hasSession: false,
    });
    await expect(signOut(client())).resolves.toEqual({ status: "ok", hasSession: false });
  });

  it("envía el correo de recuperación al destino indicado y no inventa la sesión", async () => {
    let redirectTo = "";
    const result = await requestPasswordRecovery(
      client({
        resetPasswordForEmail: async (_email, options) => {
          redirectTo = options.redirectTo;
          return { error: null };
        },
      }),
      input,
      "http://127.0.0.1:5173/actualizar-contrasena",
    );

    expect(redirectTo).toBe("http://127.0.0.1:5173/actualizar-contrasena");
    expect(result).toEqual({ status: "ok", hasSession: false });
  });

  it("propaga el fallo específico del SDK al actualizar la contraseña", async () => {
    const result = await updatePassword(
      client({
        updatePassword: async () => ({ error: { message: "Auth session missing" } }),
      }),
      input,
    );

    expect(result).toEqual({
      status: "error",
      message: "No hay una sesión de recuperación vigente. Abre de nuevo el enlace del correo.",
    });
  });

  it("no llama a updateUser si no hay sesión de recuperación", async () => {
    let updates = 0;
    const result = await updatePassword(
      client({
        readRecoverySession: async () => ({
          active: false,
          error: { message: "Auth session missing!" },
        }),
        updatePassword: async () => {
          updates += 1;
          return { error: null };
        },
      }),
      input,
    );

    expect(updates).toBe(0);
    expect(result).toEqual({
      status: "error",
      message: "No hay una sesión de recuperación vigente. Abre de nuevo el enlace del correo.",
    });
  });
});

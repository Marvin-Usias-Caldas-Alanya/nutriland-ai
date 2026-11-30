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
    signOut: async () => ({ error: null }),
    ...overrides,
  };
}

describe("servicio de autenticación", () => {
  it("traduce los errores frecuentes y conserva un mensaje genérico", () => {
    expect(mapAuthError("Invalid login credentials")).toBe("Correo o contraseña incorrectos.");
    expect(mapAuthError("User already registered")).toBe("Ya existe una cuenta con ese correo.");
    expect(mapAuthError("timeout")).toBe("No se pudo completar la operación de autenticación.");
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

  it("propaga el fallo del SDK al actualizar la contraseña", async () => {
    const result = await updatePassword(
      client({
        updatePassword: async () => ({ error: { message: "Auth session missing" } }),
      }),
      input,
    );

    expect(result.status).toBe("error");
  });
});

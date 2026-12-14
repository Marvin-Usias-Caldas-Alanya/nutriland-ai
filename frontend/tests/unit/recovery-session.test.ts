import { describe, expect, it } from "vitest";

import {
  applyRecoveryAuthEvent,
  hasPasswordRecoveryMarker,
  inspectRecoverySession,
  parseAuthCallback,
  PASSWORD_RECOVERY_MARKER,
  rememberAuthCallback,
  resetAuthCallbackState,
} from "@/features/auth/recovery-session.ts";

const token =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U";

function sessionClient(session: unknown, error: { message: string } | null = null) {
  return {
    auth: {
      getSession: async () => ({ data: { session }, error }),
    },
  };
}

describe("sesión de recuperación", () => {
  it("reconoce el enlace y no conserva el token", () => {
    resetAuthCallbackState();
    const href = `https://nutriland-ai.vercel.app/actualizar-contrasena#access_token=${token}&refresh_token=refresh-secret&type=recovery`;
    const hint = parseAuthCallback(href);
    expect(hint).toEqual({ kind: "recovery" });
    expect(JSON.stringify(hint)).not.toContain("eyJ");
    expect(JSON.stringify(hint)).not.toContain("refresh-secret");

    const error = parseAuthCallback(
      "https://nutriland-ai.vercel.app/actualizar-contrasena#error_description=Email+link+is+invalid+or+has+expired&error_code=otp_expired",
    );
    expect(error).toEqual({
      kind: "error",
      message: "Email link is invalid or has expired",
    });
    expect(parseAuthCallback("https://nutriland-ai.vercel.app/iniciar-sesion")).toEqual({
      kind: "none",
    });
  });

  it("no trata una sesión normal como recuperación", async () => {
    resetAuthCallbackState();
    rememberAuthCallback("https://nutriland-ai.vercel.app/actualizar-contrasena");
    const blocked = await inspectRecoverySession(sessionClient({ user: { id: "1" } }));
    expect(blocked).toEqual({ active: false, message: "Auth session missing!" });

    rememberAuthCallback(
      "https://nutriland-ai.vercel.app/actualizar-contrasena#error_description=redirect+is+not+allowed",
    );
    const redirect = await inspectRecoverySession(sessionClient({ user: { id: "1" } }));
    expect(redirect.active).toBe(false);
    expect(redirect.message).toBe("redirect is not allowed");
    expect(hasPasswordRecoveryMarker()).toBe(false);
  });

  it("acepta el enlace de recuperación y el marcador posterior", async () => {
    resetAuthCallbackState();
    rememberAuthCallback(
      `https://nutriland-ai.vercel.app/actualizar-contrasena?token_hash=hash-de-prueba&type=recovery`,
    );
    let verified = 0;
    const verifiedSession = await inspectRecoverySession({
      auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        verifyOtp: async () => {
          verified += 1;
          return { data: { session: { user: { id: "1" } } }, error: null };
        },
      },
    });
    expect(verified).toBe(1);
    expect(verifiedSession.active).toBe(true);
    expect(sessionStorage.getItem(PASSWORD_RECOVERY_MARKER)).toBe("1");

    const again = await inspectRecoverySession(sessionClient({ user: { id: "1" } }));
    expect(again.active).toBe(true);
    expect(verified).toBe(1);

    expect(applyRecoveryAuthEvent("SIGNED_OUT")).toBe("stay");
    expect(hasPasswordRecoveryMarker()).toBe(false);
    expect(applyRecoveryAuthEvent("PASSWORD_RECOVERY")).toBe("redirect");
    expect(hasPasswordRecoveryMarker()).toBe(true);
  });
});

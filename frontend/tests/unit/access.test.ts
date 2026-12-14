import {
  customerSignupSchema,
  decideAccess,
  minorUnitsToPen,
  primaryRole,
  canTransitionConversation,
  measurementEventSchema,
  toolChangesState,
} from "@nutriland/shared";
import { describe, expect, it } from "vitest";

import {
  mapAuthError,
  signInWithPassword,
  type PasswordAuthClient,
} from "@/features/auth/auth-service.ts";

describe("decideAccess", () => {
  it("no concede un área privada sin sesión ni inventa un rol", () => {
    expect(decideAccess("anonymous", null, "customer")).toBe("login");
    expect(decideAccess("authenticated", null, "customer")).toBe("missing-role");
    expect(decideAccess("unconfigured", null, "administrator")).toBe("unconfigured");
    expect(decideAccess("authenticated", "customer", "administrator")).toBe("wrong-role");
    expect(decideAccess("authenticated", "employee", "employee")).toBe("allow");
    expect(decideAccess("authenticated", "administrator", "administrator")).toBe("allow");
  });

  it("prioriza el rol más alto cuando hay más de uno", () => {
    expect(primaryRole(["customer", "administrator"])).toBe("administrator");
  });
});

describe("customerSignupSchema", () => {
  it("rechaza un intento de enviar un rol en el registro", () => {
    const parsed = customerSignupSchema.safeParse({
      fullName: "Ana Cliente",
      email: "ana@example.com",
      password: "clave-segura",
      role: "administrator",
    });

    expect(parsed.success).toBe(false);
  });
});

describe("conversaciones y eventos", () => {
  it("impide saltar de atención automática a atención humana", () => {
    expect(canTransitionConversation("AI_ACTIVE", "HUMAN_ACTIVE")).toBe(false);
    expect(canTransitionConversation("AI_ACTIVE", "HANDOFF_REQUESTED")).toBe(true);
    expect(canTransitionConversation("CLOSED", "AI_ACTIVE")).toBe(false);
  });

  it("exige origen del dato y no trata una herramienta de cambio como consulta", () => {
    expect(
      measurementEventSchema.safeParse({
        eventType: "handoff_requested",
        dataOrigin: "observation",
        occurredAt: "2026-11-30T06:19:00.000Z",
      }).success,
    ).toBe(true);
    expect(toolChangesState("add_to_cart")).toBe(true);
    expect(toolChangesState("check_stock")).toBe(false);
  });
});

describe("signInWithPassword", () => {
  it("no informa éxito cuando no hay cliente configurado", async () => {
    const result = await signInWithPassword(null, {
      email: "ana@example.com",
      password: "clave-segura",
    });
    expect(result).toEqual({ status: "unconfigured" });
  });

  it("traduce un rechazo del proveedor sin crear sesión", async () => {
    const client: PasswordAuthClient = {
      signInWithPassword: async () => ({
        error: { message: "Invalid login credentials" },
        session: null,
      }),
      signUp: async () => ({ error: null, session: null }),
      resetPasswordForEmail: async () => ({ error: null }),
      updatePassword: async () => ({ error: null }),
      readRecoverySession: async () => ({ active: true, error: null }),
      signOut: async () => ({ error: null }),
    };

    const result = await signInWithPassword(client, {
      email: "ana@example.com",
      password: "clave-segura",
    });

    expect(result).toEqual({ status: "error", message: mapAuthError("Invalid login credentials") });
  });
});

describe("minorUnitsToPen", () => {
  it("convierte el precio público de WooCommerce sin redondear de más", () => {
    expect(minorUnitsToPen("19900", 2)).toBe(199);
    expect(minorUnitsToPen("no-precio", 2)).toBeNull();
  });
});

import { loginSchema, passwordRecoverySchema, passwordUpdateSchema } from "@nutriland/shared";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { LoginForm } from "@/features/auth/components/AuthForms.tsx";
import { AuthContext } from "@/features/auth/auth-state.ts";
import { availabilityLabel, formatPen } from "@/features/ai-assistant/pages/format.ts";

vi.mock("@/features/auth/auth-service.ts", () => ({
  signInWithPassword: vi.fn(),
  signUpCustomer: vi.fn(),
  requestPasswordRecovery: vi.fn(),
  updatePassword: vi.fn(),
}));

describe("formularios y presentación comercial", () => {
  it("rechaza un ingreso sin correo válido", () => {
    expect(loginSchema.safeParse({ email: "no-es-correo", password: "12345678" }).success).toBe(
      false,
    );
    expect(passwordRecoverySchema.safeParse({ email: "cliente@example.com" }).success).toBe(true);
    expect(passwordUpdateSchema.safeParse({ password: "corta" }).success).toBe(false);
  });

  it("muestra el error del formulario de ingreso y no anuncia una sesión", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ status: "anonymous", roles: [], role: null, email: null }}>
          <LoginForm />
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(await screen.findByText("Ingresa un correo válido.")).toBeInTheDocument();
    expect(screen.queryByText("Sesión iniciada.")).not.toBeInTheDocument();
  });

  it("presenta precios y existencias sin tratar lo desconocido como stock", () => {
    expect(formatPen(10)).toContain("10");
    expect(formatPen("no")).toBe("Precio no informado");
    expect(availabilityLabel("in_stock")).toBe("Existencia registrada");
    expect(availabilityLabel("unknown")).not.toBe("Existencia registrada");
  });
});

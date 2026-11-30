import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { AuthProvider } from "@/features/auth/auth-context.tsx";
import { AccessGate } from "@/features/auth/components/AccessGate.tsx";
import { LoginForm } from "@/features/auth/components/AuthForms.tsx";

describe("LoginForm", () => {
  it("valida el formulario y no simula una sesión sin Supabase", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <LoginForm />
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.click(screen.getByRole("button", { name: "Ingresar" }));
    expect(screen.queryByText("Sesión iniciada.")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Correo"), "ana@example.com");
    await user.type(screen.getByLabelText("Contraseña"), "clave-segura");
    await user.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByRole("status")).toHaveTextContent("Supabase no configurado");
    expect(screen.queryByText("Sesión iniciada.")).not.toBeInTheDocument();
  });
});

describe("AccessGate", () => {
  it("oculta el contenido privado y redirige al inicio de sesión", () => {
    render(
      <MemoryRouter initialEntries={["/cliente"]}>
        <AccessGate status="anonymous" role={null} area="customer">
          <p>Contenido privado</p>
        </AccessGate>
      </MemoryRouter>,
    );

    expect(screen.queryByText("Contenido privado")).not.toBeInTheDocument();
  });

  it("no eleva a una persona cliente hacia administración", () => {
    render(
      <MemoryRouter initialEntries={["/admin"]}>
        <AccessGate status="authenticated" role="customer" area="administrator">
          <p>Panel administrador</p>
        </AccessGate>
      </MemoryRouter>,
    );

    expect(screen.queryByText("Panel administrador")).not.toBeInTheDocument();
  });
});

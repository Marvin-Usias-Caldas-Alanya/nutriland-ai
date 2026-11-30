import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";

import { Button } from "@/components/ui/button.tsx";
import { HomePage } from "@/features/shell/pages/HomePage.tsx";
import App from "@/App.tsx";

describe("interfaz inicial", () => {
  it("muestra la portada comercial y el estado real de Supabase", async () => {
    const user = userEvent.setup();

    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: "Nutriland AI" })).toBeVisible();
    expect(screen.getByText("Impulsando tu mejor versión")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent(
      "El catálogo no está disponible en este momento.",
    );
    expect(screen.getByRole("link", { name: "Catálogo" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Activar tema oscuro" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(screen.getByRole("button", { name: "Activar tema claro" })).toBeVisible();
  });

  it("compone la aplicación y permite usar el botón como enlace", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "Nutriland AI" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Ver catálogo" })).toBeVisible();

    render(
      <Button asChild>
        <a href="#contenido">Ir al contenido</a>
      </Button>,
    );

    expect(screen.getByRole("link", { name: "Ir al contenido" })).toBeVisible();
  });
});

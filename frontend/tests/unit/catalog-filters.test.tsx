import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CatalogPage } from "@/features/catalog/pages/CatalogPage.tsx";
import { listFilterOptions, searchProducts } from "@/features/catalog/catalog-service.ts";

vi.mock("@/features/catalog/catalog-service.ts", () => ({
  formatPen: (value: number | null) => (value === null ? "Precio no publicado" : `S/ ${value}`),
  listFilterOptions: vi.fn(),
  searchProducts: vi.fn(),
  getProductDetails: vi.fn(),
  recordProductView: vi.fn(),
}));

const filters = vi.mocked(listFilterOptions);
const search = vi.mocked(searchProducts);

function renderCatalog(path = "/catalogo") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  function Providers({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }
  return render(
    <MemoryRouter initialEntries={[path]}>
      <CatalogPage />
    </MemoryRouter>,
    { wrapper: Providers },
  );
}

describe("filtros del catálogo", () => {
  beforeEach(() => {
    filters.mockReset();
    search.mockReset();
    filters.mockResolvedValue({
      categories: [
        { name: "Proteínas", slug: "proteinas" },
        { name: "Aminoácidos", slug: "aminoacidos" },
      ],
      brands: [
        { name: "BPI Sports", slug: "bpi-sports" },
        { name: "Optimum Nutrition", slug: "optimum-nutrition" },
      ],
    });
    search.mockResolvedValue({
      total: 2,
      items: [
        {
          id: "1",
          name: "Creatina 300 g",
          slug: "creatina-300",
          summary: null,
          category_name: "Aminoácidos",
          category_slug: "aminoacidos",
          brand_name: "BPI Sports",
          brand_slug: "bpi-sports",
          variant_id: "v1",
          presentation: "300 g",
          regular_price_pen: 169,
          promotional_price_pen: 149,
          availability_status: "unknown",
          effective_price: 149,
          image_url: null,
        },
      ],
    });
  });

  it("carga categorías y marcas publicadas", async () => {
    renderCatalog();
    expect(await screen.findByRole("option", { name: "Proteínas" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "BPI Sports" })).toBeInTheDocument();
    expect(screen.getAllByRole("option", { name: "Todas" })).toHaveLength(2);
  });

  it("combina categoría, marca y búsqueda, y permite volver a todas", async () => {
    const user = userEvent.setup();
    renderCatalog();
    await screen.findByRole("option", { name: "Aminoácidos" });
    await user.selectOptions(screen.getByRole("combobox", { name: "Categoría" }), "aminoacidos");
    await user.selectOptions(screen.getByRole("combobox", { name: "Marca" }), "bpi-sports");
    await user.type(screen.getByRole("textbox", { name: "Buscar" }), "creatina");

    expect(await screen.findByText("Creatina 300 g")).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(search).toHaveBeenCalledWith(
        expect.objectContaining({
          categorySlug: "aminoacidos",
          brandSlug: "bpi-sports",
          query: "creatina",
        }),
      );
    });

    await user.selectOptions(screen.getByRole("combobox", { name: "Categoría" }), "");
    await user.selectOptions(screen.getByRole("combobox", { name: "Marca" }), "");
    expect(search).toHaveBeenCalledWith(
      expect.objectContaining({ categorySlug: null, brandSlug: null }),
    );
  });

  it("muestra el vacío y el error de búsqueda sin ocultar el aviso de filtros", async () => {
    search.mockResolvedValueOnce({ total: 0, items: [] });
    const view = renderCatalog("/catalogo?categoria=proteinas&marca=bpi-sports&q=xyz");
    expect(
      await screen.findByText("No hay productos que coincidan con la búsqueda."),
    ).toBeInTheDocument();
    view.unmount();

    search.mockRejectedValueOnce(new Error("catalog_unavailable"));
    renderCatalog();
    expect(await screen.findByText("No pudimos consultar el catálogo.")).toBeInTheDocument();
  });

  it("informa el error HTTP de las opciones y conserva la búsqueda", async () => {
    filters.mockRejectedValueOnce({
      code: "42501",
      message: "permission denied for function has_permission",
    });
    search.mockResolvedValueOnce({ total: 1, items: [] });
    renderCatalog();
    expect(
      await screen.findByText(
        "No pudimos cargar las categorías y las marcas. La búsqueda sigue disponible.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Categoría" })).toBeInTheDocument();
    expect(search).toHaveBeenCalled();
  });
});

import { APP_NAME, APP_ORGANIZATION, APP_SLOGAN } from "@nutriland/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router";

import { formatPen, searchProducts } from "@/features/catalog/catalog-service.ts";
import { getCommerceClient } from "@/features/commerce/commerce-client.ts";
import { PublicLayout } from "@/layouts/PublicLayout.tsx";

export function HomePage() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const configured = getCommerceClient() !== null;
  const featured = useQuery({
    queryKey: ["featured"],
    enabled: configured,
    queryFn: () => searchProducts({ limit: 8, sort: "name" }),
  });

  return (
    <PublicLayout>
      <section className="grid gap-8" aria-labelledby="home-title">
        <div className="rounded-lg border border-border bg-card p-6 md:p-8">
          <p className="text-sm font-medium text-primary">{APP_ORGANIZATION} · Huancayo</p>
          <h1 id="home-title" className="mt-2 text-4xl font-semibold tracking-tight">
            {APP_NAME}
          </h1>
          <p className="mt-3 text-lg">{APP_SLOGAN}</p>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            Catálogo, pedidos y ventas de la operación propia. Los precios mostrados provienen de la
            tienda publicada y la existencia se registra aparte.
          </p>
          <form
            className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row"
            onSubmit={(event) => {
              event.preventDefault();
              void Promise.resolve(navigate(`/catalogo?q=${encodeURIComponent(term)}`)).catch(
                () => {
                  // El término permanece en el campo si la navegación es rechazada.
                },
              );
            }}
          >
            <label className="sr-only" htmlFor="home-search">
              Buscar productos
            </label>
            <input
              id="home-search"
              className="h-10 flex-1 rounded-lg border border-border bg-background px-3"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="Buscar proteína, creatina o marca"
            />
            <button
              className="h-10 rounded-lg bg-primary px-4 text-primary-foreground"
              type="submit"
            >
              Buscar
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link className="rounded-lg border border-border px-4 py-2 text-sm" to="/catalogo">
              Ver catálogo
            </Link>
            <Link className="rounded-lg border border-border px-4 py-2 text-sm" to="/registro">
              Crear cuenta
            </Link>
          </div>
        </div>
        <section>
          <h2 className="text-xl font-medium">Productos publicados</h2>
          {!configured ? (
            <p className="mt-3" role="status">
              El catálogo no está disponible en este momento.
            </p>
          ) : null}
          {featured.isLoading ? (
            <p className="mt-3" role="status">
              Cargando productos…
            </p>
          ) : null}
          {featured.isError ? (
            <p className="mt-3" role="status">
              No pudimos consultar el catálogo.
            </p>
          ) : null}
          {featured.data?.items.length === 0 ? (
            <p className="mt-3" role="status">
              Todavía no hay productos publicados.
            </p>
          ) : null}
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.data?.items.map((product) => (
              <li key={product.id} className="rounded-lg border border-border bg-card p-3">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt=""
                    className="mb-3 aspect-square w-full rounded-lg object-cover"
                    loading="lazy"
                  />
                ) : null}
                <p className="text-sm text-muted-foreground">
                  {product.brand_name ?? "Marca no indicada"}
                </p>
                <h3 className="font-medium">{product.name}</h3>
                <p className="mt-1">{formatPen(product.effective_price)}</p>
                <Link
                  className="mt-2 inline-block text-sm text-primary"
                  to={`/catalogo/${product.slug}`}
                >
                  Ver producto
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </section>
    </PublicLayout>
  );
}

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router";

import { availabilityLabel } from "@nutriland/shared";

import { PublicLayout } from "@/layouts/PublicLayout.tsx";

import { formatPen, listFilterOptions, searchProducts } from "../catalog-service.ts";

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const [term, setTerm] = useState(initialQuery);
  const [deferred, setDeferred] = useState(initialQuery);
  const page = Number(params.get("page") ?? "1");
  const category = params.get("categoria");
  const brand = params.get("marca");
  const sortParam = params.get("orden");
  const sort = sortParam === "price_asc" || sortParam === "price_desc" ? sortParam : "name";

  useEffect(() => {
    const timer = window.setTimeout(() => setDeferred(term), 300);
    return () => window.clearTimeout(timer);
  }, [term]);

  const filters = useQuery({ queryKey: ["catalog-filters"], queryFn: listFilterOptions });
  const catalog = useQuery({
    queryKey: ["catalog", deferred, category, brand, sort, page],
    queryFn: () =>
      searchProducts({
        query: deferred,
        categorySlug: category,
        brandSlug: brand,
        sort,
        limit: 12,
        offset: (page - 1) * 12,
      }),
  });

  function update(next: Record<string, string | null>) {
    const following = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) following.set(key, value);
      else following.delete(key);
    }
    if (!("page" in next)) following.delete("page");
    setParams(following);
  }

  const items = catalog.data?.items ?? [];
  const total = catalog.data?.total ?? 0;

  return (
    <PublicLayout>
      <section className="grid gap-6">
        <div>
          <h1 className="text-3xl font-semibold">Catálogo</h1>
          <p className="mt-2 text-muted-foreground">
            Precios publicados por Nutriland Sport. La existencia no se infiere desde la tienda.
          </p>
        </div>
        <form className="grid gap-3 md:grid-cols-4" onSubmit={(event) => event.preventDefault()}>
          <label className="grid gap-1 text-sm md:col-span-2">
            Buscar
            <input
              className="h-10 rounded-lg border border-border bg-card px-3"
              value={term}
              onChange={(event) => {
                setTerm(event.target.value);
                update({ q: event.target.value || null });
              }}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Categoría
            <select
              className="h-10 rounded-lg border border-border bg-card px-3"
              value={category ?? ""}
              onChange={(event) => update({ categoria: event.target.value || null })}
            >
              <option value="">Todas</option>
              {filters.data?.categories.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Marca
            <select
              className="h-10 rounded-lg border border-border bg-card px-3"
              value={brand ?? ""}
              onChange={(event) => update({ marca: event.target.value || null })}
            >
              <option value="">Todas</option>
              {filters.data?.brands.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </form>
        {filters.isError ? (
          <p role="status">
            No pudimos cargar las categorías y las marcas. La búsqueda sigue disponible.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 text-sm">
          <button
            className="rounded-lg border border-border px-3 py-2"
            type="button"
            onClick={() => update({ orden: null })}
          >
            Nombre
          </button>
          <button
            className="rounded-lg border border-border px-3 py-2"
            type="button"
            onClick={() => update({ orden: "price_asc" })}
          >
            Menor precio
          </button>
          <button
            className="rounded-lg border border-border px-3 py-2"
            type="button"
            onClick={() => update({ orden: "price_desc" })}
          >
            Mayor precio
          </button>
        </div>
        {catalog.isError ? (
          <p role="status">No pudimos consultar el catálogo.</p>
        ) : catalog.isLoading ? (
          <p role="status">Cargando productos…</p>
        ) : items.length === 0 ? (
          <p role="status">No hay productos que coincidan con la búsqueda.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <li key={item.id} className="overflow-hidden rounded-lg border border-border bg-card">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt=""
                    className="aspect-square w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="aspect-square bg-muted" />
                )}
                <div className="grid gap-2 p-4">
                  <p className="text-sm text-muted-foreground">
                    {item.brand_name ?? "Marca no indicada"}
                  </p>
                  <h2 className="font-medium">{item.name}</h2>
                  <p>{formatPen(item.effective_price)}</p>
                  <p className="text-sm text-muted-foreground">
                    {availabilityLabel(item.availability_status ?? "unknown", null)}
                  </p>
                  <Link className="text-sm font-medium text-primary" to={`/catalogo/${item.slug}`}>
                    Ver producto
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center justify-between text-sm">
          <p>{total} productos</p>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-2"
              disabled={page <= 1}
              onClick={() => update({ page: String(page - 1) })}
            >
              Anterior
            </button>
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-2"
              disabled={page * 12 >= total}
              onClick={() => update({ page: String(page + 1) })}
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

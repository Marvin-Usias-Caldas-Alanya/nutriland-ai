import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";

import { availabilityLabel } from "@nutriland/shared";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { addToCart } from "@/features/cart/cart-service.ts";
import { useAuth } from "@/features/auth/use-auth.ts";
import { PublicLayout } from "@/layouts/PublicLayout.tsx";

import { formatPen, getProductDetails, recordProductView } from "../catalog-service.ts";

export function ProductPage() {
  const { slug = "" } = useParams();
  const auth = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const product = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const details = await getProductDetails(slug);
      if (details) void recordProductView(details.id).catch(() => undefined);
      return details;
    },
  });
  const add = useMutation({
    mutationFn: async () => {
      const selected = variantId ?? product.data?.variants[0]?.id;
      if (!selected) throw new Error("product_not_available");
      await addToCart(selected, quantity);
    },
    onSuccess: () => setMessage("Producto añadido al carrito. El total se calcula en el servidor."),
    onError: (error) => setMessage(commerceMessage(error)),
  });

  const details = product.data;
  const selected =
    details?.variants.find((variant) => variant.id === variantId) ?? details?.variants[0];

  return (
    <PublicLayout>
      {product.isLoading ? <p role="status">Cargando producto…</p> : null}
      {product.isError ? <p role="status">No pudimos consultar el producto.</p> : null}
      {product.isSuccess && !details ? <p role="status">Este producto no está publicado.</p> : null}
      {details ? (
        <article className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid gap-3">
            {details.images[0] ? (
              <img
                src={details.images[0].url}
                alt={details.images[0].alt}
                className="aspect-square w-full rounded-lg border border-border object-cover"
              />
            ) : null}
            <ul className="grid grid-cols-4 gap-2">
              {details.images.slice(1).map((image) => (
                <li key={image.url}>
                  <img
                    src={image.url}
                    alt=""
                    className="aspect-square w-full rounded-lg object-cover"
                    loading="lazy"
                  />
                </li>
              ))}
            </ul>
          </div>
          <div className="grid content-start gap-4">
            <p className="text-sm text-muted-foreground">
              {details.brandName ?? "Marca no indicada"} · {details.categoryName ?? "Sin categoría"}
            </p>
            <h1 className="text-3xl font-semibold">{details.name}</h1>
            <p className="text-2xl">{formatPen(selected?.effectivePricePen)}</p>
            {selected?.promotionalPricePen !== null &&
            selected?.regularPricePen !== null &&
            selected &&
            selected.promotionalPricePen < selected.regularPricePen ? (
              <p className="text-sm text-muted-foreground">
                Precio regular {formatPen(selected.regularPricePen)}
              </p>
            ) : null}
            <p>{availabilityLabel(selected?.availabilityStatus ?? "unknown", null)}</p>
            {details.variants.length > 1 ? (
              <label className="grid gap-1 text-sm">
                Presentación
                <select
                  className="h-10 rounded-lg border border-border bg-card px-3"
                  value={selected?.id ?? ""}
                  onChange={(event) => setVariantId(event.target.value)}
                >
                  {details.variants.map((variant) => (
                    <option key={variant.id} value={variant.id}>
                      {variant.presentation ?? variant.sku ?? "Presentación"}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p className="text-sm">{selected?.presentation ?? "Presentación no indicada"}</p>
            )}
            <label className="grid max-w-32 gap-1 text-sm">
              Cantidad
              <input
                className="h-10 rounded-lg border border-border bg-card px-3"
                type="number"
                min={1}
                max={99}
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
              />
            </label>
            {auth.status === "authenticated" ? (
              <button
                className="h-10 rounded-lg bg-primary px-4 text-primary-foreground"
                type="button"
                onClick={() => add.mutate()}
                disabled={add.isPending}
              >
                Añadir al carrito
              </button>
            ) : (
              <Link className="text-sm font-medium text-primary" to="/iniciar-sesion">
                Ingresa para añadir al carrito
              </Link>
            )}
            {message ? <p role="status">{message}</p> : null}
            <p className="text-sm leading-6 text-muted-foreground">{details.description}</p>
            <p className="text-sm text-muted-foreground">
              Texto publicado por la tienda de origen. No es una indicación médica ni una
              recomendación personalizada.
            </p>
          </div>
          {details.related.length > 0 ? (
            <section className="md:col-span-2">
              <h2 className="font-medium">De la misma categoría</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {details.related.map((related) => (
                  <li key={related.slug}>
                    <Link to={`/catalogo/${related.slug}`}>{related.name}</Link>
                    <p className="text-sm text-muted-foreground">
                      {formatPen(related.effectivePricePen)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
      ) : null}
    </PublicLayout>
  );
}

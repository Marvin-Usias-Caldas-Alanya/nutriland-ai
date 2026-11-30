import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { formatPen, searchProducts } from "@/features/catalog/catalog-service.ts";
import { Button } from "@/components/ui/button.tsx";
import { TextField } from "@/components/ui/input.tsx";

import { createDraftProduct, productDraftSchema, setPublication } from "../admin-service.ts";

export function AdminProductsPage() {
  const queryClient = useQueryClient();
  const products = useQuery({
    queryKey: ["admin-products"],
    queryFn: () => searchProducts({ limit: 24 }),
  });
  const form = useForm({
    resolver: zodResolver(productDraftSchema),
    defaultValues: { name: "", slug: "", regularPrice: 0 },
  });
  const create = useMutation({
    mutationFn: createDraftProduct,
    onSuccess: () => {
      form.reset();
      void queryClient.invalidateQueries({ queryKey: ["admin-products"] });
    },
  });
  const publish = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "published" | "archived" }) =>
      setPublication(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-products"] }),
  });

  return (
    <section className="grid gap-6">
      <h1 className="text-2xl font-semibold">Productos</h1>
      <form
        className="grid gap-3 rounded-lg border border-border bg-card p-4 md:grid-cols-3"
        onSubmit={form.handleSubmit((values) => create.mutate(values))}
        noValidate
      >
        <TextField
          label="Nombre"
          {...form.register("name")}
          error={form.formState.errors.name?.message}
        />
        <TextField
          label="Slug"
          {...form.register("slug")}
          error={form.formState.errors.slug?.message}
        />
        <TextField
          label="Precio regular (PEN)"
          type="number"
          step="0.01"
          {...form.register("regularPrice", { valueAsNumber: true })}
          error={form.formState.errors.regularPrice?.message}
        />
        <Button type="submit" disabled={create.isPending}>
          Crear borrador
        </Button>
      </form>
      {create.isError ? <p role="status">{commerceMessage(create.error)}</p> : null}
      {products.isLoading ? <p role="status">Cargando productos…</p> : null}
      <ul className="grid gap-2">
        {products.data?.items.map((product) => (
          <li
            key={product.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3"
          >
            <div>
              <p className="font-medium">{product.name}</p>
              <p className="text-sm text-muted-foreground">
                {product.brand_name ?? "Sin marca"} · {formatPen(product.effective_price)}
              </p>
            </div>
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-2 text-sm"
              onClick={() => publish.mutate({ id: product.id, status: "archived" })}
            >
              Archivar
            </button>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">
        Archivar conserva el historial. Una edición local marca el producto para que la importación
        no lo sobrescriba.
      </p>
    </section>
  );
}

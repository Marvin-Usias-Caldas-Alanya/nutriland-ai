import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { getCommerceClient } from "@/features/commerce/commerce-client.ts";

import { saveLocalPromotion } from "../admin-service.ts";

export function AdminPromotionsPage() {
  const [name, setName] = useState("");
  const [percentage, setPercentage] = useState(10);
  const [productId, setProductId] = useState("");
  const promotions = useQuery({
    queryKey: ["promotions"],
    queryFn: async () => {
      const client = getCommerceClient();
      if (!client) throw new Error("catalog_unavailable");
      const { data, error } = await client
        .from("promotions")
        .select("id,name,percentage_off,publication_status,description")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const save = useMutation({ mutationFn: saveLocalPromotion });

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Promociones</h1>
      <p className="text-sm text-muted-foreground">
        Una promoción creada aquí es local. No se importa el cupón publicado en la tienda oficial.
      </p>
      <form
        className="grid gap-3 rounded-lg border border-border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate({ name, percentage, productId });
        }}
      >
        <label className="grid gap-1 text-sm">
          Nombre
          <input
            className="h-10 rounded-lg border border-border px-3"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>
        <label className="grid gap-1 text-sm">
          Porcentaje
          <input
            className="h-10 rounded-lg border border-border px-3"
            type="number"
            min={1}
            max={100}
            value={percentage}
            onChange={(event) => setPercentage(Number(event.target.value))}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Identificador del producto
          <input
            className="h-10 rounded-lg border border-border px-3"
            value={productId}
            onChange={(event) => setProductId(event.target.value)}
            required
          />
        </label>
        <button className="h-10 rounded-lg bg-primary px-4 text-primary-foreground" type="submit">
          Publicar promoción local
        </button>
      </form>
      {save.isError ? <p role="status">{commerceMessage(save.error)}</p> : null}
      <ul className="grid gap-2">
        {promotions.data?.map((promotion) => (
          <li key={promotion.id} className="rounded-lg border border-border p-3 text-sm">
            {promotion.name} · {promotion.percentage_off ?? "sin porcentaje"}% ·{" "}
            {promotion.publication_status}
          </li>
        ))}
      </ul>
    </section>
  );
}

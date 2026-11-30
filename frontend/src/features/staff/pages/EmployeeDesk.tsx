import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { listCustomers, recordCounterSale } from "@/features/admin/admin-service.ts";

export function EmployeeDesk() {
  const customers = useQuery({ queryKey: ["customers"], queryFn: listCustomers });
  const [customerId, setCustomerId] = useState("");
  const [variantId, setVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const sale = useMutation({
    mutationFn: () => recordCounterSale(customerId, variantId, quantity),
  });

  return (
    <section className="grid gap-5">
      <h1 className="text-2xl font-semibold">Operación de tienda</h1>
      <p className="text-sm text-muted-foreground">
        Puedes consultar el catálogo, registrar una entrada de inventario y vender solo cuando la
        existencia está contada.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link className="rounded-lg border border-border px-4 py-2 text-sm" to="/catalogo">
          Consultar catálogo
        </Link>
        <Link className="rounded-lg border border-border px-4 py-2 text-sm" to="/equipo/inventario">
          Inventario
        </Link>
        <Link className="rounded-lg border border-border px-4 py-2 text-sm" to="/equipo/pedidos">
          Pedidos
        </Link>
      </div>
      <form
        className="grid gap-3 rounded-lg border border-border bg-card p-4"
        onSubmit={(event) => {
          event.preventDefault();
          sale.mutate();
        }}
      >
        <h2 className="font-medium">Venta de mostrador</h2>
        <label className="grid gap-1 text-sm">
          Cliente
          <select
            className="h-10 rounded-lg border border-border px-3"
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            required
          >
            <option value="">Selecciona</option>
            {customers.data?.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.profiles?.full_name || customer.id}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Variante
          <input
            className="h-10 rounded-lg border border-border px-3"
            value={variantId}
            onChange={(event) => setVariantId(event.target.value)}
            required
          />
        </label>
        <label className="grid gap-1 text-sm">
          Cantidad
          <input
            className="h-10 rounded-lg border border-border px-3"
            type="number"
            min={1}
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
          />
        </label>
        <button className="h-10 rounded-lg bg-primary px-4 text-primary-foreground" type="submit">
          Registrar venta
        </button>
      </form>
      {sale.isError ? <p role="status">{commerceMessage(sale.error)}</p> : null}
      {sale.isSuccess ? (
        <p role="status">Venta registrada. El pago queda pendiente de verificación.</p>
      ) : null}
      <p className="text-sm text-muted-foreground">
        La bandeja de atención con handoff se implementará en la fase correspondiente.
      </p>
    </section>
  );
}

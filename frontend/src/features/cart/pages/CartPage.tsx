import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { formatPen } from "@/features/catalog/catalog-service.ts";

import {
  calculateCartTotal,
  placeOrder,
  requestAvailability,
  updateCartItem,
} from "../cart-service.ts";

export function CartPage() {
  const queryClient = useQueryClient();
  const cart = useQuery({ queryKey: ["cart"], queryFn: calculateCartTotal });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["cart"] });
  const update = useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: string; quantity: number }) =>
      updateCartItem(variantId, quantity),
    onSuccess: refresh,
  });
  const confirm = useMutation({
    mutationFn: placeOrder,
    onSuccess: refresh,
  });
  const availability = useMutation({
    mutationFn: () => {
      const line = cart.data?.lines[0];
      if (!line) throw new Error("cart_empty");
      return requestAvailability(line.variantId, line.quantity, "Solicitud desde el carrito.");
    },
  });
  const blocked = (cart.data?.blockers.length ?? 0) > 0;

  return (
    <section className="grid gap-5">
      <h1 className="text-2xl font-semibold">Carrito</h1>
      {cart.isLoading ? <p role="status">Cargando carrito…</p> : null}
      {cart.isError ? <p role="status">{commerceMessage(cart.error)}</p> : null}
      {cart.data && cart.data.lines.length === 0 ? (
        <p role="status">
          Tu carrito está vacío. <Link to="/catalogo">Ir al catálogo</Link>
        </p>
      ) : null}
      <ul className="grid gap-3">
        {cart.data?.lines.map((line) => (
          <li key={line.variantId} className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{line.name}</p>
                <p className="text-sm text-muted-foreground">
                  {formatPen(line.unitPricePen)} · {line.quantity}
                </p>
                {line.blocker ? (
                  <p className="text-sm">{commerceMessage({ message: line.blocker })}</p>
                ) : null}
              </div>
              <p>{formatPen(line.lineTotalPen)}</p>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-2 text-sm"
                onClick={() =>
                  update.mutate({ variantId: line.variantId, quantity: line.quantity + 1 })
                }
              >
                Aumentar
              </button>
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-2 text-sm"
                onClick={() =>
                  update.mutate({ variantId: line.variantId, quantity: line.quantity - 1 })
                }
              >
                Disminuir
              </button>
              <button
                type="button"
                className="rounded-lg border border-border px-3 py-2 text-sm"
                onClick={() => update.mutate({ variantId: line.variantId, quantity: 0 })}
              >
                Quitar
              </button>
            </div>
          </li>
        ))}
      </ul>
      {cart.data && cart.data.lines.length > 0 ? (
        <div className="grid gap-2 rounded-lg border border-border bg-card p-4">
          <p>Subtotal {formatPen(cart.data.subtotalPen)}</p>
          <p>Descuentos {formatPen(cart.data.discountPen)}</p>
          <p className="text-lg font-semibold">Total {formatPen(cart.data.totalPen)}</p>
          <p className="text-sm text-muted-foreground">
            Este total se vuelve a calcular al confirmar. No constituye un pago ni un comprobante
            tributario.
          </p>
          <button
            type="button"
            className="h-10 rounded-lg bg-primary px-4 text-primary-foreground disabled:opacity-50"
            disabled={blocked || confirm.isPending}
            onClick={() => confirm.mutate()}
          >
            Confirmar pedido
          </button>
          {blocked ? (
            <button
              type="button"
              className="h-10 rounded-lg border border-border px-4"
              onClick={() => availability.mutate()}
            >
              Solicitar confirmación de disponibilidad
            </button>
          ) : null}
          {confirm.isSuccess ? (
            <p role="status">Pedido registrado. El pago queda pendiente.</p>
          ) : null}
          {confirm.isError ? <p role="status">{commerceMessage(confirm.error)}</p> : null}
          {availability.isSuccess ? (
            <p role="status">Solicitud registrada. No es un pedido confirmado.</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

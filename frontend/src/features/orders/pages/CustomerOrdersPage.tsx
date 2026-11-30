import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { formatPen } from "@/features/catalog/catalog-service.ts";

import { cancelOrder, listOwnOrders, reportPayment } from "../order-service.ts";

const STATUS: Record<string, string> = {
  placed: "Confirmado",
  cancelled: "Cancelado",
  fulfilled: "Vendido",
};

export function CustomerOrdersPage() {
  const queryClient = useQueryClient();
  const orders = useQuery({ queryKey: ["own-orders"], queryFn: listOwnOrders });
  const cancel = useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["own-orders"] }),
  });
  const payment = useMutation({
    mutationFn: (orderId: string) =>
      reportPayment(orderId, "transfer", "Pago informado por el cliente."),
  });

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Pedidos</h1>
      {orders.isLoading ? <p role="status">Cargando pedidos…</p> : null}
      {orders.isError ? <p role="status">{commerceMessage(orders.error)}</p> : null}
      {orders.data?.length === 0 ? <p role="status">Todavía no tienes pedidos.</p> : null}
      <ul className="grid gap-3">
        {orders.data?.map((order) => {
          const total = order.order_items.reduce(
            (sum, item) =>
              sum + Number(item.quantity) * Number(item.unit_price_pen) - Number(item.discount_pen),
            0,
          );
          return (
            <li key={order.id} className="rounded-lg border border-border bg-card p-4">
              <p className="font-medium">{STATUS[order.status] ?? order.status}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(order.placed_at).toLocaleString("es-PE")}
              </p>
              <p>{formatPen(total)}</p>
              <p className="text-sm text-muted-foreground">
                Resumen interno. No es un comprobante de SUNAT.
              </p>
              {order.status === "placed" ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-lg border border-border px-3 py-2 text-sm"
                    onClick={() => cancel.mutate(order.id)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-border px-3 py-2 text-sm"
                    onClick={() => payment.mutate(order.id)}
                  >
                    Informar transferencia
                  </button>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      {cancel.isError ? <p role="status">{commerceMessage(cancel.error)}</p> : null}
      {payment.isSuccess ? <p role="status">Pago informado. Aún no está verificado.</p> : null}
    </section>
  );
}

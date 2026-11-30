import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { cancelOrder, fulfillOrder, listManagedOrders } from "@/features/orders/order-service.ts";

const STATUS: Record<string, string> = {
  placed: "Confirmado",
  cancelled: "Cancelado",
  fulfilled: "Vendido",
};

export function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const orders = useQuery({ queryKey: ["managed-orders"], queryFn: listManagedOrders });
  const action = useMutation({
    mutationFn: async ({ id, kind }: { id: string; kind: "cancel" | "fulfill" }) => {
      if (kind === "cancel") await cancelOrder(id);
      else await fulfillOrder(id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["managed-orders"] }),
  });

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Pedidos</h1>
      {orders.isLoading ? <p role="status">Cargando pedidos…</p> : null}
      {orders.data?.length === 0 ? <p role="status">No hay pedidos.</p> : null}
      <ul className="grid gap-3">
        {orders.data?.map((order) => (
          <li key={order.id} className="rounded-lg border border-border p-4">
            <p className="font-medium">{STATUS[order.status] ?? order.status}</p>
            <p className="text-sm text-muted-foreground">{order.id}</p>
            {order.status === "placed" ? (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                  onClick={() => action.mutate({ id: order.id, kind: "fulfill" })}
                >
                  Registrar venta
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-border px-3 py-2 text-sm"
                  onClick={() => action.mutate({ id: order.id, kind: "cancel" })}
                >
                  Cancelar
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {action.isError ? <p role="status">{commerceMessage(action.error)}</p> : null}
      <p className="text-sm text-muted-foreground">
        Registrar la venta no vuelve a descontar el inventario ni marca el pago como verificado.
      </p>
    </section>
  );
}

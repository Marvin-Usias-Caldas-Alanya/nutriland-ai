import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { formatPen } from "@/features/catalog/catalog-service.ts";
import { useAuth } from "@/features/auth/use-auth.ts";

import { listPayments, listSales, reviewPayment } from "../admin-service.ts";
import { FixtureDataFilter } from "./FixtureDataFilter.tsx";

export function AdminSalesPage() {
  const auth = useAuth();
  const [includeFixtures, setIncludeFixtures] = useState(false);
  const queryClient = useQueryClient();
  const sales = useQuery({
    queryKey: ["sales", includeFixtures],
    queryFn: () => listSales(includeFixtures),
  });
  const payments = useQuery({
    queryKey: ["payments", includeFixtures],
    queryFn: () => listPayments(includeFixtures),
  });
  const review = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "verified" | "rejected" }) =>
      reviewPayment(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["payments"] }),
  });

  function exportSummary() {
    const rows = [
      ["venta", "total", "fecha"],
      ...(sales.data ?? []).map((sale) => [sale.id, String(sale.total_pen), sale.recorded_at]),
    ];
    const file = new Blob([rows.map((row) => row.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ventas-internas.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Ventas</h1>
        <div className="flex flex-wrap items-center gap-3">
          {auth.roles.includes("administrator") ? (
            <FixtureDataFilter checked={includeFixtures} onChange={setIncludeFixtures} />
          ) : null}
          <button
            type="button"
            className="rounded-lg border border-border px-3 py-2 text-sm"
            onClick={exportSummary}
          >
            Exportar resumen interno
          </button>
        </div>
      </div>
      {sales.data?.length === 0 ? <p role="status">No hay ventas registradas.</p> : null}
      <ul className="grid gap-2">
        {sales.data?.map((sale) => (
          <li key={sale.id} className="rounded-lg border border-border p-3">
            {formatPen(Number(sale.total_pen))} ·{" "}
            {new Date(sale.recorded_at).toLocaleString("es-PE")}
          </li>
        ))}
      </ul>
      <h2 className="font-medium">Pagos</h2>
      <ul className="grid gap-2">
        {payments.data?.map((payment) => (
          <li key={payment.id} className="rounded-lg border border-border p-3 text-sm">
            <p>
              {formatPen(Number(payment.amount_pen))} · {payment.method} · {payment.status}
            </p>
            <p className="text-muted-foreground">{payment.reference_note}</p>
            {payment.status === "pending" || payment.status === "reported" ? (
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-border px-3 py-2"
                  onClick={() => review.mutate({ id: payment.id, status: "verified" })}
                >
                  Verificar
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-border px-3 py-2"
                  onClick={() => review.mutate({ id: payment.id, status: "rejected" })}
                >
                  Rechazar
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      {review.isError ? <p role="status">{commerceMessage(review.error)}</p> : null}
      <p className="text-sm text-muted-foreground">
        Ningún pago se marca verificado sin una acción de un usuario autorizado.
      </p>
    </section>
  );
}

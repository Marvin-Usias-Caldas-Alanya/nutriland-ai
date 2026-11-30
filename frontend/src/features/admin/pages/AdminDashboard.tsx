import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { formatPen } from "@/features/catalog/catalog-service.ts";

import { loadCommercialSummary } from "../admin-service.ts";

const SalesChart = lazy(() =>
  import("./SalesChart.tsx").then((module) => ({ default: module.SalesChart })),
);

export function AdminDashboard() {
  const summary = useQuery({ queryKey: ["commercial-summary"], queryFn: loadCommercialSummary });
  const data = summary.data;

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Resumen comercial</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Cifras calculadas con los registros actuales. Las existencias desconocidas no se cuentan
          como cero.
        </p>
      </div>
      {summary.isLoading ? <p role="status">Cargando indicadores…</p> : null}
      {summary.isError ? <p role="status">{commerceMessage(summary.error)}</p> : null}
      {data ? (
        <>
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Publicados" value={String(data.publishedProducts)} />
            <Metric label="Registrados" value={String(data.registeredProducts)} />
            <Metric label="Categorías" value={String(data.categories)} />
            <Metric label="Marcas" value={String(data.brands)} />
            <Metric label="Unidades registradas" value={String(data.knownUnits)} />
            <Metric label="Variantes sin existencia" value={String(data.unknownVariants)} />
            <Metric label="Stock bajo" value={String(data.lowStock)} />
            <Metric label="Ventas registradas" value={formatPen(data.recordedSalesTotal)} />
            <Metric label="Pagos verificados" value={formatPen(data.verifiedSalesTotal)} />
            <Metric label="Pagos pendientes" value={String(data.pendingPayments)} />
          </dl>
          <Suspense fallback={<p role="status">Cargando gráfico…</p>}>
            <SalesChart
              placed={data.ordersPlaced}
              fulfilled={data.ordersFulfilled}
              cancelled={data.ordersCancelled}
            />
          </Suspense>
        </>
      ) : null}
      <section>
        <h2 className="font-medium">Fases posteriores</h2>
        <ul className="mt-2 grid gap-1 text-sm text-muted-foreground">
          <li>Marketing y redes sociales: fase posterior.</li>
          <li>Inteligencia artificial y copiloto: fase posterior.</li>
          <li>Handoff humano y base de conocimiento operativa: fase posterior.</li>
          <li>Indicadores de investigación pretest y postest: todavía no hay observación.</li>
        </ul>
      </section>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-xl font-semibold">{value}</dd>
    </div>
  );
}

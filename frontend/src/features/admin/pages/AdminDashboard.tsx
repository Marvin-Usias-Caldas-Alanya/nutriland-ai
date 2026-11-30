import { lazy, Suspense, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { commerceMessage } from "@/features/commerce/commerce-client.ts";
import { formatPen } from "@/features/catalog/catalog-service.ts";
import { useAuth } from "@/features/auth/use-auth.ts";

import { loadCommercialSummary } from "../admin-service.ts";
import { FixtureDataFilter } from "./FixtureDataFilter.tsx";

const SalesChart = lazy(() =>
  import("./SalesChart.tsx").then((module) => ({ default: module.SalesChart })),
);

export function AdminDashboard() {
  const auth = useAuth();
  const [includeFixtures, setIncludeFixtures] = useState(false);
  const summary = useQuery({
    queryKey: ["commercial-summary", includeFixtures],
    queryFn: () => loadCommercialSummary(includeFixtures),
  });
  const data = summary.data;
  const excludedSales = data?.fixtureSalesExcluded ?? 0;
  const excludedUnits = data?.fixtureUnitsExcluded ?? 0;

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Resumen comercial</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cifras calculadas con los registros actuales. Las existencias desconocidas no se cuentan
            como cero. Los productos de prueba FIXTURE quedan fuera de estos indicadores.
          </p>
        </div>
        {auth.roles.includes("administrator") ? (
          <FixtureDataFilter checked={includeFixtures} onChange={setIncludeFixtures} />
        ) : null}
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
          {excludedSales > 0 || excludedUnits > 0 ? (
            <p className="text-sm text-muted-foreground" role="status">
              Quedaron fuera {countLabel(excludedSales, "venta", "ventas")} y{" "}
              {countLabel(excludedUnits, "unidad", "unidades")} de prueba. Esos registros se
              conservan.
            </p>
          ) : null}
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
        <h2 className="font-medium">Límites vigentes</h2>
        <ul className="mt-2 grid gap-1 text-sm text-muted-foreground">
          <li>La existencia importada sigue sin confirmarse y no equivale a cero.</li>
          <li>La publicación en redes sociales es manual.</li>
          <li>Gemini atiende solo cuentas controladas y no sustituye la revisión humana.</li>
          <li>Los indicadores de pretest y postest todavía no tienen observación.</li>
        </ul>
      </section>
    </section>
  );
}

function countLabel(count: number, singular: string, plural: string) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-xl font-semibold">{value}</dd>
    </div>
  );
}

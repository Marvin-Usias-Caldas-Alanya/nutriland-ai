import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getConversationClient } from "@/features/conversations/conversation-service.ts";

const EVENTS = [
  "inquiry_received",
  "ai_response_generated",
  "handoff_requested",
  "seller_assigned",
  "first_human_response",
  "conversation_resolved",
  "content_generated",
] as const;

type EventRow = {
  id: string;
  event_type: string;
  occurred_at: string;
  data_origin: string;
  conversation_id: string | null;
  order_id: string | null;
};

async function loadCounts(origin: string): Promise<Record<string, number>> {
  const client = getConversationClient();
  if (!client) return {};
  const pairs = await Promise.all(
    EVENTS.map(async (event) => {
      const { count, error } = await client
        .from("measurement_events")
        .select("id", { count: "exact", head: true })
        .eq("event_type", event)
        .eq("data_origin", origin);
      if (error) throw error;
      return [event, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(pairs);
}

async function loadRows(origin: string): Promise<EventRow[]> {
  const client = getConversationClient();
  if (!client) return [];
  const { data, error } = await client
    .from("measurement_events")
    .select("id, event_type, occurred_at, data_origin, conversation_id, order_id")
    .eq("data_origin", origin)
    .order("occurred_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data ?? [];
}

export function MonitoringPage() {
  const [origin, setOrigin] = useState("test");
  const counts = useQuery({
    queryKey: ["measurement-counts", origin],
    queryFn: () => loadCounts(origin),
  });
  const rows = useQuery({
    queryKey: ["measurement-rows", origin],
    queryFn: () => loadRows(origin),
  });

  function exportCsv() {
    const lines = [
      "id,evento,fecha,procedencia,conversacion,pedido",
      ...(rows.data ?? []).map((row) =>
        [
          row.id,
          row.event_type,
          row.occurred_at,
          row.data_origin,
          row.conversation_id ?? "",
          row.order_id ?? "",
        ].join(","),
      ),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "eventos-ia.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Supervisión</h1>
      <p className="text-sm text-muted-foreground">
        Las cuentas de prueba quedan como procedencia test. Un conteo de respuestas no equivale a
        problemas resueltos.
      </p>
      <label className="grid w-fit gap-1 text-sm">
        Procedencia
        <select
          className="rounded-lg border border-border bg-background p-2"
          onChange={(event) => setOrigin(event.target.value)}
          value={origin}
        >
          <option value="test">Prueba</option>
          <option value="demonstration">Demostración</option>
          <option value="observation">Observación</option>
        </select>
      </label>
      <button
        className="w-fit rounded-lg border border-border px-3 py-2 text-sm"
        onClick={exportCsv}
        type="button"
      >
        Exportar CSV
      </button>
      <ul>
        {EVENTS.map((event) => (
          <li key={event}>
            {event}: {counts.data?.[event] ?? "…"}
          </li>
        ))}
      </ul>
      {rows.data?.length === 0 ? <p>No hay eventos de esta procedencia.</p> : null}
      {counts.error ? <p role="status">No se pudieron leer los eventos.</p> : null}
    </section>
  );
}

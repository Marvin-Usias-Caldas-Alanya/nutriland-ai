import { useEffect, useState } from "react";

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

export function MonitoringPage() {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const client = getConversationClient();
    if (!client) return;
    void Promise.all(
      EVENTS.map(async (event) => {
        const { count, error } = await client
          .from("measurement_events")
          .select("id", { count: "exact", head: true })
          .eq("event_type", event);
        if (error) throw error;
        return [event, count ?? 0] as const;
      }),
    )
      .then((rows) => setCounts(Object.fromEntries(rows)))
      .catch((error: unknown) =>
        setNotice(error instanceof Error ? error.message : "No se pudieron leer los eventos."),
      );
  }, []);

  function exportCsv() {
    const lines = [
      "evento,cantidad",
      ...Object.entries(counts).map(([event, count]) => `${event},${count}`),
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
        Conteos registrados. Una transferencia no demuestra por sí sola que haya sido pertinente.
      </p>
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
            {event}: {counts[event] ?? "…"}
          </li>
        ))}
      </ul>
      {notice ? <p role="status">{notice}</p> : null}
    </section>
  );
}

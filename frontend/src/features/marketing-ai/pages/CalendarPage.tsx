import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getConversationClient } from "@/features/conversations/conversation-service.ts";

type Item = {
  id: string;
  title: string;
  status: string;
  scheduled_for: string | null;
  channel_id: string | null;
};

export function CalendarPage() {
  const queryClient = useQueryClient();
  const [itemId, setItemId] = useState("");
  const [when, setWhen] = useState("");
  const [url, setUrl] = useState("");
  const [notice, setNotice] = useState("");
  const items = useQuery({
    queryKey: ["content-calendar"],
    queryFn: async () => {
      const client = getConversationClient();
      const { data, error } = await client!
        .from("content_items")
        .select("id, title, status, scheduled_for, channel_id")
        .order("scheduled_for", { ascending: true, nullsFirst: false });
      if (error) throw error;
      return (data ?? []) as Item[];
    },
  });

  async function schedule() {
    const client = getConversationClient();
    if (!client || !itemId || !when) return;
    const { error } = await client
      .from("content_items")
      .update({ scheduled_for: new Date(when).toISOString(), status: "in_review" })
      .eq("id", itemId);
    if (error) return setNotice(error.message);
    setNotice("Planificación guardada. No se publicó en ninguna red social.");
    await queryClient.invalidateQueries({ queryKey: ["content-calendar"] });
  }

  async function recordManual() {
    const client = getConversationClient();
    const item = items.data?.find((entry) => entry.id === itemId);
    if (!client || !item?.channel_id || !url.startsWith("https://")) {
      setNotice("Elige un contenido con canal y una URL https verificable.");
      return;
    }
    const user = await client.auth.getUser();
    const { error } = await client.from("publication_records").insert({
      content_item_id: item.id,
      channel_id: item.channel_id,
      external_reference: url.trim(),
      recorded_by: user.data.user?.id,
    });
    if (error) return setNotice(error.message);
    setNotice("Publicación manual registrada. La aplicación no la envió a la red social.");
  }

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Calendario de contenido</h1>
      <p className="text-sm text-muted-foreground">
        Una fecha planificada no significa que el contenido se haya publicado.
      </p>
      <label className="grid gap-1 text-sm">
        Contenido
        <select
          className="rounded-lg border border-border bg-background p-2"
          onChange={(event) => setItemId(event.target.value)}
          value={itemId}
        >
          <option value="">Selecciona</option>
          {(items.data ?? []).map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Fecha y hora
        <input
          className="rounded-lg border border-border bg-background p-2"
          onChange={(event) => setWhen(event.target.value)}
          type="datetime-local"
          value={when}
        />
      </label>
      <button
        className="w-fit rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
        onClick={() => void schedule()}
        type="button"
      >
        Guardar planificación
      </button>
      <label className="grid gap-1 text-sm">
        URL de una publicación hecha manualmente
        <input
          className="rounded-lg border border-border bg-background p-2"
          onChange={(event) => setUrl(event.target.value)}
          value={url}
        />
      </label>
      <button
        className="w-fit rounded-lg border border-border px-3 py-2 text-sm"
        onClick={() => void recordManual()}
        type="button"
      >
        Registrar publicación manual
      </button>
      <ul className="grid gap-2">
        {(items.data ?? []).map((item) => (
          <li className="rounded-lg border border-border p-3 text-sm" key={item.id}>
            {item.title} · {item.status} ·{" "}
            {item.scheduled_for
              ? new Date(item.scheduled_for).toLocaleString("es-PE")
              : "Sin fecha"}
          </li>
        ))}
      </ul>
      {notice ? <p role="status">{notice}</p> : null}
    </section>
  );
}

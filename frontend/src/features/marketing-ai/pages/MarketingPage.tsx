import { useEffect, useState } from "react";

import { getConversationClient } from "@/features/conversations/conversation-service.ts";

type Channel = { id: string; code: string; display_name: string };
type ContentRow = { id: string; title: string; status: string };

export function MarketingPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [items, setItems] = useState<ContentRow[]>([]);
  const [product, setProduct] = useState("creatina");
  const [channelId, setChannelId] = useState("");
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const client = getConversationClient();
    if (!client) return;
    void client
      .from("social_channels")
      .select("id, code, display_name")
      .then(({ data }) => {
        setChannels(data ?? []);
        setChannelId(data?.[0]?.id ?? "");
      });
    void load();
  }, []);

  async function load() {
    const client = getConversationClient();
    const { data, error } = await client!
      .from("content_items")
      .select("id, title, status")
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) setNotice(error.message);
    setItems(data ?? []);
  }

  async function generate() {
    const client = getConversationClient();
    if (!client) return;
    const { data, error } = await client.functions.invoke("assistant", {
      body: {
        conversationId: await callOpen(client),
        assistant: "marketing",
        message: `Redacta un borrador para ${product}. No inventes descuentos ni beneficios médicos. No lo publiques.`,
      },
    });
    if (error)
      return setNotice(
        "La generación no está disponible. Puedes escribir el borrador manualmente.",
      );
    setDraft(String(data?.text ?? ""));
  }

  async function save(status: "draft" | "in_review" | "approved" | "rejected") {
    const client = getConversationClient();
    if (!client || draft.trim().length < 10) return;
    const { data, error } = await client
      .from("content_items")
      .insert({ title: product.slice(0, 80), channel_id: channelId || null, status })
      .select("id")
      .single();
    if (error || !data) return setNotice(error?.message ?? "No se guardó.");
    await client
      .from("content_versions")
      .insert({ content_item_id: data.id, version_number: 1, body: draft.trim(), origin: "ai" });
    if (status === "approved" || status === "rejected") {
      const version = await client
        .from("content_versions")
        .select("id")
        .eq("content_item_id", data.id)
        .single();
      const user = await client.auth.getUser();
      if (version.data && user.data.user) {
        await client.from("content_approvals").insert({
          version_id: version.data.id,
          decision: status === "approved" ? "approved" : "rejected",
          reviewer_id: user.data.user.id,
        });
      }
    }
    setNotice(
      status === "approved"
        ? "Borrador aprobado. Exportar no publica en la red social."
        : "Borrador guardado.",
    );
    await load();
  }

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Contenido comercial</h1>
      <p className="text-sm text-muted-foreground">
        El texto generado es un borrador. Exportarlo no lo publica en Facebook, Instagram ni TikTok.
      </p>
      <input
        className="rounded-lg border border-border bg-background p-2"
        onChange={(event) => setProduct(event.target.value)}
        value={product}
      />
      <select
        className="rounded-lg border border-border bg-background p-2"
        onChange={(event) => setChannelId(event.target.value)}
        value={channelId}
      >
        {channels.map((channel) => (
          <option key={channel.id} value={channel.id}>
            {channel.display_name}
          </option>
        ))}
      </select>
      <textarea
        className="min-h-32 rounded-lg border border-border bg-background p-3"
        onChange={(event) => setDraft(event.target.value)}
        value={draft}
      />
      <div className="flex flex-wrap gap-2">
        <button
          className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
          onClick={() => void generate()}
          type="button"
        >
          Generar borrador
        </button>
        <button
          className="rounded-lg border border-border px-3 py-2 text-sm"
          onClick={() => void save("draft")}
          type="button"
        >
          Guardar
        </button>
        <button
          className="rounded-lg border border-border px-3 py-2 text-sm"
          onClick={() => void save("approved")}
          type="button"
        >
          Aprobar
        </button>
        <button
          className="rounded-lg border border-border px-3 py-2 text-sm"
          onClick={() => void save("rejected")}
          type="button"
        >
          Rechazar
        </button>
        <button
          className="rounded-lg border border-border px-3 py-2 text-sm"
          onClick={() => void navigator.clipboard.writeText(draft)}
          type="button"
        >
          Copiar
        </button>
      </div>
      {items.map((item) => (
        <p key={item.id}>
          {item.title}: {item.status}
        </p>
      ))}
      {notice ? <p role="status">{notice}</p> : null}
    </section>
  );
}

async function callOpen(
  client: NonNullable<ReturnType<typeof getConversationClient>>,
): Promise<string> {
  const { data, error } = await client.rpc("open_conversation" as never);
  if (error) throw error;
  return String(data);
}

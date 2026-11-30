import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  askCopilot,
  claimConversation,
  decideSuggestion,
  getConversationClient,
  listMessages,
  listQueue,
  resolveConversation,
  resumeAi,
  sendStaffMessage,
} from "@/features/conversations/conversation-service.ts";

type QueueItem = {
  conversationId: string;
  status: string;
  category: string;
  reason: string;
  requestedAt: string;
};

export function InboxPage() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const queue = useQuery({
    queryKey: ["attention-queue"],
    queryFn: listQueue,
    refetchInterval: 5000,
  });
  const messages = useQuery({
    queryKey: ["staff-messages", activeId],
    queryFn: () => listMessages(activeId ?? ""),
    enabled: Boolean(activeId),
  });
  const suggestions = useQuery({
    queryKey: ["copilot", activeId],
    enabled: Boolean(activeId),
    queryFn: async () => {
      const client = getConversationClient();
      const { data, error } = await client!
        .from("copilot_suggestions")
        .select("id, suggestion, decision")
        .eq("conversation_id", activeId ?? "")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["attention-queue"] });
    await queryClient.invalidateQueries({ queryKey: ["staff-messages", activeId] });
    await queryClient.invalidateQueries({ queryKey: ["copilot", activeId] });
  }

  return (
    <section className="grid gap-4 xl:grid-cols-[18rem_1fr_18rem]">
      <div>
        <h1 className="text-2xl font-semibold">Bandeja</h1>
        <p className="text-sm text-muted-foreground">
          La cola muestra el motivo y el estado, sin datos personales innecesarios.
        </p>
        {(queue.data ?? []).map((item: QueueItem) => (
          <button
            className="mt-2 block w-full rounded-lg border border-border p-3 text-left text-sm"
            key={item.conversationId}
            onClick={() => setActiveId(item.conversationId)}
            type="button"
          >
            <strong>{item.status}</strong>
            <span> · {item.category}</span>
            <p>{item.reason}</p>
          </button>
        ))}
        {queue.data?.length === 0 ? <p>No hay conversaciones en cola.</p> : null}
      </div>
      <div className="grid content-start gap-3">
        {(messages.data ?? []).map((message) => (
          <article className="rounded-lg border border-border p-3" key={message.id}>
            <p className="text-xs text-muted-foreground">{message.author_kind}</p>
            <p>{message.body}</p>
          </article>
        ))}
        <textarea
          className="min-h-24 rounded-lg border border-border bg-background p-3"
          onChange={(event) => setDraft(event.target.value)}
          value={draft}
        />
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-lg border border-border px-3 py-2 text-sm"
            disabled={!activeId}
            onClick={() => activeId && void claimConversation(activeId).then(refresh)}
            type="button"
          >
            Tomar conversación
          </button>
          <button
            className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
            disabled={!activeId}
            onClick={() => activeId && void sendStaffMessage(activeId, draft).then(refresh)}
            type="button"
          >
            Enviar respuesta
          </button>
          <button
            className="rounded-lg border border-border px-3 py-2 text-sm"
            disabled={!activeId}
            onClick={() => activeId && void resolveConversation(activeId).then(refresh)}
            type="button"
          >
            Resolver
          </button>
          <button
            className="rounded-lg border border-border px-3 py-2 text-sm"
            disabled={!activeId}
            onClick={() => activeId && void resumeAi(activeId).then(refresh)}
            type="button"
          >
            Devolver a la IA
          </button>
        </div>
        {notice ? <p role="status">{notice}</p> : null}
      </div>
      <aside className="grid content-start gap-2">
        <h2 className="font-medium">Copiloto privado</h2>
        <button
          className="rounded-lg border border-border px-3 py-2 text-sm"
          disabled={!activeId}
          onClick={() => {
            if (!activeId) return;
            void askCopilot(
              activeId,
              "Resume la conversación y propone una respuesta sin inventar precios ni existencias.",
            )
              .then(refresh)
              .catch((error: unknown) =>
                setNotice(error instanceof Error ? error.message : "Sin sugerencia."),
              );
          }}
          type="button"
        >
          Pedir sugerencia
        </button>
        {(suggestions.data ?? []).map((suggestion) => (
          <article className="rounded-lg border border-border p-3 text-sm" key={suggestion.id}>
            <p>{suggestion.suggestion}</p>
            <p className="text-xs">{suggestion.decision}</p>
            <button
              className="mr-2 underline"
              onClick={() => {
                setDraft(suggestion.suggestion);
                void decideSuggestion(suggestion.id, "accepted").then(refresh);
              }}
              type="button"
            >
              Usar
            </button>
            <button
              className="underline"
              onClick={() => void decideSuggestion(suggestion.id, "rejected").then(refresh)}
              type="button"
            >
              Rechazar
            </button>
          </article>
        ))}
      </aside>
    </section>
  );
}

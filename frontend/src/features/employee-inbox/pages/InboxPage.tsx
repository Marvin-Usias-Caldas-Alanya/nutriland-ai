import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button.tsx";
import { AssistantMarkdown } from "@/features/ai-assistant/assistant-markdown.tsx";
import {
  conversationStatus,
  formatMessageTime,
  messageAuthor,
} from "@/features/ai-assistant/assistant-status.ts";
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
  const [busy, setBusy] = useState(false);
  const queue = useQuery({
    queryKey: ["attention-queue"],
    queryFn: listQueue,
    refetchInterval: 5000,
  });
  const messages = useQuery({
    queryKey: ["staff-messages", activeId],
    queryFn: () => listMessages(activeId ?? ""),
    enabled: Boolean(activeId),
    refetchInterval: 4000,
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
  const active = ((queue.data ?? []) as QueueItem[]).find(
    (item) => item.conversationId === activeId,
  );

  async function refresh() {
    await queryClient.invalidateQueries({ queryKey: ["attention-queue"] });
    await queryClient.invalidateQueries({ queryKey: ["staff-messages", activeId] });
    await queryClient.invalidateQueries({ queryKey: ["copilot", activeId] });
  }

  async function run(action: () => Promise<unknown>) {
    if (!activeId || busy) return;
    setBusy(true);
    setNotice("");
    try {
      await action();
      await refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "No se pudo completar la acción.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[15rem_minmax(0,1fr)_15rem] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden">
      <div className="min-h-0 overflow-y-auto rounded-xl border border-border bg-card p-3">
        <h1 className="text-2xl font-semibold">Bandeja</h1>
        <p className="text-sm text-muted-foreground">
          La cola muestra el motivo y el estado. No hay un tiempo de espera confirmado.
        </p>
        {((queue.data ?? []) as QueueItem[]).map((item) => {
          const selected = item.conversationId === activeId;
          return (
            <button
              aria-current={selected ? "true" : undefined}
              className={`mt-2 block w-full rounded-lg border p-3 text-left text-sm ${selected ? "border-primary bg-primary/10" : "border-border"}`}
              key={item.conversationId}
              onClick={() => setActiveId(item.conversationId)}
              type="button"
            >
              <StatusText status={item.status} />
              <span className="mt-1 block text-xs text-muted-foreground">
                {formatMessageTime(item.requestedAt)} · {categoryLabel(item.category)}
              </span>
              <p>{item.reason}</p>
            </button>
          );
        })}
        {queue.data?.length === 0 ? <p>No hay conversaciones en cola.</p> : null}
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        {active ? <StatusText status={active.status} /> : <p>Elige una solicitud de la cola.</p>}
        <div
          aria-live="polite"
          className="min-h-0 flex-1 space-y-2 overflow-y-auto rounded-xl border border-border p-3"
        >
          {(messages.data ?? []).map((message) => (
            <article
              className={`w-fit max-w-[85%] rounded-2xl px-3 py-2 ${
                message.author_kind === "employee"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : message.author_kind === "customer"
                    ? "bg-muted"
                    : "border border-border bg-card"
              }`}
              key={message.id}
            >
              <p className="text-xs opacity-80">
                {messageAuthor(message.author_kind)}
                {message.visibility === "staff_only" ? " · solo equipo" : ""}
                {formatMessageTime(message.created_at)
                  ? ` · ${formatMessageTime(message.created_at)}`
                  : ""}
              </p>
              <AssistantMarkdown text={message.body} />
            </article>
          ))}
        </div>
        <label className="sr-only" htmlFor="staff-reply">
          Respuesta
        </label>
        <textarea
          className="max-h-40 min-h-20 rounded-lg border border-border bg-background p-3"
          id="staff-reply"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              if (activeId && draft.trim())
                void run(() => sendStaffMessage(activeId, draft).then(() => setDraft("")));
            }
          }}
          placeholder="Escribe la respuesta para el cliente"
          value={draft}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!activeId || busy}
            onClick={() => activeId && void run(() => claimConversation(activeId))}
            type="button"
            variant="outline"
          >
            Tomar conversación
          </Button>
          <Button
            disabled={!activeId || busy || draft.trim().length === 0}
            onClick={() =>
              activeId && void run(() => sendStaffMessage(activeId, draft).then(() => setDraft("")))
            }
            type="button"
          >
            Enviar respuesta
          </Button>
          <Button
            disabled={!activeId || busy}
            onClick={() => activeId && void run(() => resolveConversation(activeId))}
            type="button"
            variant="outline"
          >
            Resolver
          </Button>
          <Button
            disabled={!activeId || busy}
            onClick={() => activeId && void run(() => resumeAi(activeId))}
            type="button"
            variant="outline"
          >
            Devolver a la IA
          </Button>
        </div>
        {notice ? <p role="status">{notice}</p> : null}
      </div>
      <aside className="grid content-start gap-2 rounded-xl border border-border bg-card p-3">
        <h2 className="font-medium">Copiloto privado</h2>
        <p className="text-sm text-muted-foreground">
          La sugerencia solo la ve el equipo. El cliente no la recibe hasta que la envíes.
        </p>
        <Button
          disabled={!activeId || busy}
          onClick={() => {
            if (!activeId) return;
            void run(() =>
              askCopilot(
                activeId,
                "Resume la conversación y propone una respuesta sin inventar precios ni existencias.",
              ),
            );
          }}
          type="button"
          variant="outline"
        >
          Pedir sugerencia
        </Button>
        {(suggestions.data ?? []).map((suggestion) => (
          <article className="rounded-lg border border-border p-3 text-sm" key={suggestion.id}>
            <p>{suggestion.suggestion}</p>
            <p className="text-xs text-muted-foreground">{suggestion.decision}</p>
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

function StatusText({ status }: { status: string }) {
  const presentation = conversationStatus(status);
  return (
    <strong
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${presentation.className}`}
    >
      {presentation.label}
    </strong>
  );
}

function categoryLabel(category: string): string {
  if (category === "requested") return "Solicitada";
  if (category === "mandatory") return "Obligatoria";
  if (category === "adaptive") return "Adaptativa";
  return category;
}

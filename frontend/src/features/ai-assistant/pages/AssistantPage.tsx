import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";

import { availabilityLabel, formatPen } from "./format.ts";
import {
  getConversationClient,
  cancelPending,
  confirmPending,
  listMessages,
  listOwnConversations,
  openConversation,
  requestHuman,
  sendCustomerMessage,
  type AssistantReply,
  type ProductCard,
} from "@/features/conversations/conversation-service.ts";

export function AssistantPage() {
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [cards, setCards] = useState<ProductCard[]>([]);
  const [pending, setPending] = useState<AssistantReply["pendingAction"]>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const conversations = useQuery({
    queryKey: ["own-conversations"],
    queryFn: listOwnConversations,
  });
  const messages = useQuery({
    queryKey: ["messages", activeId],
    queryFn: () => listMessages(activeId ?? ""),
    enabled: Boolean(activeId),
    refetchInterval: 4000,
  });

  useEffect(() => {
    const client = getConversationClient();
    if (!client || !activeId) return undefined;
    let channel: ReturnType<typeof client.channel> | undefined;
    let cancelled = false;
    void client.auth.getSession().then(({ data }) => {
      if (cancelled) return;
      if (data.session?.access_token) void client.realtime.setAuth(data.session.access_token);
      channel = client
        .channel(`messages:${activeId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `conversation_id=eq.${activeId}`,
          },
          () => void queryClient.invalidateQueries({ queryKey: ["messages", activeId] }),
        )
        .subscribe();
    });
    return () => {
      cancelled = true;
      if (channel) void client.removeChannel(channel);
    };
  }, [activeId, queryClient]);

  async function create() {
    const id = await openConversation();
    setActiveId(id);
    setCards([]);
    setNotice("Conversación lista");
    await queryClient.invalidateQueries({ queryKey: ["own-conversations"] });
  }

  async function send() {
    if (!activeId || draft.trim().length === 0) return;
    setBusy(true);
    setNotice("");
    try {
      const reply = await sendCustomerMessage(activeId, draft.trim());
      setDraft("");
      setCards(reply.products);
      setPending(reply.pendingAction);
      if (reply.blockedAutonomous) {
        setNotice(
          "Esta conversación la atiende una persona. El asistente no responde hasta que el equipo la devuelva.",
        );
      } else if (reply.handoff) setNotice(reply.text);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "No se pudo enviar el mensaje.");
    } finally {
      setBusy(false);
      await queryClient.invalidateQueries({ queryKey: ["messages", activeId] });
      await queryClient.invalidateQueries({ queryKey: ["own-conversations"] });
    }
  }

  return (
    <section className="grid gap-4 lg:grid-cols-[16rem_1fr]">
      <aside className="grid content-start gap-2">
        <button
          className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
          onClick={() => void create()}
          type="button"
        >
          Nueva conversación
        </button>
        {(conversations.data ?? []).map((conversation) => (
          <button
            className="rounded-lg border border-border px-3 py-2 text-left text-sm"
            key={conversation.id}
            onClick={() => setActiveId(conversation.id)}
            type="button"
          >
            {statusLabel(conversation.status)}
          </button>
        ))}
      </aside>
      <div className="grid gap-3">
        <h1 className="text-2xl font-semibold">Asistente comercial</h1>
        <p className="text-sm text-muted-foreground">
          Las respuestas del modelo usan herramientas del catálogo. La existencia no registrada no
          significa que haya stock. El nivel gratuito puede usar los mensajes para mejorar el
          servicio; no escribas datos personales.
        </p>
        <div className="grid min-h-64 gap-2 rounded-xl border border-border p-3" aria-live="polite">
          {(messages.data ?? []).map((message) => (
            <article className="rounded-lg bg-muted px-3 py-2" key={message.id}>
              <p className="text-xs text-muted-foreground">
                {message.author_kind === "assistant"
                  ? "Asistente"
                  : message.author_kind === "employee"
                    ? "Persona del equipo"
                    : "Tú"}
              </p>
              <p>{message.body}</p>
            </article>
          ))}
          {!activeId ? <p>Elige o crea una conversación.</p> : null}
        </div>
        {cards.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {cards.map((card) => (
              <article className="rounded-xl border border-border p-3" key={card.slug}>
                {card.image_url ? (
                  <img alt="" className="h-28 w-full object-contain" src={card.image_url} />
                ) : null}
                <h2 className="font-medium">{card.name}</h2>
                <p>{formatPen(card.effective_price)}</p>
                <p className="text-sm">{availabilityLabel(card.availability_status)}</p>
                {card.slug ? <Link to={`/catalogo/${card.slug}`}>Ver en el catálogo</Link> : null}
              </article>
            ))}
          </div>
        ) : null}
        {pending ? (
          <article className="rounded-xl border border-border p-3">
            <h2 className="font-medium">Confirmar adición al carrito</h2>
            <p>
              {pending.name} · {pending.quantity} · {formatPen(pending.pricePen)}
            </p>
            <div className="mt-2 flex gap-2">
              <button
                className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
                onClick={() =>
                  void confirmPending(pending.pendingId).then(() => {
                    setPending(null);
                    setNotice("Producto añadido al carrito.");
                  })
                }
                type="button"
              >
                Confirmar
              </button>
              <button
                className="rounded-lg border border-border px-3 py-2 text-sm"
                onClick={() => void cancelPending(pending.pendingId).then(() => setPending(null))}
                type="button"
              >
                Cancelar
              </button>
            </div>
          </article>
        ) : null}
        {notice || conversations.error ? (
          <p role="status">{notice || "No se pudieron cargar las conversaciones."}</p>
        ) : null}
        <label className="grid gap-1 text-sm" htmlFor="assistant-message">
          Mensaje
          <textarea
            className="min-h-24 rounded-lg border border-border bg-background p-3"
            id="assistant-message"
            onChange={(event) => setDraft(event.target.value)}
            value={draft}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
            disabled={busy}
            onClick={() => void send()}
            type="button"
          >
            {busy ? "Consultando…" : "Enviar"}
          </button>
          <button
            className="rounded-lg border border-border px-4 py-2 text-sm"
            onClick={() => {
              if (!activeId) return;
              void requestHuman(activeId)
                .then(() => {
                  setNotice("Solicitud en cola");
                  return queryClient.invalidateQueries({ queryKey: ["own-conversations"] });
                })
                .catch((error: unknown) =>
                  setNotice(
                    error instanceof Error ? error.message : "No se registró la solicitud.",
                  ),
                );
            }}
            type="button"
          >
            Quiero hablar con una persona
          </button>
        </div>
      </div>
    </section>
  );
}

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    AI_ACTIVE: "Con el asistente",
    QUEUED: "En espera de una persona",
    HUMAN_ACTIVE: "Te atiende una persona",
    RESOLVED: "Resuelta",
    CLOSED: "Cerrada",
  };
  return labels[status] ?? status;
}

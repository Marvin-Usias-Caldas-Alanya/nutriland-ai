import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Send } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button.tsx";
import {
  getConversationClient,
  cancelPending,
  confirmPending,
  listMessages,
  listOwnConversations,
  openConversation,
  recordCustomerMessage,
  requestHuman,
  sendCustomerMessage,
  type AssistantReply,
  type ProductCard,
} from "@/features/conversations/conversation-service.ts";

import { AssistantMarkdown } from "../assistant-markdown.tsx";
import {
  conversationStatus,
  formatConversationDay,
  formatMessageTime,
  messageAuthor,
} from "../assistant-status.ts";
import { availabilityLabel, formatPen } from "./format.ts";

export function AssistantPage() {
  const queryClient = useQueryClient();
  const scroller = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [pendingCards, setPendingCards] = useState<{
    conversationId: string;
    products: ProductCard[];
    knownIds: string[];
  } | null>(null);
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
  const active = (conversations.data ?? []).find((conversation) => conversation.id === activeId);
  const humanAttention = active?.status === "HUMAN_ACTIVE" || active?.status === "ASSIGNED";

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

  const freshAssistant = messages.data?.find(
    (message) =>
      pendingCards?.conversationId === activeId &&
      message.author_kind === "assistant" &&
      !pendingCards.knownIds.includes(message.id),
  );

  useEffect(() => {
    const node = scroller.current;
    if (!node || !stickToBottom.current) return;
    node.scrollTop = node.scrollHeight;
  }, [messages.data, busy, pendingCards]);

  async function create() {
    const id = await openConversation();
    stickToBottom.current = true;
    setActiveId(id);
    setDraft("");
    setPending(null);
    setPendingCards(null);
    setNotice("Conversación lista. El historial anterior sigue disponible.");
    await queryClient.invalidateQueries({ queryKey: ["own-conversations"] });
  }

  function selectConversation(id: string) {
    stickToBottom.current = true;
    setActiveId(id);
    setDraft("");
    setPending(null);
    setPendingCards(null);
    setNotice("");
  }

  async function send() {
    if (!activeId || busy || draft.trim().length === 0) return;
    const knownIds = (messages.data ?? [])
      .filter((message) => message.author_kind === "assistant")
      .map((message) => message.id);
    setBusy(true);
    setNotice("");
    const outgoing = draft.trim();
    try {
      if (humanAttention) {
        await recordCustomerMessage(activeId, outgoing);
        setDraft("");
        setNotice(
          "Esta conversación la atiende una persona. El asistente no responde hasta que el equipo la devuelva.",
        );
        return;
      }
      const reply = await sendCustomerMessage(activeId, outgoing);
      setDraft("");
      setPending(reply.pendingAction);
      if (reply.products.length > 0) {
        setPendingCards({ conversationId: activeId, products: reply.products, knownIds });
      }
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

  function onComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    void send();
  }

  const groups = groupConversations(conversations.data ?? []);

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Asistente comercial</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Responde a las cuentas habilitadas para la intervención y usa el catálogo publicado. La
            existencia no registrada no significa que haya stock. No escribas datos personales.
          </p>
        </div>
        {active ? <StatusBadge status={active.status} /> : null}
      </header>
      <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-3 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside
          className={`grid min-h-0 content-start gap-2 overflow-y-auto rounded-xl border border-border bg-card p-3 ${activeId ? "max-lg:hidden" : ""}`}
        >
          <Button onClick={() => void create()} type="button">
            <Plus aria-hidden="true" className="h-4 w-4" />
            Nueva conversación
          </Button>
          {groups.map((group) => (
            <div className="grid gap-1" key={group.label}>
              <p className="px-1 pt-2 text-xs font-medium text-muted-foreground">{group.label}</p>
              {group.items.map((conversation) => {
                const selected = conversation.id === activeId;
                return (
                  <button
                    aria-current={selected ? "true" : undefined}
                    className={`rounded-lg border px-3 py-2 text-left text-sm ${selected ? "border-primary bg-primary/10" : "border-border"}`}
                    key={conversation.id}
                    onClick={() => selectConversation(conversation.id)}
                    type="button"
                  >
                    <span className="line-clamp-2 font-medium">{conversation.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {formatMessageTime(conversation.created_at)}
                    </span>
                    <StatusBadge status={conversation.status} />
                  </button>
                );
              })}
            </div>
          ))}
          {conversations.data?.length === 0 ? (
            <p className="text-sm text-muted-foreground">Todavía no hay conversaciones.</p>
          ) : null}
        </aside>
        <div className={`flex min-h-0 flex-col gap-3 ${activeId ? "" : "max-lg:hidden"}`}>
          {activeId ? (
            <Button
              className="lg:hidden"
              onClick={() => setActiveId(null)}
              type="button"
              variant="outline"
            >
              Conversaciones
            </Button>
          ) : null}
          <div
            aria-live="polite"
            className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-xl border border-border bg-background p-3"
            onScroll={(event) => {
              const node = event.currentTarget;
              stickToBottom.current = node.scrollHeight - node.scrollTop - node.clientHeight < 80;
            }}
            ref={scroller}
          >
            {!activeId ? (
              <div className="grid h-full content-center justify-items-center gap-3 px-6 text-center">
                <p className="text-lg font-medium">Empieza una consulta del catálogo</p>
                <p className="max-w-md text-sm text-muted-foreground">
                  Crea una conversación para preguntar por productos, precios y disponibilidad. Si
                  prefieres a una persona, la solicitud queda en la bandeja del equipo.
                </p>
                <Button onClick={() => void create()} type="button">
                  Crear conversación
                </Button>
              </div>
            ) : null}
            {(messages.data ?? []).map((message) => (
              <article
                className={`w-fit max-w-[85%] rounded-2xl px-3 py-2 ${
                  message.author_kind === "customer"
                    ? "ml-auto bg-primary text-primary-foreground"
                    : message.author_kind === "employee"
                      ? "border border-border bg-card"
                      : "bg-muted"
                }`}
                key={message.id}
              >
                <p className="text-xs opacity-80">
                  {messageAuthor(message.author_kind)}
                  {formatMessageTime(message.created_at)
                    ? ` · ${formatMessageTime(message.created_at)}`
                    : ""}
                </p>
                <AssistantMarkdown text={message.body} />
                {freshAssistant?.id === message.id
                  ? (pendingCards?.products ?? []).map((card) => (
                      <ProductOffer card={card} key={`${message.id}-${card.slug ?? card.name}`} />
                    ))
                  : null}
              </article>
            ))}
            {pendingCards && pendingCards.conversationId === activeId && !freshAssistant
              ? pendingCards.products.map((card) => (
                  <ProductOffer card={card} key={`pending-${card.slug ?? card.name}`} />
                ))
              : null}
            {busy ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                {humanAttention ? "Enviando…" : "Consultando…"}
              </p>
            ) : null}
          </div>
          {pending ? (
            <article className="rounded-xl border border-border p-3">
              <h2 className="font-medium">Confirmar adición al carrito</h2>
              <p>
                {pending.name} · {pending.quantity} · {formatPen(pending.pricePen)}
              </p>
              <div className="mt-2 flex gap-2">
                <Button
                  onClick={() =>
                    void confirmPending(pending.pendingId).then(() => {
                      setPending(null);
                      setNotice("Producto añadido al carrito.");
                    })
                  }
                  type="button"
                >
                  Confirmar
                </Button>
                <Button
                  onClick={() => void cancelPending(pending.pendingId).then(() => setPending(null))}
                  type="button"
                  variant="outline"
                >
                  Cancelar
                </Button>
              </div>
            </article>
          ) : null}
          {notice || conversations.error ? (
            <p role="status">{notice || "No se pudieron cargar las conversaciones."}</p>
          ) : null}
          <form
            className="grid gap-2"
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              void send();
            }}
          >
            <label className="sr-only" htmlFor="assistant-message">
              Mensaje
            </label>
            <div className="flex items-end gap-2 rounded-xl border border-border bg-card p-2">
              <textarea
                className="max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
                disabled={!activeId}
                id="assistant-message"
                onChange={(event) => {
                  setDraft(event.target.value);
                  event.target.style.height = "0px";
                  const next = Math.max(44, Math.min(event.target.scrollHeight, 160));
                  event.target.style.height = `${next}px`;
                }}
                onKeyDown={onComposerKeyDown}
                placeholder={
                  humanAttention
                    ? "Escribe a la persona del equipo"
                    : "Pregunta por un producto, un precio o la disponibilidad"
                }
                rows={1}
                value={draft}
              />
              <Button
                aria-label="Enviar"
                disabled={!activeId || busy || draft.trim().length === 0}
                size="icon"
                type="submit"
              >
                <Send aria-hidden="true" className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                Enter envía. Mayús+Enter agrega una línea.
              </p>
              <Button
                disabled={!activeId}
                onClick={() => {
                  if (!activeId) return;
                  void requestHuman(activeId)
                    .then(() => {
                      setNotice(
                        "Solicitud enviada. No hay un tiempo de espera confirmado. El equipo la verá en la bandeja.",
                      );
                      return queryClient.invalidateQueries({ queryKey: ["own-conversations"] });
                    })
                    .catch((error: unknown) =>
                      setNotice(
                        error instanceof Error ? error.message : "No se registró la solicitud.",
                      ),
                    );
                }}
                type="button"
                variant="outline"
              >
                Hablar con una persona
              </Button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: string }) {
  const presentation = conversationStatus(status);
  return (
    <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs ${presentation.className}`}>
      {presentation.label}
    </span>
  );
}

function ProductOffer({ card }: { card: ProductCard }) {
  const regular = Number(card.regular_price);
  const effective = Number(card.effective_price);
  const showRegular = Number.isFinite(regular) && Number.isFinite(effective) && regular > effective;
  return (
    <article className="mt-2 rounded-xl border border-border bg-background p-3 text-foreground">
      {card.image_url ? (
        <img alt="" className="h-28 w-full object-contain" src={card.image_url} />
      ) : null}
      <h2 className="font-medium">{card.name}</h2>
      <p>{formatPen(card.effective_price)}</p>
      {showRegular ? <p className="text-sm line-through">{formatPen(regular)}</p> : null}
      <p className="text-sm">{availabilityLabel(card.availability_status)}</p>
      {card.slug ? <Link to={`/catalogo/${card.slug}`}>Ver en el catálogo</Link> : null}
    </article>
  );
}

function groupConversations(
  conversations: Array<{ id: string; status: string; created_at: string; title: string }>,
) {
  const groups: Array<{ label: string; items: typeof conversations }> = [];
  for (const conversation of conversations) {
    const label = formatConversationDay(conversation.created_at);
    const current = groups.at(-1);
    if (current?.label === label) current.items.push(conversation);
    else groups.push({ label, items: [conversation] });
  }
  return groups;
}

import { useState } from "react";

import { getConversationClient } from "@/features/conversations/conversation-service.ts";

export function AdminAssistantPage() {
  const [question, setQuestion] = useState(
    "¿Cuántos productos publicados y ventas verificadas hay?",
  );
  const [answer, setAnswer] = useState("");
  const [notice, setNotice] = useState("");

  async function ask() {
    const client = getConversationClient();
    if (!client) return;
    const { data: snapshot, error: snapshotError } = await client.rpc(
      "commercial_snapshot" as never,
    );
    if (snapshotError) return setNotice(snapshotError.message);
    const { data, error } = await client.functions.invoke("assistant", {
      body: {
        conversationId: await open(),
        assistant: "administrative",
        message: question,
      },
    });
    if (error) {
      setAnswer(JSON.stringify(snapshot, null, 2));
      setNotice("Gemini no respondió. Estos conteos salen de la base y no son una proyección.");
      return;
    }
    setAnswer(`${String(data?.text ?? "")}\n\n${JSON.stringify(snapshot, null, 2)}`);
    setNotice("");
  }

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Consulta administrativa</h1>
      <p className="text-sm text-muted-foreground">
        Los conteos provienen de herramientas agregadas. No se ejecuta SQL escrito por el modelo.
      </p>
      <textarea
        className="min-h-24 rounded-lg border border-border bg-background p-3"
        onChange={(event) => setQuestion(event.target.value)}
        value={question}
      />
      <button
        className="w-fit rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
        onClick={() => void ask()}
        type="button"
      >
        Consultar
      </button>
      {answer ? (
        <pre className="overflow-auto rounded-lg border border-border p-3 text-sm">{answer}</pre>
      ) : null}
      {notice ? <p role="status">{notice}</p> : null}
    </section>
  );
}

async function open(): Promise<string> {
  const client = getConversationClient();
  const created = await client!.rpc("open_conversation" as never);
  if (created.error) throw created.error;
  return String(created.data);
}

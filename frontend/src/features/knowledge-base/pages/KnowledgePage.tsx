import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getConversationClient } from "@/features/conversations/conversation-service.ts";

type DocumentRow = { id: string; title: string; publication_status: string };

async function listDocuments(): Promise<DocumentRow[]> {
  const client = getConversationClient();
  if (!client) return [];
  const { data, error } = await client
    .from("knowledge_documents")
    .select("id, title, publication_status")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export function KnowledgePage() {
  const queryClient = useQueryClient();
  const documents = useQuery({ queryKey: ["knowledge-documents"], queryFn: listDocuments });
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState("");

  async function save(publication: "draft" | "published") {
    const client = getConversationClient();
    if (!client || title.trim().length < 4 || body.trim().length < 20) {
      setNotice("Indica un título y un texto institucional verificable.");
      return;
    }
    const { data, error } = await client
      .from("knowledge_documents")
      .insert({
        title: title.trim(),
        document_kind: "institutional",
        body: body.trim(),
        publication_status: publication,
      })
      .select("id")
      .single();
    if (error || !data) return setNotice(error?.message ?? "No se guardó.");
    const chunk = await client
      .from("knowledge_chunks")
      .insert({ document_id: data.id, chunk_index: 0, content: body.trim() });
    if (chunk.error) return setNotice(chunk.error.message);
    setTitle("");
    setBody("");
    setNotice("Documento guardado. La recuperación actual es textual, no vectorial.");
    await queryClient.invalidateQueries({ queryKey: ["knowledge-documents"] });
  }

  async function setStatus(id: string, publication: "published" | "draft") {
    const client = getConversationClient();
    const { error } = await client!
      .from("knowledge_documents")
      .update({ publication_status: publication })
      .eq("id", id);
    if (error) return setNotice(error.message);
    await queryClient.invalidateQueries({ queryKey: ["knowledge-documents"] });
  }

  return (
    <section className="grid gap-4">
      <h1 className="text-2xl font-semibold">Conocimiento empresarial</h1>
      <p className="text-sm text-muted-foreground">
        Los documentos son datos de consulta. No cambian permisos ni instrucciones del asistente.
      </p>
      <input
        className="rounded-lg border border-border bg-background p-2"
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Título"
        value={title}
      />
      <textarea
        className="min-h-32 rounded-lg border border-border bg-background p-3"
        onChange={(event) => setBody(event.target.value)}
        value={body}
      />
      <input
        accept=".txt,.md,text/plain,text/markdown"
        className="text-sm"
        onChange={(event) => void event.target.files?.[0]?.text().then(setBody)}
        type="file"
      />
      <div className="flex gap-2">
        <button
          className="rounded-lg border border-border px-3 py-2 text-sm"
          onClick={() => void save("draft")}
          type="button"
        >
          Guardar borrador
        </button>
        <button
          className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground"
          onClick={() => void save("published")}
          type="button"
        >
          Publicar
        </button>
      </div>
      {(documents.data ?? []).map((document) => (
        <article className="rounded-lg border border-border p-3" key={document.id}>
          <h2 className="font-medium">{document.title}</h2>
          <p className="text-sm">{document.publication_status}</p>
          <button
            className="text-sm underline"
            onClick={() =>
              void setStatus(
                document.id,
                document.publication_status === "published" ? "draft" : "published",
              )
            }
            type="button"
          >
            {document.publication_status === "published" ? "Despublicar" : "Publicar"}
          </button>
        </article>
      ))}
      {notice ? <p role="status">{notice}</p> : null}
    </section>
  );
}

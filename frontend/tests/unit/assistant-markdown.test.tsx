import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AssistantMarkdown } from "@/features/ai-assistant/assistant-markdown.tsx";
import {
  conversationStatus,
  formatConversationDay,
} from "@/features/ai-assistant/assistant-status.ts";
import {
  assistantFailureMessage,
  conversationTitle,
} from "@/features/conversations/conversation-service.ts";

describe("markdown del asistente", () => {
  it("renderiza negrita, lista, párrafo y enlace seguro", () => {
    render(
      <AssistantMarkdown
        text={
          "La **creatina** está publicada.\n\n- 300 g\n- 500 g\n\n[Catálogo](https://nutriland-ai.vercel.app/catalogo)"
        }
      />,
    );
    expect(screen.getByText("creatina").tagName).toBe("STRONG");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Catálogo" })).toHaveAttribute(
      "href",
      "https://nutriland-ai.vercel.app/catalogo",
    );
    expect(screen.getByRole("link", { name: "Catálogo" })).toHaveAttribute(
      "rel",
      expect.stringContaining("noopener"),
    );
  });

  it("no ejecuta html ni enlaces inseguros", () => {
    const view = render(
      <AssistantMarkdown
        text={
          '<img src=x onerror="alert(1)"><script>alert(1)</script>\n\n[ficha](javascript:alert(1))'
        }
      />,
    );
    expect(view.container.querySelector("img, script")).toBeNull();
    expect(view.container.textContent).toContain("<script>alert(1)</script>");
    expect(screen.getByText("ficha")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("apoyos de la conversación", () => {
  it("traduce errores http y resume el primer mensaje", () => {
    expect(assistantFailureMessage({ context: { status: 403 } })).toContain("no está habilitada");
    expect(assistantFailureMessage({ context: { status: 429 } })).toContain("Espera un momento");
    expect(assistantFailureMessage({ message: "method_not_allowed" })).toContain(
      "no está disponible",
    );
    expect(conversationTitle("  busco   proteína  ")).toBe("busco proteína");
    expect(conversationTitle("")).toBe("Conversación sin mensajes");
    expect(conversationTitle("a".repeat(80)).endsWith("…")).toBe(true);
  });

  it("diferencia los estados de atención", () => {
    expect(conversationStatus("AI_ACTIVE").label).toBe("Atención por IA");
    expect(conversationStatus("HANDOFF_REQUESTED").label).toBe("Solicitud de atención humana");
    expect(conversationStatus("QUEUED").label).toBe("En espera de un empleado");
    expect(conversationStatus("ASSIGNED").label).toBe("Empleado asignado");
    expect(conversationStatus("HUMAN_ACTIVE").label).toBe("Atención humana activa");
    expect(conversationStatus("RESOLVED").label).toBe("Conversación resuelta");
    expect(conversationStatus("AI_RESUMED").label).toBe("De vuelta con la IA");
    expect(formatConversationDay("2026-12-04T15:00:00Z", new Date("2026-12-04T15:30:00Z"))).toBe(
      "Hoy",
    );
  });
});

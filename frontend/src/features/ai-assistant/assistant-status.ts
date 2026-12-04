export type StatusPresentation = {
  label: string;
  className: string;
};

const STATUSES: Record<string, StatusPresentation> = {
  AI_ACTIVE: { label: "Atención por IA", className: "bg-primary/15 text-foreground" },
  HANDOFF_REQUESTED: {
    label: "Solicitud de atención humana",
    className: "bg-muted text-foreground",
  },
  QUEUED: { label: "En espera de un empleado", className: "bg-muted text-foreground" },
  ASSIGNED: { label: "Empleado asignado", className: "bg-card text-foreground ring-1 ring-border" },
  HUMAN_ACTIVE: {
    label: "Atención humana activa",
    className: "bg-card text-foreground ring-1 ring-primary",
  },
  RESOLVED: { label: "Conversación resuelta", className: "bg-muted text-muted-foreground" },
  AI_RESUMED: { label: "De vuelta con la IA", className: "bg-primary/15 text-foreground" },
  CLOSED: { label: "Cerrada", className: "bg-muted text-muted-foreground" },
};

export function conversationStatus(status: string): StatusPresentation {
  return STATUSES[status] ?? { label: status, className: "bg-muted text-foreground" };
}

export function messageAuthor(kind: string): string {
  if (kind === "assistant") return "Asistente";
  if (kind === "employee") return "Persona del equipo";
  if (kind === "system") return "Sistema";
  return "Tú";
}

export function formatMessageTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatConversationDay(value: string, now = new Date()): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  const key = dayKey(date);
  if (key === dayKey(now)) return "Hoy";
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  if (key === dayKey(yesterday)) return "Ayer";
  return new Intl.DateTimeFormat("es-PE", {
    timeZone: "America/Lima",
    day: "numeric",
    month: "long",
  }).format(date);
}

function dayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

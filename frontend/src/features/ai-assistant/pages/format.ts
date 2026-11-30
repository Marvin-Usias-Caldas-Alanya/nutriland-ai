import { availabilityLabel as sharedAvailability } from "@nutriland/shared";

export function formatPen(value: number | string | null | undefined): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Precio no informado";
  return new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(amount);
}

export function availabilityLabel(status: string | null | undefined): string {
  if (status === "in_stock") return "Existencia registrada";
  if (status === "out_of_stock") return "Sin existencias registradas";
  return sharedAvailability("unknown", null);
}

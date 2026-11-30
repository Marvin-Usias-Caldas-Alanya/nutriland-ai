import { z } from "zod";

export const CATALOG_IMPORT_SOURCES = [
  "woocommerce_csv",
  "woocommerce_api",
  "public_store_api",
  "manual",
] as const;

export const catalogImportRequestSchema = z
  .object({
    sourceKind: z.enum(CATALOG_IMPORT_SOURCES),
    mode: z.enum(["dry_run", "apply"]),
  })
  .strict();

export type CatalogImportRequest = z.infer<typeof catalogImportRequestSchema>;

/** Precio de la Store API pública: unidades menores con dos decimales. */
export function minorUnitsToPen(amount: string, minorUnit: number): number | null {
  if (!/^\d+$/.test(amount) || minorUnit < 0 || minorUnit > 4) return null;
  const value = Number(amount) / 10 ** minorUnit;
  return Number.isFinite(value) ? value : null;
}

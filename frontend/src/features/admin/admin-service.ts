import { z } from "zod";

import { callCommerce, getCommerceClient } from "@/features/commerce/commerce-client.ts";

export const inventoryMovementSchema = z
  .object({
    variantId: z.uuid("Selecciona una variante."),
    quantity: z.number().positive("La entrada debe ser mayor que cero."),
    reason: z.string().trim().min(8, "Describe el motivo con al menos 8 caracteres."),
    reorderLevel: z.number().min(0).nullable(),
  })
  .strict();

export const productDraftSchema = z
  .object({
    name: z.string().trim().min(2, "Ingresa el nombre comercial.").max(160),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Usa un slug en minúsculas."),
    regularPrice: z.number().positive("Ingresa un precio regular."),
  })
  .strict();

export type CommercialSummary = {
  publishedProducts: number;
  registeredProducts: number;
  categories: number;
  brands: number;
  knownUnits: number;
  unknownVariants: number;
  lowStock: number;
  ordersPlaced: number;
  ordersFulfilled: number;
  ordersCancelled: number;
  salesCount: number;
  recordedSalesTotal: number;
  verifiedSalesTotal: number;
  pendingPayments: number;
  fixtureUnitsExcluded?: number;
  fixtureSalesExcluded?: number;
  fixturesIncluded?: boolean;
};

export function includesFixtureProduct(row: unknown): boolean {
  const names: string[] = [];
  collectProductNames(row, names, "");
  return names.some((name) => name.trim().toLowerCase().startsWith("fixture"));
}

function collectProductNames(value: unknown, names: string[], parentKey: string): void {
  if (Array.isArray(value)) {
    for (const item of value) collectProductNames(item, names, parentKey);
    return;
  }
  if (!value || typeof value !== "object") return;
  const record = value as Record<string, unknown>;
  if (parentKey === "products" && typeof record.name === "string") names.push(record.name);
  for (const [key, nested] of Object.entries(record)) {
    if (nested && typeof nested === "object") collectProductNames(nested, names, key);
  }
}

function omitFixtureRows<T>(rows: T[] | null, includeFixtures: boolean): T[] {
  if (includeFixtures) return rows ?? [];
  return (rows ?? []).filter((row) => !includesFixtureProduct(row));
}

export async function loadCommercialSummary(includeFixtures = false): Promise<CommercialSummary> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  return callCommerce<CommercialSummary>(client, "commercial_summary", {
    p_include_fixtures: includeFixtures,
  });
}

export async function recordStockEntry(input: z.infer<typeof inventoryMovementSchema>) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "record_inventory_movement", {
    p_variant_id: input.variantId,
    p_quantity: input.quantity,
    p_movement_type: "in",
    p_reason: input.reason,
    p_reorder_level: input.reorderLevel,
  });
}

export async function listBalances(includeFixtures = false) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("inventory_balances")
    .select("id,quantity_on_hand,reorder_level,variant_id,product_variants(products(name))")
    .order("updated_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return omitFixtureRows(data, includeFixtures);
}

export async function listSales(includeFixtures = false) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("sales")
    .select(
      "id,total_pen,recorded_at,order_id,customer_id,sale_items(product_variants(products(name)))",
    )
    .order("recorded_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return omitFixtureRows(data, includeFixtures);
}

export async function listPayments(includeFixtures = false) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("payment_records")
    .select(
      "id,amount_pen,method,status,reference_note,order_id,orders(order_items(product_variants(products(name)))),sales(sale_items(product_variants(products(name))))",
    )
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return omitFixtureRows(data, includeFixtures);
}

export async function reviewPayment(paymentId: string, status: "verified" | "rejected") {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "review_payment", { p_payment_id: paymentId, p_status: status });
}

export async function recordCounterSale(customerId: string, variantId: string, quantity: number) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "record_counter_sale", {
    p_customer_id: customerId,
    p_variant_id: variantId,
    p_quantity: quantity,
    p_origin: "observation",
  });
}

export async function listCustomers() {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("customers")
    .select("id,profile_id,profiles(full_name)")
    .limit(50);
  if (error) throw error;
  return data;
}

export async function listProfilesForAdmin() {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("profiles")
    .select("id,full_name,user_roles(role_id,revoked_at,roles(code))")
    .order("full_name")
    .limit(50);
  if (error) throw error;
  return data;
}

export async function setEmployeeRole(userId: string, active: boolean) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "set_employee_role", { p_user_id: userId, p_active: active });
}

export async function saveLocalPromotion(input: {
  name: string;
  percentage: number;
  productId: string;
}) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("promotions")
    .insert({
      name: input.name,
      percentage_off: input.percentage,
      starts_at: new Date().toISOString(),
      publication_status: "published",
      description: "Promoción configurada en Nutriland AI. No proviene de la tienda oficial.",
    })
    .select("id")
    .single();
  if (error) throw error;
  const target = await client.from("promotion_targets").insert({
    promotion_id: data.id,
    product_id: input.productId,
  });
  if (target.error) throw target.error;
}

export async function createDraftProduct(input: z.infer<typeof productDraftSchema>) {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("products")
    .insert({
      name: input.name,
      slug: input.slug,
      publication_status: "draft",
      manual_lock: true,
      description: "Producto creado en Nutriland AI.",
    })
    .select("id")
    .single();
  if (error) throw error;
  const variant = await client.from("product_variants").insert({
    product_id: data.id,
    regular_price_pen: input.regularPrice,
    currency_code: "PEN",
    availability_status: "unknown",
    manual_lock: true,
  });
  if (variant.error) throw variant.error;
}

export async function setPublication(productId: string, status: "published" | "archived") {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { error } = await client
    .from("products")
    .update({ publication_status: status, manual_lock: true })
    .eq("id", productId);
  if (error) throw error;
}

import { callCommerce, getCommerceClient } from "@/features/commerce/commerce-client.ts";

export async function listOwnOrders() {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("orders")
    .select("id,status,placed_at,notes,order_items(quantity,unit_price_pen,discount_pen)")
    .order("placed_at", { ascending: false })
    .limit(30);
  if (error) throw error;
  return data;
}

export async function listManagedOrders() {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  const { data, error } = await client
    .from("orders")
    .select("id,status,placed_at,notes,customer_id")
    .order("placed_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return data;
}

export async function cancelOrder(orderId: string): Promise<void> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "cancel_order", { p_order_id: orderId });
}

export async function fulfillOrder(orderId: string): Promise<void> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "fulfill_order", { p_order_id: orderId });
}

export async function reportPayment(orderId: string, method: string, note: string): Promise<void> {
  const client = getCommerceClient();
  if (!client) throw new Error("catalog_unavailable");
  await callCommerce(client, "report_payment", {
    p_order_id: orderId,
    p_method: method,
    p_note: note,
  });
}
